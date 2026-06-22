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
    const list = await db.collection("external_transfers")
      .find({ userId: new ObjectId(auth.userId) })
      .sort({ createdAt: -1 })
      .limit(50)
      .toArray();

    return res.status(200).json({
      transfers: list.map((t) => ({
        id: t._id.toString(),
        amount: t.amount,
        currency: t.currency,
        status: t.status,
        bankDetails: t.bankDetails,
        reason: t.reason,
        createdAt: t.createdAt,
      })),
    });
  } catch (err) {
    console.error("List external transfers error:", err);
    return res.status(500).json({ error: "Failed to list" });
  }
}
