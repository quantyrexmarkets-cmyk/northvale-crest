import { getDb } from "../_lib/mongodb.js";
import { requireAuth } from "../_lib/auth.js";
import { ObjectId } from "mongodb";

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  if (req.method === "OPTIONS") return res.status(200).end();

  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const auth = requireAuth(req, res);
  if (!auth) return;

  try {
    const db = await getDb();
    const user = await db.collection("users").findOne(
      { _id: new ObjectId(auth.userId) },
      { projection: { passwordHash: 0 } }
    );

    if (!user) return res.status(404).json({ error: "User not found" });

    const account = await db.collection("accounts").findOne({ userId: user._id });

    return res.status(200).json({
      user: {
        id: user._id.toString(),
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        phone: user.phone,
        country: user.country,
        role: user.role,
        kycStatus: user.kycStatus,
        verified: user.verified,
      },
      account: account
        ? {
            accountId: account.accountId,
            currency: account.currency,
            balance: account.balance,
          }
        : null,
    });
  } catch (err) {
    console.error("Me error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}
