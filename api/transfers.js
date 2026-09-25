import { getDb } from "./_lib/mongodb.js";
import { requireAuth } from "./_lib/auth.js";
import { ObjectId } from "mongodb";
import { sendEmail } from "./_lib/email.js";
import { transferSentEmail } from "./_lib/emailTemplates/transferSent.js";
import { transferReceivedEmail } from "./_lib/emailTemplates/transferReceived.js";

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");

  if (req.method === "OPTIONS") return res.status(200).end();

  const auth = requireAuth(req, res);
  if (!auth) return;

  const db = await getDb();
  const action = req.query.action; // ?action=lookup | ?action=send

  try {
    // ── RECENT RECIPIENTS (GET) ──
    // ── ALL MY MEMBER TRANSFERS (GET) ──
    if (req.method === "GET" && action === "my-transfers") {
      const meId = new ObjectId(auth.userId);
      const meStr = auth.userId.toString();

      const meUser = await db.collection("users").findOne({ _id: meId }, { projection: { email: 1 } });
      const meEmail = meUser?.email || null;

      const meAccounts = await db.collection("accounts").find({
        $or: [{ userId: meId }, { userId: meStr }]
      }, { projection: { _id: 1, accountNumber: 1 } }).toArray();

      const accIds = meAccounts.map(a => a._id);
      const accStrs = meAccounts.map(a => a._id.toString());
      const accNums = meAccounts.map(a => a.accountNumber).filter(Boolean);

      const userOrConditions = [
        { userId: meId },
        { userId: meStr },
        { fromUserId: meId },
        { toUserId: meId },
        { fromUserId: meStr },
        { toUserId: meStr },
      ];

      if (meEmail) {
        userOrConditions.push(
          { email: meEmail }, { userEmail: meEmail },
          { senderEmail: meEmail }, { recipientEmail: meEmail },
          { email: meEmail.toLowerCase() }, { userEmail: meEmail.toLowerCase() }
        );
      }

      accIds.forEach(id => {
        userOrConditions.push({ accountId: id }, { fromAccountId: id }, { toAccountId: id });
      });
      accStrs.forEach(idStr => {
        userOrConditions.push({ accountId: idStr }, { fromAccountId: idStr }, { toAccountId: idStr });
      });
      accNums.forEach(num => {
        userOrConditions.push({ accountNumber: num }, { fromAccountNumber: num }, { toAccountNumber: num });
      });

      const list = await db.collection("transfers").find({
        $or: userOrConditions
      }).sort({ createdAt: -1 }).limit(100).toArray();

      return res.status(200).json({
        transfers: list.map(t => ({
          id: t._id.toString(),
          direction: (t.fromUserId?.toString() === meStr || t.fromUserId?.toString() === meId.toString()) ? "sent" : "received",
          amount: t.amount,
          currency: t.currency || "USD",
          recipientName: t.recipientName || "Member",
          accountId: t.toAccountId || t.fromAccountId || "",
          note: t.note || null,
          createdAt: t.createdAt,
        }))
      });
    }

    if (req.method === "GET" && action === "recent") {
      const senderUserId = new ObjectId(auth.userId);
      const recent = await db.collection("transfers").aggregate([
        { $match: { fromUserId: senderUserId } },
        { $sort: { createdAt: -1 } },
        {
          $group: {
            _id: "$toAccountId",
            toAccountId: { $first: "$toAccountId" },
            toUserId: { $first: "$toUserId" },
            recipientName: { $first: "$recipientName" },
            lastAmount: { $first: "$amount" },
            lastSentAt: { $first: "$createdAt" },
            count: { $sum: 1 },
          },
        },
        { $sort: { lastSentAt: -1 } },
        { $limit: 8 },
      ]).toArray();

      const enriched = await Promise.all(recent.map(async (r) => {
        let name = r.recipientName;
        if (!name || name === "Unknown") {
          if (r.toUserId) {
            const u = await db.collection("users").findOne(
              { _id: r.toUserId },
              { projection: { firstName: 1, lastName: 1 } }
            );
            if (u) name = `${u.firstName || ""} ${u.lastName || ""}`.trim();
          }
          if (!name) {
            const acc = await db.collection("accounts").findOne({ accountId: r.toAccountId });
            if (acc) {
              const u = await db.collection("users").findOne(
                { _id: acc.userId },
                { projection: { firstName: 1, lastName: 1 } }
              );
              if (u) name = `${u.firstName || ""} ${u.lastName || ""}`.trim();
            }
          }
        }
        return {
          accountId: r.toAccountId,
          recipientName: name || "Member",
          lastAmount: r.lastAmount,
          lastSentAt: r.lastSentAt,
          transferCount: r.count,
        };
      }));

      return res.status(200).json({ recipients: enriched });
    }

    // ── TRANSFER HISTORY WITH SPECIFIC USER (GET) ──
    if (req.method === "GET" && action === "history") {
      const meId = new ObjectId(auth.userId);
      const withAccountId = (req.query.with || "").trim().toUpperCase();
      if (!withAccountId) return res.status(400).json({ error: "Missing 'with' parameter" });

      const otherAccount = await db.collection("accounts").findOne({ accountId: withAccountId });
      if (!otherAccount) return res.status(404).json({ error: "User not found" });

      const otherUser = await db.collection("users").findOne(
        { _id: otherAccount.userId },
        { projection: { firstName: 1, lastName: 1, avatarUrl: 1 } }
      );

      const myAccount = await db.collection("accounts").findOne({ userId: meId });

      const history = await db.collection("transfers").find({
        $or: [
          { fromUserId: meId, toAccountId: withAccountId },
          { fromUserId: otherAccount.userId, toAccountId: myAccount?.accountId },
        ],
      }).sort({ createdAt: 1 }).toArray();

      const totalSent = history
        .filter(t => t.fromUserId.toString() === meId.toString())
        .reduce((s, t) => s + Number(t.amount || 0), 0);
      const totalReceived = history
        .filter(t => t.fromUserId.toString() !== meId.toString())
        .reduce((s, t) => s + Number(t.amount || 0), 0);

      return res.status(200).json({
        user: {
          accountId: otherAccount.accountId,
          name: otherUser ? `${otherUser.firstName || ""} ${otherUser.lastName || ""}`.trim() : "Member",
          avatarUrl: otherUser?.avatarUrl || null,
        },
        history: history.map(t => ({
          id: t._id.toString(),
          direction: t.fromUserId.toString() === meId.toString() ? "sent" : "received",
          amount: t.amount,
          note: t.note || null,
          createdAt: t.createdAt,
          status: t.status || "completed",
        })),
        totals: {
          sent: totalSent,
          received: totalReceived,
          net: totalSent - totalReceived,
          count: history.length,
        },
      });
    }

    if (req.method !== "POST") {
      return res.status(405).json({ error: "Method not allowed" });
    }

    // ── LOOKUP ──
    if (action === "lookup") {
      const { accountId } = req.body || {};
      if (!accountId) return res.status(400).json({ error: "Account ID required" });
      const normalized = accountId.trim().toUpperCase();

      const account = await db.collection("accounts").findOne({ accountId: normalized });
      if (!account) return res.status(404).json({ error: "Account not found" });
      if (account.status !== "active") return res.status(403).json({ error: "Account is not active" });

      const user = await db.collection("users").findOne(
        { _id: account.userId },
        { projection: { firstName: 1, lastName: 1 } }
      );

      return res.status(200).json({
        accountId: account.accountId,
        currency: account.currency,
        recipientName: user ? `${user.firstName} ${user.lastName}` : "Unknown",
      });
    }

    // ── SEND ──
    if (action === "send") {
      const { toAccountId, amount, note } = req.body || {};
      if (!toAccountId || !amount) return res.status(400).json({ error: "Recipient and amount required" });

      const amt = Number(amount);
      if (isNaN(amt) || amt <= 0) return res.status(400).json({ error: "Invalid amount" });

      const toNormalized = toAccountId.trim().toUpperCase();
      const accounts = db.collection("accounts");
      const transactions = db.collection("transactions");
      const transfers = db.collection("transfers");

      const senderUserId = new ObjectId(auth.userId);
      const sender = await accounts.findOne({ userId: senderUserId, status: "active" });
      if (!sender) return res.status(404).json({ error: "Sender account not found" });
      if (sender.accountId === toNormalized) return res.status(400).json({ error: "Cannot transfer to yourself" });

      const recipient = await accounts.findOne({ accountId: toNormalized, status: "active" });
      if (!recipient) return res.status(404).json({ error: "Recipient account not found" });
      if (sender.currency !== recipient.currency) {
        return res.status(400).json({ error: `Currency mismatch (you: ${sender.currency}, recipient: ${recipient.currency})` });
      }
      if (Number(sender.balance) < amt) return res.status(400).json({ error: "Insufficient funds" });

      const now = new Date();
      const transferId = new ObjectId();
      const recipientUser = await db.collection("users").findOne(
        { _id: recipient.userId },
        { projection: { firstName: 1, lastName: 1, email: 1 } }
      );
      const senderUser = await db.collection("users").findOne(
        { _id: senderUserId },
        { projection: { firstName: 1, lastName: 1, email: 1 } }
      );
      const recipientName = recipientUser ? `${recipientUser.firstName} ${recipientUser.lastName}` : "Unknown";
      const senderName = senderUser ? `${senderUser.firstName} ${senderUser.lastName}` : "Unknown";

      await accounts.updateOne({ _id: sender._id, balance: { $gte: amt } }, { $inc: { balance: -amt }, $set: { updatedAt: now } });
      await accounts.updateOne({ _id: recipient._id }, { $inc: { balance: amt }, $set: { updatedAt: now } });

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

      await transactions.insertMany([
        {
          userId: senderUserId, accountId: sender.accountId,
          type: "debit", amount: amt, currency: sender.currency,
          merchant: recipientName, note: note || `Transfer to ${recipient.accountId}`,
          transferId, status: "completed", createdAt: now,
        },
        {
          userId: recipient.userId, accountId: recipient.accountId,
          type: "credit", amount: amt, currency: sender.currency,
          merchant: senderName, note: note || `Transfer from ${sender.accountId}`,
          transferId, status: "completed", createdAt: now,
        },
      ]);

      await db.collection("notifications").insertMany([
        {
          userId: senderUserId, type: "transfer_sent",
          title: "Transfer sent",
          message: `You sent ${sender.currency} ${amt} to ${recipientName}`,
          read: false, createdAt: now,
        },
        {
          userId: recipient.userId, type: "transfer_received",
          title: "Money received",
          message: `You received ${sender.currency} ${amt} from ${senderName}`,
          read: false, createdAt: now,
        },
      ]);

      const updated = await accounts.findOne({ _id: sender._id });
      const updatedRecipient = await accounts.findOne({ _id: recipient._id });

      // 📧 Send emails to both parties (non-blocking)
      try {
        if (senderUser?.email) {
          const tpl = transferSentEmail({
            name: senderName,
            amount: amt,
            currency: sender.currency,
            recipientName,
            recipientAccountId: recipient.accountId,
            newBalance: updated.balance,
            note: note || null,
          });
          sendEmail({ to: senderUser.email, subject: tpl.subject, html: tpl.html })
            .catch(e => console.error("[transfers] sender email failed:", e?.message));
        }
        if (recipientUser?.email) {
          const tpl = transferReceivedEmail({
            name: recipientName,
            amount: amt,
            currency: sender.currency,
            senderName,
            senderAccountId: sender.accountId,
            newBalance: updatedRecipient.balance,
            note: note || null,
          });
          sendEmail({ to: recipientUser.email, subject: tpl.subject, html: tpl.html })
            .catch(e => console.error("[transfers] recipient email failed:", e?.message));
        }
      } catch (e) {
        console.error("[transfers] email build failed:", e?.message);
      }

      return res.status(200).json({
        success: true,
        transferId: transferId.toString(),
        newBalance: updated.balance,
        currency: sender.currency,
        recipient: { accountId: recipient.accountId, name: recipientName },
        amount: amt,
      });
    }

    return res.status(400).json({ error: "Unknown action" });
  } catch (err) {
    console.error("Transfer error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}
