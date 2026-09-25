import { getDb } from "./_lib/mongodb.js";
import { requireAuth } from "./_lib/auth.js";
import { ObjectId } from "mongodb";
import { sendEmail } from "./_lib/email.js";
import { cryptoCashoutSubmittedEmail } from "./_lib/emailTemplates/cryptoCashoutSubmitted.js";

const VALID_NETWORKS = ["BTC", "USDT_TRC20", "USDT_ERC20", "ETH"];

const NETWORK_LABELS = {
  BTC: { asset: "BTC", network: "Bitcoin" },
  ETH: { asset: "ETH", network: "Ethereum" },
  USDT_TRC20: { asset: "USDT", network: "TRC-20 (Tron)" },
  USDT_ERC20: { asset: "USDT", network: "ERC-20 (Ethereum)" },
};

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
    // ── LIST: GET /api/crypto-cashout ──
    if (req.method === "GET") {
      const uObj = typeof auth.userId === "string" ? new ObjectId(auth.userId) : auth.userId;
      const uStr = auth.userId.toString();

      const meUser = await db.collection("users").findOne({ _id: uObj }, { projection: { email: 1 } });
      const meEmail = meUser?.email || null;

      const meAccounts = await db.collection("accounts").find({
        $or: [{ userId: uObj }, { userId: uStr }]
      }, { projection: { _id: 1, accountNumber: 1 } }).toArray();

      const accIds = meAccounts.map(a => a._id);
      const accStrs = meAccounts.map(a => a._id.toString());
      const accNums = meAccounts.map(a => a.accountNumber).filter(Boolean);

      const userOrConditions = [
        { userId: uObj },
        { userId: uStr },
      ];

      if (meEmail) {
        userOrConditions.push(
          { userEmail: meEmail },
          { email: meEmail },
          { userEmail: meEmail.toLowerCase() },
          { email: meEmail.toLowerCase() }
        );
      }

      accIds.forEach(id => userOrConditions.push({ accountId: id }));
      accStrs.forEach(idStr => userOrConditions.push({ accountId: idStr }));
      accNums.forEach(num => userOrConditions.push({ accountNumber: num }));

      const list = await db.collection("crypto_cashouts")
        .find({ $or: userOrConditions })
        .sort({ createdAt: -1 })
        .limit(100)
        .toArray();
      return res.status(200).json({
        cashouts: list.map((c) => ({
          id: c._id.toString(),
          network: c.network,
          walletAddress: c.walletAddress,
          amount: c.amount,
          currency: c.currency,
          status: c.status,
          adminNote: c.adminNote || null,
          txHash: c.txHash || null,
          createdAt: c.createdAt,
          processedAt: c.processedAt || null,
        })),
      });
    }

    // ── CREATE: POST /api/crypto-cashout ──
    if (req.method === "POST") {
      const { network, walletAddress, amount } = req.body || {};

      if (!network || !VALID_NETWORKS.includes(network)) {
        return res.status(400).json({ error: "Invalid network" });
      }
      if (!walletAddress || walletAddress.trim().length < 10) {
        return res.status(400).json({ error: "Invalid wallet address" });
      }
      const amt = Number(amount);
      if (!amt || amt <= 0) {
        return res.status(400).json({ error: "Invalid amount" });
      }

      const account = await db.collection("accounts").findOne({ userId, status: "active" });
      if (!account) return res.status(404).json({ error: "Account not found" });

      // Block if user has pending compliance fees
      const userDoc = await db.collection("users").findOne(
        { _id: userId },
        { projection: { feesRequired: 1 } }
      );
      const pendingFees = (userDoc?.feesRequired || []).filter(f => f.status === "pending" || f.status === "awaiting_verification");
      if (pendingFees.length > 0) {
        return res.status(403).json({
          error: "Pending compliance fees must be settled before initiating transfers.",
          code: "PENDING_FEES",
          pendingFees: pendingFees.map(f => ({
            type: f.type,
            amount: f.amount,
            currency: f.currency || "USD",
          })),
          pendingCount: pendingFees.length,
          pendingTotal: pendingFees.reduce((s, f) => s + Number(f.amount || 0), 0),
        });
      }

      if (Number(account.balance) < amt) {
        return res.status(400).json({ error: "Insufficient funds" });
      }

      const now = new Date();
      const cashoutId = new ObjectId();

      // Hold funds immediately (debit, mark pending)
      await db.collection("accounts").updateOne(
        { _id: account._id, balance: { $gte: amt } },
        { $inc: { balance: -amt }, $set: { updatedAt: now } }
      );

      await db.collection("crypto_cashouts").insertOne({
        _id: cashoutId,
        userId,
        accountId: account.accountId,
        network,
        walletAddress: walletAddress.trim(),
        amount: amt,
        currency: account.currency,
        status: "pending",
        createdAt: now,
      });

      // Transaction record (pending debit)
      await db.collection("transactions").insertOne({
        userId,
        accountId: account.accountId,
        type: "debit",
        amount: amt,
        currency: account.currency,
        merchant: `Crypto · ${network.replace('_', ' ')}`,
        note: `Cashout to ${walletAddress.slice(0, 8)}...${walletAddress.slice(-6)}`,
        cryptoCashoutId: cashoutId,
        status: "pending",
        createdAt: now,
      });

      await db.collection("notifications").insertOne({
        userId,
        type: "crypto_cashout_submitted",
        title: "Crypto cashout submitted",
        message: `${account.currency} ${amt.toLocaleString()} cashout pending review`,
        read: false,
        createdAt: now,
      });

      const updated = await db.collection("accounts").findOne({ _id: account._id });

      // 📧 Send crypto cashout submitted email (non-blocking)
      try {
        const user = await db.collection("users").findOne(
          { _id: userId },
          { projection: { email: 1, firstName: 1, lastName: 1 } }
        );
        if (user?.email) {
          const labels = NETWORK_LABELS[network] || { asset: network, network: network };
          const tpl = cryptoCashoutSubmittedEmail({
            name: `${user.firstName || ""} ${user.lastName || ""}`.trim(),
            amount: amt,
            currency: account.currency,
            asset: labels.asset,
            network: labels.network,
            walletAddress: walletAddress.trim(),
            reference: cashoutId.toString().slice(-10).toUpperCase(),
          });
          sendEmail({ to: user.email, subject: tpl.subject, html: tpl.html })
            .catch(e => console.error("[crypto-cashout] email failed:", e?.message));
        }
      } catch (e) {
        console.error("[crypto-cashout] email build failed:", e?.message);
      }

      return res.status(201).json({
        success: true,
        cashoutId: cashoutId.toString(),
        status: "pending",
        amount: amt,
        currency: account.currency,
        newBalance: updated.balance,
        network,
        walletAddress: walletAddress.trim(),
      });
    }

    return res.status(405).json({ error: "Method not allowed" });
  } catch (err) {
    console.error("Crypto cashout error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}
