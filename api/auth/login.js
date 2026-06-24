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
      const account = await db
        .collection("accounts")
        .findOne({ accountId: identifier.toUpperCase() });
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

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    // ── Account status checks (skip for admin) ──
    const isAdmin = user.role === "admin";

    if (!isAdmin) {
      // Block 1: Email not verified
      if (user.emailVerified === false) {
        return res.status(403).json({
          error: "Please verify your email to continue.",
          code: "EMAIL_NOT_VERIFIED",
          email: user.email,
        });
      }

      // Block 2: Email verified but admin hasn't approved yet
      if (user.adminApproved === false) {
        return res.status(403).json({
          error: "Your account is pending admin review. We'll email you once approved.",
          code: "ADMIN_APPROVAL_PENDING",
          email: user.email,
        });
      }

      // Block 3: Account suspended
      if (user.suspended === true) {
        return res.status(403).json({
          error: "Your account has been suspended. Contact support.",
          code: "ACCOUNT_SUSPENDED",
        });
      }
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
    return res.status(500).json({ error: "Internal server error" });
  }
}
