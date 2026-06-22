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
    const list = await db.collection("linked_banks")
      .find({ userId: new ObjectId(auth.userId) })
      .sort({ createdAt: -1 })
      .toArray();

    return res.status(200).json({
      banks: list.map((b) => ({
        id: b._id.toString(),
        holderName: b.holderName,
        bankName: b.bankName,
        accountNumber: b.accountNumber,
        ifsc: b.ifsc,
        routingNumber: b.routingNumber,
        swift: b.swift,
        branchName: b.branchName,
        bankAddress: b.bankAddress,
        country: b.country,
        nickname: b.nickname,
        createdAt: b.createdAt,
      })),
    });
  } catch (err) {
    console.error("List banks error:", err);
    return res.status(500).json({ error: "Failed to list banks" });
  }
}
