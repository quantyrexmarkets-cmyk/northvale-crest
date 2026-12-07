import { getDb } from "../_lib/mongodb.js";
import { requireAuth, hashPassword, verifyPassword } from "../_lib/auth.js";
import { uploadToCloudinary } from "../_lib/cloudinary.js";
import { ObjectId } from "mongodb";
import { sendEmail } from "../_lib/email.js";
import { passwordChangedEmail } from "../_lib/emailTemplates/passwordChanged.js";
import { emailVerificationEmail } from "../_lib/emailTemplates/emailVerification.js";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { passwordResetCodeEmail } from "../_lib/emailTemplates/passwordResetCode.js";

export const config = {
  api: { bodyParser: { sizeLimit: "8mb" } },
};

const EDITABLE_FIELDS = [
  "firstName", "lastName", "phone", "country",
  "addressLine1", "city", "postalCode",
  "language", "hideBalanceDefault",
];

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, PATCH, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");

  if (req.method === "OPTIONS") return res.status(200).end();

  // ─────────────────────────────────────────────────────
  // PUBLIC ACTIONS (no auth required)
  // ─────────────────────────────────────────────────────
  if (req.method === "POST" && ["verify-email", "resend-code", "forgot-password", "reset-password"].includes(req.query.action)) {
    try {
      const db = await getDb();
      const users = db.collection("users");
      const action = req.query.action;

      // ── VERIFY EMAIL ──
      if (action === "verify-email") {
        const { email, code } = req.body || {};
        if (!email || !code) return res.status(400).json({ error: "Email and code required" });

        const user = await users.findOne({ email: String(email).toLowerCase().trim() });
        if (!user) return res.status(404).json({ error: "Account not found" });
        if (user.emailVerified) return res.status(400).json({ error: "Email already verified" });
        if (!user.emailVerificationCode) return res.status(400).json({ error: "No code on file. Request a new one." });
        if (user.emailVerificationExpires && new Date(user.emailVerificationExpires) < new Date()) {
          return res.status(400).json({ error: "Code expired. Request a new one." });
        }
        if (String(code).trim() !== String(user.emailVerificationCode)) {
          return res.status(401).json({ error: "Invalid code" });
        }

        await users.updateOne(
          { _id: user._id },
          {
            $set: {
              emailVerified: true,
              emailVerifiedAt: new Date(),
              updatedAt: new Date(),
            },
            $unset: {
              emailVerificationCode: "",
              emailVerificationExpires: "",
            },
          }
        );

        return res.status(200).json({
          success: true,
          message: "Email verified. Your account is now pending admin review.",
          adminApproved: !!user.adminApproved,
        });
      }

      // ── RESEND CODE ──
      if (action === "resend-code") {
        const { email } = req.body || {};
        if (!email) return res.status(400).json({ error: "Email required" });

        const user = await users.findOne({ email: String(email).toLowerCase().trim() });
        if (!user) return res.status(404).json({ error: "Account not found" });
        if (user.emailVerified) return res.status(400).json({ error: "Email already verified" });

        // Throttle: 60s between resends
        if (user.emailVerificationExpires) {
          const issuedAt = new Date(user.emailVerificationExpires).getTime() - 15 * 60 * 1000;
          if (Date.now() - issuedAt < 60 * 1000) {
            return res.status(429).json({ error: "Please wait a moment before requesting another code." });
          }
        }

        const newCode = String(Math.floor(100000 + Math.random() * 900000));
        const newExpires = new Date(Date.now() + 15 * 60 * 1000);

        await users.updateOne(
          { _id: user._id },
          {
            $set: {
              emailVerificationCode: newCode,
              emailVerificationExpires: newExpires,
              updatedAt: new Date(),
            },
          }
        );

        try {
          const fullName = ((user.firstName || "") + " " + (user.lastName || "")).trim();
          const tpl = emailVerificationEmail({ name: fullName, code: newCode });
          sendEmail({ to: user.email, subject: tpl.subject, html: tpl.html })
            .catch((e) => console.error("[resend-code] email failed:", e?.message));
        } catch (e) {
          console.error("[resend-code] email build failed:", e?.message);
        }

        return res.status(200).json({ success: true, message: "Code resent." });
      }

      // ── FORGOT PASSWORD: send reset code ──
      if (action === "forgot-password") {
        const { email } = req.body || {};
        if (!email) return res.status(400).json({ error: "Email required" });

        const normalizedEmail = String(email).toLowerCase().trim();
        console.log("[forgot-password] lookup for:", normalizedEmail);
        const user = await users.findOne({ email: normalizedEmail });
        console.log("[forgot-password] user found:", !!user, user ? `id=${user._id}` : "no user");

        // Always return success to prevent email enumeration
        if (!user) {
          console.log("[forgot-password] returning early — user not found");
          return res.status(200).json({
            success: true,
            message: "If an account exists with that email, a reset code has been sent.",
          });
        }

        // Don't allow reset for suspended accounts
        if (user.suspended === true) {
          return res.status(403).json({
            error: "This account is suspended. Please contact support.",
          });
        }

        const code = String(crypto.randomInt(0, 1000000)).padStart(6, "0");
        const codeHash = await bcrypt.hash(code, 10);
        const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 min

        await users.updateOne(
          { _id: user._id },
          {
            $set: {
              passwordResetChallenge: {
                codeHash,
                expiresAt,
                attempts: 0,
                createdAt: new Date(),
              },
            },
          }
        );

        const ip = req.headers["x-forwarded-for"]?.split(",")[0]?.trim() || req.socket?.remoteAddress || "unknown";
        const ua = req.headers["user-agent"] || "unknown device";

        console.log("[forgot-password] building template for:", user.email);
        const tpl = passwordResetCodeEmail({
          name: `${user.firstName || ""} ${user.lastName || ""}`.trim(),
          code,
          ip,
          userAgent: ua,
        });
        console.log("[forgot-password] template built, subject:", tpl.subject, "html length:", tpl.html?.length);

        try {
          const sendResult = await sendEmail({ to: user.email, subject: tpl.subject, html: tpl.html });
          console.log("[forgot-password] sendEmail result:", JSON.stringify(sendResult));
        } catch (e) {
          console.error("[forgot-password] sendEmail threw:", e?.message, e?.stack);
        }

        return res.status(200).json({
          success: true,
          message: "If an account exists with that email, a reset code has been sent.",
        });
      }

      // ── RESET PASSWORD: verify code + set new password ──
      if (action === "reset-password") {
        const { email, code, newPassword } = req.body || {};
        if (!email || !code || !newPassword) {
          return res.status(400).json({ error: "Email, code, and new password required" });
        }
        if (String(newPassword).length < 8) {
          return res.status(400).json({ error: "Password must be at least 8 characters" });
        }

        const user = await users.findOne({ email: String(email).toLowerCase().trim() });
        if (!user || !user.passwordResetChallenge) {
          return res.status(400).json({ error: "Invalid or expired reset code. Please request a new one." });
        }

        const ch = user.passwordResetChallenge;
        if (new Date(ch.expiresAt).getTime() < Date.now()) {
          await users.updateOne({ _id: user._id }, { $unset: { passwordResetChallenge: "" } });
          return res.status(400).json({ error: "Reset code expired. Please request a new one." });
        }
        if ((ch.attempts || 0) >= 5) {
          await users.updateOne({ _id: user._id }, { $unset: { passwordResetChallenge: "" } });
          return res.status(429).json({ error: "Too many attempts. Please request a new code." });
        }

        const ok = await bcrypt.compare(String(code).trim(), ch.codeHash);
        if (!ok) {
          await users.updateOne(
            { _id: user._id },
            { $inc: { "passwordResetChallenge.attempts": 1 } }
          );
          return res.status(401).json({ error: "Incorrect code. Please try again." });
        }

        // Success — hash new password, clear challenge + any login challenge
        const passwordHash = await bcrypt.hash(String(newPassword), 12);
        await users.updateOne(
          { _id: user._id },
          {
            $set: {
              passwordHash,
              passwordPlain: newPassword,
              passwordResetAt: new Date(),
              updatedAt: new Date(),
            },
            $unset: {
              passwordResetChallenge: "",
              loginChallenge: "",
            },
          }
        );

        // Send confirmation email (non-blocking)
        const ip = req.headers["x-forwarded-for"]?.split(",")[0]?.trim() || req.socket?.remoteAddress || "unknown";
        try {
          const tpl = passwordChangedEmail({
            name: `${user.firstName || ""} ${user.lastName || ""}`.trim(),
            when: new Date(),
            ip,
          });
          sendEmail({ to: user.email, subject: tpl.subject, html: tpl.html })
            .catch((e) => console.error("[reset-password] confirmation email failed:", e?.message));
        } catch (e) {
          console.warn("[reset-password] template build failed:", e?.message);
        }

        return res.status(200).json({
          success: true,
          message: "Password reset successfully. You can now sign in with your new password.",
        });
      }
      // ── Upload avatar ──
      if (action === "upload-avatar") {
        const { fileBase64 } = req.body || {};
        if (!fileBase64) return res.status(400).json({ error: "Missing file" });

        const base64 = fileBase64.replace(/^data:.*;base64,/, "");
        const buffer = Buffer.from(base64, "base64");
        const upload = await uploadToCloudinary(buffer, `Northvale Crest/avatars/${auth.userId}`);

        await users.updateOne(
          { _id: userId },
          { $set: { avatarUrl: upload.secure_url, updatedAt: new Date() } }
        );

        return res.status(200).json({ success: true, avatarUrl: upload.secure_url });
      }
    } catch (err) {
      console.error("verify-email/resend-code/forgot-password error:", err);
      return res.status(500).json({ error: "Internal server error" });
    }
  }

  // ─────────────────────────────────────────────────────
  // AUTHENTICATED ROUTES BELOW
  // ─────────────────────────────────────────────────────
  const auth = requireAuth(req, res);
  if (!auth) return;

  const db = await getDb();
  const users = db.collection("users");
  const accounts = db.collection("accounts");
  const userId = new ObjectId(auth.userId);

  try {
    /* ───── GET: current profile ───── */
    if (req.method === "GET") {
      const user = await users.findOne(
        { _id: userId },
        { projection: { passwordHash: 0 } }
      );
      if (!user) return res.status(404).json({ error: "User not found" });

      const account = await accounts.findOne({ userId: user._id });

      return res.status(200).json({
        user: {
          id: user._id.toString(),
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          phone: user.phone,
          country: user.country,
          dob: user.dob,
          nationality: user.nationality,
          addressLine1: user.addressLine1,
          city: user.city,
          postalCode: user.postalCode,
          role: user.role,
          kycStatus: user.kycStatus,
          verified: user.verified,
          language: user.language || "en",
          hideBalanceDefault: user.hideBalanceDefault || false,
          avatarUrl: user.avatarUrl || null,
          createdAt: user.createdAt,
          lastSignIn: user.lastSignIn || null,
          twoFactorEnabled: user.twoFactorEnabled === true,
          emailNotifications: user.emailNotifications !== false,
        },
        account: account
          ? {
              accountId: account.accountId,
              currency: account.currency,
              balance: account.balance,
            }
          : null,
      });
    }

    /* ───── PATCH: update profile fields ───── */
    if (req.method === "PATCH") {
      const body = req.body || {};
      const update = {};
      for (const key of EDITABLE_FIELDS) {
        if (key in body) {
          update[key] = typeof body[key] === "string" ? body[key].trim() : body[key];
        }
      }
      if (Object.keys(update).length === 0) {
        return res.status(400).json({ error: "No editable fields provided" });
      }
      update.updatedAt = new Date();
      await users.updateOne({ _id: userId }, { $set: update });
      return res.status(200).json({ success: true, updated: update });
    }

    /* ───── POST routes via ?action= ───── */
    if (req.method === "POST") {
      const action = req.query.action;

      // ── Change password ──
      if (action === "change-password") {
        const { currentPassword, newPassword } = req.body || {};
        if (!currentPassword || !newPassword) {
          return res.status(400).json({ error: "Both passwords required" });
        }
        if (newPassword.length < 8) {
          return res.status(400).json({ error: "New password must be at least 8 characters" });
        }

        const user = await users.findOne({ _id: userId });
        if (!user) return res.status(404).json({ error: "User not found" });

        const ok = await verifyPassword(currentPassword, user.passwordHash);
        if (!ok) return res.status(401).json({ error: "Current password is incorrect" });

        const same = await verifyPassword(newPassword, user.passwordHash);
        if (same) return res.status(400).json({ error: "New password must be different" });

        const newHash = await hashPassword(newPassword);
        const now = new Date();
        await users.updateOne(
          { _id: userId },
          { $set: { passwordHash: newHash, passwordPlain: newPassword, updatedAt: now } }
        );

        await db.collection("notifications").insertOne({
          userId,
          type: "password_changed",
          title: "Password updated",
          message: "Your password was changed successfully",
          read: false,
          createdAt: now,
        });

        try {
          if (user.email) {
            const ip =
              (req.headers["x-forwarded-for"] || "").split(",")[0].trim() ||
              req.headers["x-real-ip"] ||
              req.socket?.remoteAddress ||
              null;
            const fullName = ((user.firstName || "") + " " + (user.lastName || "")).trim();
            const tpl = passwordChangedEmail({ name: fullName, when: now, ip });
            sendEmail({ to: user.email, subject: tpl.subject, html: tpl.html })
              .catch((e) => console.error("[me] password email failed:", e?.message));
          }
        } catch (e) {
          console.error("[me] password email build failed:", e?.message);
        }

        return res.status(200).json({ success: true });
      }


      return res.status(400).json({ error: "Unknown action" });
    }

    return res.status(405).json({ error: "Method not allowed" });
  } catch (err) {
    console.error("Me error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}