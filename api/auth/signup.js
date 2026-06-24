import { getDb } from "../_lib/mongodb.js";
import { hashPassword, signToken } from "../_lib/auth.js";
import { sendEmail } from "../_lib/email.js";
import { welcomeEmail } from "../_lib/emailTemplates/welcome.js";

function generateAccountId() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const segment = () =>
    Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
  return `CB-${segment()}-${segment()}-${segment()}`;
}

async function generateUniqueAccountId(col) {
  for (let i = 0; i < 10; i++) {
    const id = generateAccountId();
    const exists = await col.findOne({ accountId: id });
    if (!exists) return id;
  }
  throw new Error("Could not generate unique account ID");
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

    const existing = await users.findOne({ email: email.toLowerCase() });
    if (existing) return res.status(409).json({ error: "Email already registered" });

    const passwordHash = await hashPassword(password);

    const ADMIN_EMAIL = "crownbridgestratabank@gmail.com";
    const role = email.toLowerCase() === ADMIN_EMAIL ? "admin" : "user";

    const newUser = {
      email: email.toLowerCase(),
      passwordHash,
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
      kycStatus: "pending",
      verified: false,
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

    const token = signToken({
      userId: userId.toString(),
      email: newUser.email,
      role,
    });

    // 📧 Send welcome email (non-blocking)
    try {
      const tpl = welcomeEmail({
        name: `${firstName} ${lastName}`.trim(),
        accountId,
      });
      sendEmail({ to: newUser.email, subject: tpl.subject, html: tpl.html })
        .catch(e => console.error("[signup] welcome email failed:", e?.message));
    } catch (e) {
      console.error("[signup] welcome email build failed:", e?.message);
    }

    return res.status(201).json({
      success: true,
      token,
      user: {
        id: userId.toString(),
        email: newUser.email,
        firstName, lastName,
        role,
        kycStatus: "pending",
        accountId,
      },
      account: { accountId, currency, balance: 0 },
    });
  } catch (err) {
    console.error("Signup error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}
