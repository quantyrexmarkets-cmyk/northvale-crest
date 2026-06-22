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
    const { toAccountId, amount, note } = req.body || {};

    if (!toAccountId || !amount) {
      return res.status(400).json({ error: "Recipient and amount required" });
    }

    const amt = Number(amount);
    if (isNaN(amt) || amt <= 0) {
      return res.status(400).json({ error: "Invalid amount" });
    }

    const toNormalized = toAccountId.trim().toUpperCase();

    const db = await getDb();
    const accounts = db.collection("accounts");
    const transactions = db.collection("transactions");
    const transfers = db.collection("transfers");

    const senderUserId = new ObjectId(auth.userId);

    // Get sender account
    const sender = await accounts.findOne({ userId: senderUserId, status: "active" });
    if (!sender) return res.status(404).json({ error: "Sender account not found" });

    // Block self-transfer
    if (sender.accountId === toNormalized) {
      return res.status(400).json({ error: "Cannot transfer to yourself" });
    }

    // Get recipient
    const recipient = await accounts.findOne({ accountId: toNormalized, status: "active" });
    if (!recipient) return res.status(404).json({ error: "Recipient account not found" });

    // Currency check
    if (sender.currency !== recipient.currency) {
      return res.status(400).json({
        error: `Currency mismatch (you: ${sender.currency}, recipient: ${recipient.currency})`,
      });
    }

    // Balance check
    if (Number(sender.balance) < amt) {
      return res.status(400).json({ error: "Insufficient funds" });
    }

    const now = new Date();
    const transferId = new ObjectId();

    // Get recipient user for transaction labels
    const recipientUser = await db.collection("users").findOne(
      { _id: recipient.userId },
      { projection: { firstName: 1, lastName: 1 } }
    );
    const senderUser = await db.collection("users").findOne(
      { _id: senderUserId },
      { projection: { firstName: 1, lastName: 1 } }
    );

    const recipientName = recipientUser
      ? `${recipientUser.firstName} ${recipientUser.lastName}`
      : "Unknown";
    const senderName = senderUser
      ? `${senderUser.firstName} ${senderUser.lastName}`
      : "Unknown";

    // ── Atomic-ish operations ──
    // 1. Debit sender
    await accounts.updateOne(
      { _id: sender._id, balance: { $gte: amt } },
      { $inc: { balance: -amt }, $set: { updatedAt: now } }
    );

    // 2. Credit recipient
    await accounts.updateOne(
      { _id: recipient._id },
      { $inc: { balance: amt }, $set: { updatedAt: now } }
    );

    // 3. Create transfer record
    await transfers.insertOne({
      _id: transferId,
      fromUserId: senderUserId,
      fromAccountId: sender.accountId,
      toUserId: recipient.userId,
      toAccountId: recipient.accountId,
      amount: amt,
      currency: sender.currency,
      note: note || null,
      status: "completed",
      createdAt: now,
    });

    // 4. Create transaction for sender (debit)
    await transactions.insertOne({
      userId: senderUserId,
      accountId: sender.accountId,
      type: "debit",
      amount: amt,
      currency: sender.currency,
      merchant: recipientName,
      note: note || `Transfer to ${recipient.accountId}`,
      transferId,
      status: "completed",
      createdAt: now,
    });

    // 5. Create transaction for recipient (credit)
    await transactions.insertOne({
      userId: recipient.userId,
      accountId: recipient.accountId,
      type: "credit",
      amount: amt,
      currency: sender.currency,
      merchant: senderName,
      note: note || `Transfer from ${sender.accountId}`,
      transferId,
      status: "completed",
      createdAt: now,
    });

    // 6. Notifications
    await db.collection("notifications").insertMany([
      {
        userId: senderUserId,
        type: "transfer_sent",
        title: "Transfer sent",
        message: `You sent ${sender.currency} ${amt} to ${recipientName}`,
        read: false,
        createdAt: now,
      },
      {
        userId: recipient.userId,
        type: "transfer_received",
        title: "Money received",
        message: `You received ${sender.currency} ${amt} from ${senderName}`,
        read: false,
        createdAt: now,
      },
    ]);

    // Fetch new balance for response
    const updated = await accounts.findOne({ _id: sender._id });

    return res.status(200).json({
      success: true,
      transferId: transferId.toString(),
      newBalance: updated.balance,
      currency: sender.currency,
      recipient: { accountId: recipient.accountId, name: recipientName },
      amount: amt,
    });
  } catch (err) {
    console.error("Transfer error:", err);
    return res.status(500).json({ error: "Transfer failed" });
  }
}
