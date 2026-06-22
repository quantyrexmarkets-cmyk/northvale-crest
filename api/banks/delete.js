import { getDb } from "../_lib/mongodb.js";
import { requireAuth } from "../_lib/auth.js";
import { ObjectId } from "mongodb";

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const auth = requireAuth(req, res);
  if (!auth) return;

  try {
    const { bankId } = req.body || {};
    if (!bankId) return res.status(400).json({ error: "bankId required" });

    const db = await getDb();
    const result = await db.collection("linked_banks").deleteOne({
      _id: new ObjectId(bankId),
      userId: new ObjectId(auth.userId),
    });

    if (result.deletedCount === 0) {
      return res.status(404).json({ error: "Bank not found" });
    }
    return res.status(200).json({ success: true });
  } catch (err) {
    console.error("Delete bank error:", err);
    return res.status(500).json({ error: "Failed to delete bank" });
  }
}
