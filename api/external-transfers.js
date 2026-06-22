import { getDb } from "./_lib/mongodb.js";
import { requireAuth } from "./_lib/auth.js";
import { ObjectId } from "mongodb";

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  if (req.method === "OPTIONS") return res.status(200).end();

  const auth = requireAuth(req, res);
  if (!auth) return;

  const db = await getDb();
  const userId = new ObjectId(auth.userId);

  try {
    // ── LIST: GET /api/external-transfers ──
    if (req.method === "GET") {
      const list = await db.collection("external_transfers")
        .find({ userId })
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
    }

    // ── SEND: POST /api/external-transfers ──
    if (req.method === "POST") {
      const {
        amount, reason, linkedBankId,
        holderName, bankName, accountNumber,
        country, bankCode, bankCodeType, swift,
        branchName, bankAddress,
      } = req.body || {};

      const amt = Number(amount);
      if (!amt || amt <= 0) return res.status(400).json({ error: "Invalid amount" });

      const sender = await db.collection("accounts").findOne({ userId, status: "active" });
      if (!sender) return res.status(404).json({ error: "Account not found" });
      if (Number(sender.balance) < amt) return res.status(400).json({ error: "Insufficient funds" });

      let bankDetails;
      if (linkedBankId) {
        const linked = await db.collection("linked_banks").findOne({
          _id: new ObjectId(linkedBankId),
          userId,
        });
        if (!linked) return res.status(404).json({ error: "Linked bank not found" });
        bankDetails = {
          holderName: linked.holderName,
          bankName: linked.bankName,
          accountNumber: linked.accountNumber,
          country: linked.country,
          bankCode: linked.bankCode || linked.ifsc || linked.routingNumber || null,
          bankCodeType: linked.bankCodeType || (linked.ifsc ? "IFSC" : linked.routingNumber ? "Routing" : null),
          swift: linked.swift,
          branchName: linked.branchName,
          bankAddress: linked.bankAddress,
        };
      } else {
        if (!holderName || !bankName || !accountNumber) {
          return res.status(400).json({ error: "Bank details required" });
        }
        bankDetails = {
          holderName: holderName.trim(),
          bankName: bankName.trim(),
          accountNumber: accountNumber.trim(),
          country: country?.trim()?.toUpperCase() || null,
          bankCode: bankCode?.trim()?.toUpperCase() || null,
          bankCodeType: bankCodeType?.trim() || null,
          swift: swift?.trim()?.toUpperCase() || null,
          branchName: branchName?.trim() || null,
          bankAddress: bankAddress?.trim() || null,
        };
      }

      const now = new Date();
      const transferId = new ObjectId();

      await db.collection("accounts").updateOne(
        { _id: sender._id, balance: { $gte: amt } },
        { $inc: { balance: -amt }, $set: { updatedAt: now } }
      );

      await db.collection("external_transfers").insertOne({
        _id: transferId,
        userId,
        fromAccountId: sender.accountId,
        amount: amt,
        currency: sender.currency,
        reason: reason?.trim() || null,
        bankDetails,
        status: "pending",
        createdAt: now,
      });

      await db.collection("transactions").insertOne({
        userId,
        accountId: sender.accountId,
        type: "debit",
        amount: amt,
        currency: sender.currency,
        merchant: bankDetails.bankName,
        note: `Wire to ${bankDetails.holderName} · ${bankDetails.bankName}`,
        externalTransferId: transferId,
        status: "pending",
        createdAt: now,
      });

      await db.collection("notifications").insertOne({
        userId,
        type: "external_transfer_submitted",
        title: "External transfer submitted",
        message: `${sender.currency} ${amt.toLocaleString()} to ${bankDetails.bankName} — awaiting review`,
        read: false,
        createdAt: now,
      });

      const updated = await db.collection("accounts").findOne({ _id: sender._id });

      return res.status(200).json({
        success: true,
        transferId: transferId.toString(),
        status: "pending",
        newBalance: updated.balance,
        currency: sender.currency,
        amount: amt,
        bankDetails,
      });
    }

    return res.status(405).json({ error: "Method not allowed" });
  } catch (err) {
    console.error("External transfer error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}
