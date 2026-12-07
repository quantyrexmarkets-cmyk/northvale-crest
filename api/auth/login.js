import { getDb } from "../_lib/mongodb.js";
import { verifyPassword, signToken } from "../_lib/auth.js";
import { ObjectId } from "mongodb";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import { sendEmail } from "../_lib/email.js";
import { loginCodeEmail } from "../_lib/emailTemplates/loginCode.js";

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");

  if (req.method === "OPTIONS") return res.status(200).end();

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  // ─── BRANCH: Verify 2FA code (second step of login) ───
  if (req.body && req.body.step === "verify-2fa") {
    return handleVerify2FA(req, res);
  }

  try {
    const { identifier, password } = req.body || {};
    if (!identifier || !password) {
      return res.status(400).json({ error: "Identifier and password required" });
    }

    const db = await getDb();
    const cleanId = identifier.trim().toUpperCase();
    const isAccountId = cleanId.startsWith("NC-") || cleanId.startsWith("CB-");

    let user;
    if (isAccountId) {
      const account = await db
        .collection("accounts")
        .findOne({ accountId: cleanId });
      if (!account) {
        return res.status(401).json({ error: "Invalid credentials" });
      }
      user = await db.collection("users").findOne({ _id: account.userId });
    } else {
      user = await db
        .collection("users")
        .findOne({ email: identifier.toLowerCase() });
    }

    if (!user) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const isAdmin = user.role === "admin";

    // ── PRE-PASSWORD: Email verification check (so forgotten-password users can still verify) ──
    if (!isAdmin && user.emailVerified === false) {
      return res.status(403).json({
        error: "Please verify your email to continue.",
        code: "EMAIL_NOT_VERIFIED",
        email: user.email,
      });
    }

    // ── Password check ──
    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    // ── Post-password account status checks ──
    if (!isAdmin) {
      if (user.adminApproved === false) {
        return res.status(403).json({
          error: "Your account is pending admin review. We'll email you once approved.",
          code: "ADMIN_APPROVAL_PENDING",
          email: user.email,
        });
      }
      if (user.suspended === true) {
        return res.status(403).json({
          error: "Your account has been suspended. Contact support.",
          code: "ACCOUNT_SUSPENDED",
        });
      }
    }

    // ─── 2FA challenge (if enabled and not admin override) ───
    if (user.twoFactorEnabled === true && !isAdmin) {
      const code = String(crypto.randomInt(0, 1000000)).padStart(6, "0");
      const codeHash = await bcrypt.hash(code, 10);
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 min

      await db.collection("users").updateOne(
        { _id: user._id },
        {
          $set: {
            loginChallenge: { codeHash, expiresAt, attempts: 0, createdAt: new Date() },
          },
        }
      );

      const ip = req.headers["x-forwarded-for"]?.split(",")[0]?.trim() || req.socket?.remoteAddress || "unknown";
      const ua = req.headers["user-agent"] || "unknown device";

      const loginTpl = loginCodeEmail({ firstName: user.firstName, code, ip, userAgent: ua });
      sendEmail({
        to: user.email,
        subject: loginTpl.subject,
        html: loginTpl.html,
      }).catch((e) => console.error("[2fa] email send failed:", e));

      return res.status(200).json({
        requires2FA: true,
        challengeUserId: user._id.toString(),
        email: maskEmail(user.email),
      });
    }

    const token = signToken({
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
    });

    // Update last sign-in timestamp (non-blocking)
    db.collection("users").updateOne(
      { _id: user._id },
      { $set: { lastSignIn: new Date() } }
    ).catch(() => {});

    return res.status(200).json({
      success: true,
      token,
      user: {
        id: user._id.toString(),
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        kycStatus: user.kycStatus,
      },
    });
  } catch (err) {
    console.error("Login error:", err);
    console.error("DETAILED LOGIN ERROR:", err);
    return res.status(500).json({ error: "Login Error: " + (err.message || String(err)) });
  }
}

// ═══════════════════════════════════════════════════════════
// 2FA verify handler (called when req.body.step === "verify-2fa")
// ═══════════════════════════════════════════════════════════
async function handleVerify2FA(req, res) {
  try {
    const { challengeUserId, code } = req.body || {};
    if (!challengeUserId || !code) {
      return res.status(400).json({ error: "Missing challenge or code" });
    }

    const db = await getDb();
    let user;
    try {
      user = await db.collection("users").findOne({ _id: new ObjectId(challengeUserId) });
    } catch {
      return res.status(400).json({ error: "Invalid challenge" });
    }

    if (!user || !user.loginChallenge) {
      return res.status(400).json({ error: "No active sign-in challenge. Please log in again." });
    }

    const ch = user.loginChallenge;
    if (new Date(ch.expiresAt).getTime() < Date.now()) {
      await db.collection("users").updateOne({ _id: user._id }, { $unset: { loginChallenge: "" } });
      return res.status(400).json({ error: "Code expired. Please log in again." });
    }

    if ((ch.attempts || 0) >= 5) {
      await db.collection("users").updateOne({ _id: user._id }, { $unset: { loginChallenge: "" } });
      return res.status(429).json({ error: "Too many attempts. Please log in again." });
    }

    const ok = await bcrypt.compare(String(code).trim(), ch.codeHash);
    if (!ok) {
      await db.collection("users").updateOne(
        { _id: user._id },
        { $inc: { "loginChallenge.attempts": 1 } }
      );
      return res.status(401).json({ error: "Incorrect code. Please try again." });
    }

    // Success — clear challenge, issue token
    await db.collection("users").updateOne(
      { _id: user._id },
      { $unset: { loginChallenge: "" }, $set: { lastSignIn: new Date() } }
    );

    const token = signToken({
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
    });

    return res.status(200).json({
      success: true,
      token,
      user: {
        id: user._id.toString(),
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        kycStatus: user.kycStatus,
      },
    });
  } catch (err) {
    console.error("verify-2fa error:", err);
    console.error("DETAILED LOGIN ERROR:", err);
    return res.status(500).json({ error: "Login Error: " + (err.message || String(err)) });
  }
}

function maskEmail(email) {
  if (!email || !email.includes("@")) return email;
  const [local, domain] = email.split("@");
  if (local.length <= 2) return `${local[0]}***@${domain}`;
  return `${local.slice(0, 2)}${"*".repeat(Math.max(local.length - 3, 2))}${local.slice(-1)}@${domain}`;
}
