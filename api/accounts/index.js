import { getDb } from "../_lib/mongodb.js";
import { requireAuth } from "../_lib/auth.js";
import { ObjectId } from "mongodb";

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });

  const auth = requireAuth(req, res);
  if (!auth) return;

  try {
    const db = await getDb();
    const list = await db
      .collection("accounts")
      .find({ userId: new ObjectId(auth.userId), status: "active" })
      .sort({ createdAt: 1 })
      .toArray();

    return res.status(200).json({
      accounts: list.map((a) => ({
        id: a._id.toString(),
        accountId: a.accountId,
        currency: a.currency,
        balance: a.balance,
        type: a.type,
        status: a.status,
        createdAt: a.createdAt,
      })),
    });
  } catch (err) {
    console.error("Accounts error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}
