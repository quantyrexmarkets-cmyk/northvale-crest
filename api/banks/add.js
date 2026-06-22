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
    const {
      holderName, bankName, accountNumber,
      ifsc, routingNumber, swift,
      branchName, bankAddress, country, nickname,
    } = req.body || {};

    if (!holderName || !bankName || !accountNumber) {
      return res.status(400).json({ error: "Holder name, bank name and account number are required" });
    }

    const db = await getDb();
    const userId = new ObjectId(auth.userId);

    const result = await db.collection("linked_banks").insertOne({
      userId,
      holderName: holderName.trim(),
      bankName: bankName.trim(),
      accountNumber: accountNumber.trim(),
      ifsc: ifsc?.trim() || null,
      routingNumber: routingNumber?.trim() || null,
      swift: swift?.trim()?.toUpperCase() || null,
      branchName: branchName?.trim() || null,
      bankAddress: bankAddress?.trim() || null,
      country: country?.trim() || null,
      nickname: nickname?.trim() || null,
      createdAt: new Date(),
    });

    return res.status(201).json({ success: true, id: result.insertedId.toString() });
  } catch (err) {
    console.error("Add bank error:", err);
    return res.status(500).json({ error: "Failed to add bank" });
  }
}
