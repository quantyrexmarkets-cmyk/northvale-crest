import { getDb } from "../_lib/mongodb.js";
import { verifyPassword, signToken } from "../_lib/auth.js";

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  if (req.method === "OPTIONS") return res.status(200).end();

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { identifier, password } = req.body || {};
    if (!identifier || !password) {
      return res.status(400).json({ error: "Identifier and password required" });
    }

    const db = await getDb();
    const isAccountId = identifier.toUpperCase().startsWith("CB-");

    let user;
    if (isAccountId) {
      // Find by account ID
      const account = await db
        .collection("accounts")
        .findOne({ accountId: identifier.toUpperCase() });
      if (!account) {
        return res.status(401).json({ error: "Invalid credentials" });
      }
      user = await db.collection("users").findOne({ _id: account.userId });
    } else {
      // Find by email
      user = await db
        .collection("users")
        .findOne({ email: identifier.toLowerCase() });
    }

    if (!user) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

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
    console.error("Login error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}
