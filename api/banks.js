import { getDb } from "./_lib/mongodb.js";
import { requireAuth } from "./_lib/auth.js";
import { ObjectId } from "mongodb";

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, DELETE, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  if (req.method === "OPTIONS") return res.status(200).end();

  const auth = requireAuth(req, res);
  if (!auth) return;

  const db = await getDb();
  const userId = new ObjectId(auth.userId);
  const action = req.query.action; // ?action=add | ?action=delete

  try {
    // ── LIST: GET /api/banks ──
    if (req.method === "GET") {
      const list = await db.collection("linked_banks")
        .find({ userId })
        .sort({ createdAt: -1 })
        .toArray();
      return res.status(200).json({
        banks: list.map((b) => ({
          id: b._id.toString(),
          holderName: b.holderName,
          bankName: b.bankName,
          accountNumber: b.accountNumber,
          country: b.country,
          bankCode: b.bankCode || b.ifsc || b.routingNumber || null,
          bankCodeType: b.bankCodeType || (b.ifsc ? "IFSC" : b.routingNumber ? "Routing" : null),
          swift: b.swift,
          branchName: b.branchName,
          bankAddress: b.bankAddress,
          nickname: b.nickname,
          createdAt: b.createdAt,
        })),
      });
    }

    // ── ADD: POST /api/banks?action=add ──
    if (req.method === "POST" && action === "add") {
      const {
        holderName, bankName, accountNumber,
        country, bankCode, bankCodeType, swift,
        branchName, bankAddress, nickname,
      } = req.body || {};

      if (!holderName || !bankName || !accountNumber) {
        return res.status(400).json({ error: "Holder name, bank name and account number are required" });
      }

      const result = await db.collection("linked_banks").insertOne({
        userId,
        holderName: holderName.trim(),
        bankName: bankName.trim(),
        accountNumber: accountNumber.trim(),
        country: country?.trim()?.toUpperCase() || null,
        bankCode: bankCode?.trim()?.toUpperCase() || null,
        bankCodeType: bankCodeType?.trim() || null,
        swift: swift?.trim()?.toUpperCase() || null,
        branchName: branchName?.trim() || null,
        bankAddress: bankAddress?.trim() || null,
        nickname: nickname?.trim() || null,
        createdAt: new Date(),
      });

      return res.status(201).json({ success: true, id: result.insertedId.toString() });
    }

    // ── DELETE: POST /api/banks?action=delete ──
    if (req.method === "POST" && action === "delete") {
      const { bankId } = req.body || {};
      if (!bankId) return res.status(400).json({ error: "bankId required" });

      const result = await db.collection("linked_banks").deleteOne({
        _id: new ObjectId(bankId),
        userId,
      });
      if (result.deletedCount === 0) return res.status(404).json({ error: "Bank not found" });
      return res.status(200).json({ success: true });
    }

    return res.status(405).json({ error: "Method not allowed" });
  } catch (err) {
    console.error("Banks error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}
