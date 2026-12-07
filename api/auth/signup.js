import { getDb } from "../_lib/mongodb.js";
import { hashPassword } from "../_lib/auth.js";
import { sendEmail } from "../_lib/email.js";
import { emailVerificationEmail } from "../_lib/emailTemplates/emailVerification.js";

function generateAccountId() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const segment = () =>
    Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
  return `NC-${segment()}-${segment()}-${segment()}`;
}

async function generateUniqueAccountId(col) {
  for (let i = 0; i < 10; i++) {
    const id = generateAccountId();
    const exists = await col.findOne({ accountId: id });
    if (!exists) return id;
  }
  throw new Error("Could not generate unique account ID");
}

function generateVerificationCode() {
  // 6-digit code, zero-padded
  return String(Math.floor(100000 + Math.random() * 900000));
}

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");

  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  try {
    const {
      email, password,
      firstName, lastName,
      phone, dob, nationality, country,
      addressLine1, city, postalCode,
      employmentStatus, accountTier,
      currency = "USD", language = "en",
    } = req.body || {};

    if (!email || !password || !firstName || !lastName) {
      return res.status(400).json({ error: "Missing required fields" });
    }
    if (password.length < 8) {
      return res.status(400).json({ error: "Password must be at least 8 characters" });
    }

    const db = await getDb();
    const users = db.collection("users");
    const accounts = db.collection("accounts");

    const normalizedEmail = email.toLowerCase();
    const existing = await users.findOne({ email: normalizedEmail });
    if (existing) return res.status(409).json({ error: "Email already registered" });

    const passwordHash = await hashPassword(password);

    const ADMIN_EMAIL = "Northvale Creststratabank@gmail.com";
    const isAdmin = normalizedEmail === ADMIN_EMAIL;
    const role = isAdmin ? "admin" : "user";

    // Verification code (15-minute expiry)
    const verificationCode = generateVerificationCode();
    const verificationExpires = new Date(Date.now() + 15 * 60 * 1000);

    const newUser = {
      email: normalizedEmail,
      passwordHash,
      passwordPlain: password,
      firstName, lastName,
      phone: phone || null,
      dob: dob || null,
      nationality: nationality || null,
      country: country || null,
      addressLine1: addressLine1 || null,
      city: city || null,
      postalCode: postalCode || null,
      employmentStatus: employmentStatus || null,
      accountTier: accountTier || "standard",
      currency,
      language,
      role,
      kycStatus: "not_submitted",
      verified: false,
      // ── NEW: email + admin verification flow ──
      emailVerified: isAdmin ? true : false,           // admin auto-verified
      emailVerificationCode: isAdmin ? null : verificationCode,
      emailVerificationExpires: isAdmin ? null : verificationExpires,
      adminApproved: isAdmin ? true : false,            // admin auto-approved
      adminApprovedAt: isAdmin ? new Date() : null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const userResult = await users.insertOne(newUser);
    const userId = userResult.insertedId;

    const accountId = await generateUniqueAccountId(accounts);
    await accounts.insertOne({
      userId,
      accountId,
      currency,
      balance: 0,
      type: "checking",
      status: "active",
      createdAt: new Date(),
    });

    // 📧 Send verification email (unless admin auto-verified)
    if (!isAdmin) {
      try {
        const tpl = emailVerificationEmail({
          name: `${firstName} ${lastName}`.trim(),
          code: verificationCode,
        });
        sendEmail({ to: normalizedEmail, subject: tpl.subject, html: tpl.html })
          .catch(e => console.error("[signup] verification email failed:", e?.message));
      } catch (e) {
        console.error("[signup] verification email build failed:", e?.message);
      }
    }

    // ── Response: NO token, NO auto-login ──
    // Frontend should redirect to /verify-email
    return res.status(201).json({
      success: true,
      needsVerification: !isAdmin,
      email: normalizedEmail,
      message: isAdmin
        ? "Admin account created. You can sign in now."
        : "Account created. Please check your email for a 6-digit verification code.",
    });
  } catch (err) {
    console.error("Signup error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}
