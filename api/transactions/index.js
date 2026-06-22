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
    const limit = Math.min(parseInt(req.query.limit) || 20, 100);

    const list = await db
      .collection("transactions")
      .find({ userId: new ObjectId(auth.userId) })
      .sort({ createdAt: -1 })
      .limit(limit)
      .toArray();

    return res.status(200).json({
      transactions: list.map((t) => ({
        id: t._id.toString(),
        type: t.type,
        amount: t.amount,
        currency: t.currency,
        merchant: t.merchant,
        note: t.note,
        status: t.status,
        createdAt: t.createdAt,
      })),
    });
  } catch (err) {
    console.error("Transactions error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}
