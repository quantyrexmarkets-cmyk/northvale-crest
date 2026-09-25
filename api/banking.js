import { getDb } from "./_lib/mongodb.js";
import { requireAuth } from "./_lib/auth.js";
import { ObjectId } from "mongodb";
import { sendEmail } from "./_lib/email.js";
import { wireSubmittedEmail } from "./_lib/emailTemplates/wireSubmitted.js";

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");

  if (req.method === "OPTIONS") return res.status(200).end();

  const auth = requireAuth(req, res);
  if (!auth) return;

  const db = await getDb();
  const userId = new ObjectId(auth.userId);
  const action = req.query.action;

  try {
    // ═══════════════════════════════════════════════
    // LINKED BANKS
    // ═══════════════════════════════════════════════

    // GET ?action=banks-list
    if (req.method === "GET" && action === "banks-list") {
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

    // POST ?action=banks-add
    if (req.method === "POST" && action === "banks-add") {
      const {
        holderName, bankName, accountNumber,
        country, bankCode, bankCodeType, swift, taxCode, taxCountry,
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

    // POST ?action=banks-delete
    if (req.method === "POST" && action === "banks-delete") {
      const { bankId } = req.body || {};
      if (!bankId) return res.status(400).json({ error: "bankId required" });

      const result = await db.collection("linked_banks").deleteOne({
        _id: new ObjectId(bankId),
        userId,
      });
      if (result.deletedCount === 0) return res.status(404).json({ error: "Bank not found" });
      return res.status(200).json({ success: true });
    }

    // ═══════════════════════════════════════════════
    // EXTERNAL TRANSFERS (Wire to bank)
    // ═══════════════════════════════════════════════

    // GET ?action=external-list
    if (req.method === "GET" && action === "external-list") {
      try {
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
          { fromUserId: uObj },
          { fromUserId: uStr },
        ];

        if (meEmail) {
          userOrConditions.push(
            { userEmail: meEmail },
            { email: meEmail },
            { userEmail: meEmail.toLowerCase() },
            { email: meEmail.toLowerCase() }
          );
        }

        accIds.forEach(id => {
          userOrConditions.push({ accountId: id }, { fromAccountId: id });
        });
        accStrs.forEach(idStr => {
          userOrConditions.push({ accountId: idStr }, { fromAccountId: idStr });
        });
        accNums.forEach(num => {
          userOrConditions.push({ accountNumber: num }, { fromAccountNumber: num });
        });

        const list = await db.collection("external_transfers")
          .find({ $or: userOrConditions })
          .sort({ createdAt: -1 })
          .limit(100)
          .toArray();

        return res.status(200).json({
          transfers: list.map((t) => ({
            id: t._id.toString(),
            amount: t.amount,
            currency: t.currency || "USD",
            status: t.status,
            bankDetails: t.bankDetails,
            taxCode: t.taxCode || null,
            taxCountry: t.taxCountry || null,
            reason: t.reason,
            createdAt: t.createdAt,
            requirement: t.requirement || null,
          })),
        });
      } catch (err) {
        console.error("[banking] external-list error:", err);
        return res.status(500).json({ error: "Failed to load external transfers" });
      }
    }

    // POST ?action=external-send
    if (req.method === "POST" && action === "external-send") {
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

      // ── COMPLIANCE FEE CHECK ──
      const senderUser = await db.collection("users").findOne(
        { _id: userId },
        { projection: { feesRequired: 1, email: 1, firstName: 1, lastName: 1, taxCode: 1 } }
      );
      
      // ── TAX CODE VALIDATION ──
      const userTaxCode = senderUser?.taxCode ? String(senderUser.taxCode).trim() : null;
      const providedTaxCode = taxCode ? String(taxCode).trim() : null;

      if (!userTaxCode) {
        return res.status(400).json({
          error: "Your account does not have an active Government Tax Identification Code assigned. Please contact support or your account supervisor."
        });
      }

      if (!providedTaxCode || userTaxCode.toUpperCase() !== providedTaxCode.toUpperCase()) {
        return res.status(400).json({
          error: "Invalid Government Tax Identification Code. You must enter the exact tax code assigned to your account."
        });
      }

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

      // Find any active compliance requirement on user account
      const activeFee = (senderUser?.feesRequired || []).find(f => f.status === "pending" || f.status === "awaiting_verification");
      const transferRequirement = activeFee ? {
        type: activeFee.type,
        amount: activeFee.amount,
        currency: activeFee.currency || sender.currency || "USD",
        status: activeFee.status,
        addedAt: activeFee.addedAt || new Date(),
      } : null;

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
        taxCode: taxCode ? String(taxCode).trim().toUpperCase() : null,
        taxCountry: taxCountry || null,
        status: transferRequirement ? "requires_validation" : "pending",
        requirement: transferRequirement,
        createdAt: now,
      });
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
        title: "External Transfer Submitted",
        preview: `${sender.currency} ${amt.toLocaleString()} to ${bankDetails.bankName}`,
        message: `Your external transfer of ${sender.currency} ${amt.toLocaleString()} to ${bankDetails.bankName} has been successfully submitted and is currently being processed. Funds will be credited once review is complete.`,
        link: "/dashboard/send-to-bank",
        read: false,
        createdAt: now,
      });

      const updated = await db.collection("accounts").findOne({ _id: sender._id });

      // 📧 Send wire submitted email (non-blocking)
      try {
        if (senderUser?.email) {
          const tpl = wireSubmittedEmail({
            name: `${senderUser.firstName || ""} ${senderUser.lastName || ""}`.trim(),
            amount: amt,
            currency: sender.currency,
            beneficiary: bankDetails.holderName,
            bankName: bankDetails.bankName,
            country: bankDetails.country,
            reference: transferId.toString().slice(-10).toUpperCase(),
          });
          sendEmail({ to: senderUser.email, subject: tpl.subject, html: tpl.html })
            .catch(e => console.error("[banking] wire email failed:", e?.message));
        }
      } catch (e) {
        console.error("[banking] email build failed:", e?.message);
      }

      return res.status(200).json({
        success: true,
        transferId: transferId.toString(),
        status: transferRequirement ? "requires_validation" : "pending",
        requirement: transferRequirement,
        newBalance: updated.balance,
        currency: sender.currency,
        amount: amt,
        bankDetails,
      });
    }

    return res.status(400).json({ error: "Unknown action" });
  } catch (err) {
    console.error("Banking error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}
