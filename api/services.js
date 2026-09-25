import { getDb } from "./_lib/mongodb.js";
import { uploadToCloudinary } from "./_lib/cloudinary.js";
import { requireAuth } from "./_lib/auth.js";
import { ObjectId } from "mongodb";


import { sendEmail } from "./_lib/email.js";
import { kycApprovedEmail } from "./_lib/emailTemplates/kycApproved.js";
import { kycRejectedEmail } from "./_lib/emailTemplates/kycRejected.js";
import { complianceFeeEmail } from "./_lib/emailTemplates/complianceFee.js";
import { wireApprovedEmail } from "./_lib/emailTemplates/wireApproved.js";
import { wireRejectedEmail } from "./_lib/emailTemplates/wireRejected.js";
import { cryptoCashoutApprovedEmail } from "./_lib/emailTemplates/cryptoCashoutApproved.js";
import { cryptoCashoutRejectedEmail } from "./_lib/emailTemplates/cryptoCashoutRejected.js";
import { depositConfirmedEmail } from "./_lib/emailTemplates/depositConfirmed.js";
import { accountApprovedEmail } from "./_lib/emailTemplates/accountApproved.js";
import { twoFactorChangedEmail } from "./_lib/emailTemplates/twoFactorChanged.js";
import bcrypt from "bcryptjs";
import { COMPLIANCE_FEES } from "./_lib/feeTypes.js";

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  if (req.method === "OPTIONS") return res.status(200).end();

  const auth = requireAuth(req, res);
  if (!auth) return;

  
  const action = req.query.action;

  let userId = auth.userId;
  if (typeof userId === 'string' && userId.length === 24 && /^[0-9a-fA-F]{24}$/.test(userId)) {
    try {
    const db = await getDb(); userId = new ObjectId(userId); } catch (e) {}
  }

  try {
    // ═══════════════════════════════════════════════
    // BILLS
    // ═══════════════════════════════════════════════

    // POST ?action=bills-pay
    if (req.method === "POST" && action === "bills-pay") {
      const { category, provider, customerId, customerName, amount, plan } = req.body || {};
      if (!category || !provider || !customerId || !amount) {
        return res.status(400).json({ error: "Missing required fields" });
      }
      const amt = Number(amount);
      if (!amt || amt <= 0) return res.status(400).json({ error: "Invalid amount" });

      const account = await db.collection("accounts").findOne({ userId, status: "active" });
      if (!account) return res.status(404).json({ error: "Account not found" });
      if (Number(account.balance) < amt) return res.status(400).json({ error: "Insufficient funds" });

      const now = new Date();
      const billId = new ObjectId();

      // Deduct
      await db.collection("accounts").updateOne(
        { _id: account._id, balance: { $gte: amt } },
        { $inc: { balance: -amt }, $set: { updatedAt: now } }
      );

      // Insert bill record
      await db.collection("bills").insertOne({
        _id: billId,
        userId,
        accountId: account.accountId,
        category,
        provider,
        customerId: customerId.trim(),
        customerName: customerName?.trim() || null,
        plan: plan?.trim() || null,
        amount: amt,
        currency: account.currency,
        status: "completed",
        createdAt: now,
      });

      // Transaction record
      await db.collection("transactions").insertOne({
        userId,
        accountId: account.accountId,
        type: "debit",
        amount: amt,
        currency: account.currency,
        merchant: provider,
        category: "bill",
        note: `${category} · ${provider} · ${customerId}`,
        billId,
        status: "completed",
        createdAt: now,
      });

      // Notification
      await db.collection("notifications").insertOne({
        userId,
        type: "info",
        title: "Bill Payment Successful",
        preview: `${account.currency} ${amt.toLocaleString()} paid to ${provider}`,
        message: `Your payment of ${account.currency} ${amt.toLocaleString()} to ${provider} (${category}) has been processed successfully. Customer reference: ${customerId}.`,
        link: "/dashboard/bills",
        read: false,
        createdAt: now,
      });

      const updated = await db.collection("accounts").findOne({ _id: account._id });

      return res.status(200).json({
        success: true,
        billId: billId.toString(),
        newBalance: updated.balance,
        currency: account.currency,
        receipt: {
          category,
          provider,
          customerId,
          amount: amt,
          paidAt: now,
        },
      });
    }

    // GET ?action=bills-history
    if (req.method === "GET" && action === "bills-history") {
      const list = await db.collection("bills")
        .find({ userId })
        .sort({ createdAt: -1 })
        .limit(50)
        .toArray();
      return res.status(200).json({
        bills: list.map((b) => ({
          id: b._id.toString(),
          category: b.category,
          provider: b.provider,
          customerId: b.customerId,
          customerName: b.customerName,
          plan: b.plan,
          amount: b.amount,
          currency: b.currency,
          status: b.status,
          createdAt: b.createdAt,
        })),
      });
    }

    // ═══════════════════════════════════════════════
    // LOANS
    // ═══════════════════════════════════════════════

    // POST ?action=loans-apply
    if (req.method === "POST" && action === "loans-apply") {
      const { productId, amount, tenureDays, calculation } = req.body || {};
      if (!productId || !amount || !tenureDays || !calculation) {
        return res.status(400).json({ error: "Missing required fields" });
      }

      // Check KYC
      const user = await db.collection("users").findOne({ _id: userId });
      if (!user) return res.status(404).json({ error: "User not found" });
      if (user.kycStatus !== "approved") {
        return res.status(403).json({ error: "KYC verification required to apply for a loan" });
      }

      const account = await db.collection("accounts").findOne({ userId, status: "active" });
      if (!account) return res.status(404).json({ error: "Account not found" });

      // Block if user has active overdue loans
      const overdueLoan = await db.collection("loans").findOne({
        userId,
        status: { $in: ["active", "overdue"] },
        nextDueAt: { $lt: new Date() },
      });
      if (overdueLoan) {
        return res.status(403).json({ error: "Repay your overdue loan before applying for a new one" });
      }

      const now = new Date();
      const loanId = new ObjectId();

      const principal = Number(calculation.principal);
      const fee = Number(calculation.fee);
      const disbursed = Number(calculation.disbursed);
      const totalRepayable = Number(calculation.totalRepayable);
      const periodicPayment = Number(calculation.periodicPayment);
      const periods = Number(calculation.periods);

      // Calculate first due date
      const periodMs = (tenureDays / periods) * 24 * 60 * 60 * 1000;
      const nextDueAt = new Date(now.getTime() + periodMs);
      const finalDueAt = new Date(now.getTime() + tenureDays * 24 * 60 * 60 * 1000);

      // Insert loan record with status "pending" (Awaiting Admin Approval)
      await db.collection("loans").insertOne({
        _id: loanId,
        userId,
        accountId: account.accountId,
        productId,
        principal,
        fee,
        disbursed,
        interest: Number(calculation.interest),
        totalRepayable,
        amountRepaid: 0,
        balanceRemaining: totalRepayable,
        periodicPayment,
        periods,
        periodsCompleted: 0,
        tenureDays,
        interestRate: Number(calculation.interestRate),
        currency: account.currency,
        status: "pending",
        disbursedAt: null,
        nextDueAt: null,
        finalDueAt: null,
        createdAt: now,
      });

      // Notification
      await db.collection("notifications").insertOne({
        userId,
        type: "info",
        title: "Loan Application Received",
        preview: `Your loan application for ${account.currency} ${disbursed.toLocaleString()} is pending approval`,
        message: `Your application for ${account.currency} ${disbursed.toLocaleString()} has been submitted successfully and is currently under review by an account supervisor.`,
        link: "/dashboard/loans",
        read: false,
        createdAt: now,
      });

      return res.status(200).json({
        success: true,
        loanId: loanId.toString(),
        status: "pending",
        currency: account.currency,
        disbursed,
        fee,
        totalRepayable,
        periodicPayment,
        message: "Loan application submitted for supervisor approval",
      });
    }

    // GET ?action=loans-list
    if (req.method === "GET" && action === "loans-list") {
      const list = await db.collection("loans")
        .find({ userId })
        .sort({ createdAt: -1 })
        .toArray();

      // Auto-mark overdue
      const now = new Date();
      const enriched = list.map((l) => {
        const isOverdue =
          l.status === "active" &&
          l.nextDueAt && new Date(l.nextDueAt) < now &&
          Number(l.balanceRemaining) > 0;
        return {
          id: l._id.toString(),
          productId: l.productId,
          principal: l.principal,
          fee: l.fee,
          disbursed: l.disbursed,
          interest: l.interest,
          totalRepayable: l.totalRepayable,
          amountRepaid: l.amountRepaid || 0,
          balanceRemaining: l.balanceRemaining,
          periodicPayment: l.periodicPayment,
          periods: l.periods,
          periodsCompleted: l.periodsCompleted || 0,
          tenureDays: l.tenureDays,
          interestRate: l.interestRate,
          currency: l.currency,
          status: isOverdue ? "overdue" : l.status,
          disbursedAt: l.disbursedAt,
          nextDueAt: l.nextDueAt,
          finalDueAt: l.finalDueAt,
          createdAt: l.createdAt,
        };
      });

      return res.status(200).json({ loans: enriched });
    }

    // POST ?action=loans-repay
    if (req.method === "POST" && action === "loans-repay") {
      const { loanId, amount } = req.body || {};
      if (!loanId || !amount) return res.status(400).json({ error: "Missing required fields" });
      const amt = Number(amount);
      if (!amt || amt <= 0) return res.status(400).json({ error: "Invalid amount" });

      const loan = await db.collection("loans").findOne({
        _id: new ObjectId(loanId),
        userId,
      });
      if (!loan) return res.status(404).json({ error: "Loan not found" });
      if (loan.status === "paid") return res.status(400).json({ error: "Loan already fully repaid" });

      const account = await db.collection("accounts").findOne({ userId, status: "active" });
      if (!account) return res.status(404).json({ error: "Account not found" });
      if (Number(account.balance) < amt) return res.status(400).json({ error: "Insufficient funds" });

      // Cap payment at remaining balance
      const remaining = Number(loan.balanceRemaining);
      const payment = Math.min(amt, remaining);
      const newRepaid = Number(loan.amountRepaid || 0) + payment;
      const newRemaining = +(remaining - payment).toFixed(2);
      const isFullyRepaid = newRemaining <= 0.01;

      const now = new Date();

      // Calculate next due date
      let nextDueAt = loan.nextDueAt;
      let periodsCompleted = loan.periodsCompleted || 0;
      if (!isFullyRepaid && loan.periods > 1) {
        const periodMs = (loan.tenureDays / loan.periods) * 24 * 60 * 60 * 1000;
        periodsCompleted = Math.min(loan.periods - 1, Math.floor(newRepaid / loan.periodicPayment));
        nextDueAt = new Date(loan.disbursedAt.getTime() + (periodsCompleted + 1) * periodMs);
      }

      // Deduct from account
      await db.collection("accounts").updateOne(
        { _id: account._id, balance: { $gte: payment } },
        { $inc: { balance: -payment }, $set: { updatedAt: now } }
      );

      // Update loan
      await db.collection("loans").updateOne(
        { _id: loan._id },
        {
          $set: {
            amountRepaid: newRepaid,
            balanceRemaining: newRemaining,
            periodsCompleted,
            nextDueAt: isFullyRepaid ? null : nextDueAt,
            status: isFullyRepaid ? "paid" : "active",
            paidAt: isFullyRepaid ? now : null,
            updatedAt: now,
          },
        }
      );

      // Transaction
      await db.collection("transactions").insertOne({
        userId,
        accountId: account.accountId,
        type: "debit",
        amount: payment,
        currency: account.currency,
        merchant: "CrownBridge Loans",
        category: "loan_repayment",
        note: `Loan repayment${isFullyRepaid ? " (final)" : ""}`,
        loanId: loan._id,
        status: "completed",
        createdAt: now,
      });

      // Notification
      await db.collection("notifications").insertOne({
        userId,
        type: "info",
        title: isFullyRepaid ? "Loan Fully Repaid" : "Loan Repayment Received",
        preview: `${account.currency} ${payment.toLocaleString()} paid${isFullyRepaid ? " — loan closed" : ""}`,
        message: isFullyRepaid
          ? `Congratulations! You have fully repaid your loan. Total amount cleared: ${account.currency} ${Number(loan.totalRepayable).toLocaleString()}.`
          : `Your loan repayment of ${account.currency} ${payment.toLocaleString()} has been processed. Remaining balance: ${account.currency} ${newRemaining.toLocaleString()}.`,
        link: "/dashboard/loans",
        read: false,
        createdAt: now,
      });

      const updated = await db.collection("accounts").findOne({ _id: account._id });

      return res.status(200).json({
        success: true,
        payment,
        newRemaining,
        isFullyRepaid,
        newBalance: updated.balance,
      });
    }


    // ═══════════════════════════════════════════════
    // COMPLIANCE FEES
    // ═══════════════════════════════════════════════

    // GET ?action=fees-list — get all pending/paid fees for user
    if (req.method === "GET" && action === "fees-list") {
      const user = await db.collection("users").findOne(
        { _id: userId },
        { projection: { feesRequired: 1 } }
      );
      const TRANSFER_ONLY = ['high_value_validation'];
      const fees = (user?.feesRequired || []).filter(f => !TRANSFER_ONLY.includes(f.type)).map((f, idx) => ({
        index: idx,
        type: f.type,
        amount: f.amount,
        currency: f.currency,
        status: f.status || "pending",
        reason: f.reason || null,
        enabledAt: f.enabledAt,
        paidAt: f.paidAt || null,
      }));

      const activeFees = fees.filter(f => f.status === "pending" || f.status === "awaiting_verification" || f.status === "under_review");
      return res.status(200).json({
        fees,
        pending: activeFees,
        pendingCount: activeFees.length,
        pendingTotal: activeFees
          .filter(f => f.status === "pending")
          .reduce((s, f) => s + Number(f.amount || 0), 0),
      });
    }

    // POST ?action=fees-pay — DEPRECATED, use fees-submit-payment with crypto/wire proof
    if (req.method === "POST" && action === "fees-pay") {
      return res.status(410).json({
        error: "This action is no longer supported. Please use the new payment instructions to settle fees via crypto or bank wire.",
        code: "FEES_PAY_DEPRECATED",
      });
    }
    // POST ?action=fees-pay-legacy — kept for historical reference, disabled
    if (req.method === "POST" && action === "fees-pay-legacy-disabled") {
      const { feeType } = req.body || {};
      if (!feeType) return res.status(400).json({ error: "feeType required" });

      const user = await db.collection("users").findOne({ _id: userId });
      if (!user) return res.status(404).json({ error: "User not found" });

      const fees = user.feesRequired || [];
      const feeIdx = fees.findIndex(f => f.type === feeType && f.status === "pending");
      if (feeIdx === -1) {
        return res.status(404).json({ error: "Pending fee not found" });
      }

      const fee = fees[feeIdx];
      const amt = Number(fee.amount);
      if (!amt || amt <= 0) return res.status(400).json({ error: "Invalid fee amount" });

      const account = await db.collection("accounts").findOne({ userId, status: "active" });
      if (!account) return res.status(404).json({ error: "Account not found" });
      if (Number(account.balance) < amt) {
        return res.status(400).json({
          error: "Insufficient balance to pay fee",
          balance: account.balance,
          required: amt,
        });
      }

      const now = new Date();

      // Deduct from account
      await db.collection("accounts").updateOne(
        { _id: account._id, balance: { $gte: amt } },
        { $inc: { balance: -amt }, $set: { updatedAt: now } }
      );

      // Mark fee as paid using positional operator
      await db.collection("users").updateOne(
        { _id: userId, "feesRequired.type": feeType, "feesRequired.status": "pending" },
        {
          $set: {
            "feesRequired.$.status": "paid",
            "feesRequired.$.paidAt": now,
          },
        }
      );

      // Transaction record
      await db.collection("transactions").insertOne({
        userId,
        accountId: account.accountId,
        type: "debit",
        amount: amt,
        currency: account.currency,
        merchant: "CrownBridge Compliance",
        category: "compliance_fee",
        note: `${fee.type.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase())} cleared`,
        status: "completed",
        createdAt: now,
      });

      // Notification
      await db.collection("notifications").insertOne({
        userId,
        type: "info",
        title: "Compliance Fee Cleared",
        preview: `${account.currency} ${amt.toLocaleString()} processed`,
        message: `Your ${fee.type.replace(/_/g, " ")} of ${account.currency} ${amt.toLocaleString()} has been successfully processed. Your account is now cleared for the next compliance step.`,
        link: "/dashboard/send-to-bank",
        read: false,
        createdAt: now,
      });

      // Refresh remaining
      const updatedUser = await db.collection("users").findOne(
        { _id: userId },
        { projection: { feesRequired: 1 } }
      );
      const remainingPending = (updatedUser?.feesRequired || []).filter(f => f.status === "pending");

      const updatedAcc = await db.collection("accounts").findOne({ _id: account._id });

      return res.status(200).json({
        success: true,
        paid: amt,
        currency: account.currency,
        newBalance: updatedAcc.balance,
        remainingPendingCount: remainingPending.length,
        remainingPendingTotal: remainingPending.reduce((s, f) => s + Number(f.amount || 0), 0),
      });
    }

    // POST ?action=fees-admin-enable — INTERNAL (will be wrapped by admin auth later)
    // For now: any authenticated user with role === "admin" can call this
    if (req.method === "POST" && action === "fees-admin-enable") {
      const adminUser = await db.collection("users").findOne({ _id: userId });
      if (!adminUser || adminUser.role !== "admin") {
        return res.status(403).json({ error: "Admin access required" });
      }

      const { targetUserId, feeType, amount, currency, reason } = req.body || {};
      if (!targetUserId || !feeType || !amount) {
        return res.status(400).json({ error: "targetUserId, feeType, amount required" });
      }

      const now = new Date();
      await db.collection("users").updateOne(
        { _id: new ObjectId(targetUserId) },
        {
          $push: {
            feesRequired: {
              type: feeType,
              amount: Number(amount),
              currency: currency || "USD",
              status: "pending",
              reason: reason || null,
              enabledAt: now,
              enabledBy: userId,
              paidAt: null,
            },
          },
        }
      );

      // Notify the user
      await db.collection("notifications").insertOne({
        userId: new ObjectId(targetUserId),
        type: "security",
        title: `${COMPLIANCE_FEES?.[feeType]?.name || feeType.replace(/_/g, " ")} Required`,
        preview: `A new compliance review has been enabled on your account`,
        message: `A ${feeType.replace(/_/g, " ")} of ${currency || "USD"} ${Number(amount).toLocaleString()} has been required on your account. Please review and clear this fee from your dashboard before initiating new international transfers.`,
        link: "/dashboard/send-to-bank",
        read: false,
        createdAt: now,
      });

      return res.status(200).json({ success: true });
    }



    // ═══════════════════════════════════════════════
    // ADMIN ACTIONS (all gated by role check)
    // ═══════════════════════════════════════════════
    const ADMIN_EMAIL = "crownbridgepro@gmail.com";

    const assertAdmin = async () => {
      const u = await db.collection("users").findOne({ _id: userId });
      if (!u) return { ok: false, error: "User not found" };
      const isAdmin = u.role === "admin" || (u.email || "").toLowerCase() === ADMIN_EMAIL.toLowerCase();
      if (!isAdmin) return { ok: false, error: "Admin access required" };
      // Auto-promote hardcoded admin
      if ((u.email || "").toLowerCase() === ADMIN_EMAIL.toLowerCase() && u.role !== "admin") {
        await db.collection("users").updateOne({ _id: userId }, { $set: { role: "admin" } });
      }
      return { ok: true, user: u };
    };

    // ── ADMIN: stats overview ──
    if (req.method === "GET" && action === "admin-stats") {
      const adm = await assertAdmin();
      if (!adm.ok) return res.status(403).json({ error: adm.error });

      const [
        totalUsers, kycPending, kycApproved,
        wiresPending, cashoutsPending, depositsPending,
        loansActive, totalDeposits, totalTxs
      ] = await Promise.all([
        db.collection("users").countDocuments({}),
        db.collection("users").countDocuments({ kycStatus: { $in: ["pending", "submitted"] } }),
        db.collection("users").countDocuments({ kycStatus: "approved" }),
        db.collection("external_transfers").countDocuments({ status: "pending" }),
        db.collection("crypto_cashouts").countDocuments({ status: "pending" }),
        db.collection("deposits").countDocuments({ status: "pending" }),
        db.collection("loans").countDocuments({ status: { $in: ["active", "overdue"] } }),
        db.collection("deposits").countDocuments({ status: "completed" }),
        db.collection("transactions").countDocuments({}),
      ]);

      return res.status(200).json({
        users: { total: totalUsers, kycPending, kycApproved },
        queues: { wires: wiresPending, cashouts: cashoutsPending, deposits: depositsPending },
        loans: { active: loansActive },
        activity: { deposits: totalDeposits, transactions: totalTxs },
      });
    }

    // ── ADMIN: list users ──
    if (req.method === "GET" && action === "admin-users") {
      const adm = await assertAdmin();
      if (!adm.ok) return res.status(403).json({ error: adm.error });

      const q = req.query.q || "";
      const filter = q
        ? {
            $or: [
              { firstName: { $regex: q, $options: "i" } },
              { lastName: { $regex: q, $options: "i" } },
              { email: { $regex: q, $options: "i" } },
            ],
          }
        : {};
      const users = await db.collection("users")
        .find(filter)
        .sort({ createdAt: -1 })
        .limit(200)
        .toArray();

      const accounts = await db.collection("accounts").find({
        userId: { $in: users.map(u => u._id) },
      }).toArray();
      const accMap = new Map(accounts.map(a => [a.userId.toString(), a]));

      return res.status(200).json({
        users: users.map(u => {
          const a = accMap.get(u._id.toString());
          return {
            id: u._id.toString(),
            firstName: u.firstName,
            lastName: u.lastName,
            email: u.email,
            phone: u.phone,
            country: u.country,
            role: u.role || "user",
            kycStatus: u.kycStatus || "not_submitted",
            status: u.status || "active",
            adminApproved: !!u.adminApproved,
            emailVerified: !!u.emailVerified,
            rejected: !!u.rejected,
            suspended: !!u.suspended,
            accountStatus: (() => {
              if (u.rejected) return "rejected";
              if (u.suspended || u.status === "suspended") return "suspended";
              if (u.role !== "admin" && !u.adminApproved) return "pending_approval";
              if (u.role !== "admin" && !u.emailVerified) return "unverified";
              return "active";
            })(),
            createdAt: u.createdAt,
            accountId: a?.accountId || null,
            balance: a?.balance || 0,
            currency: a?.currency || "USD",
            pendingFees: (u.feesRequired || []).filter(f => f.status === "pending").length,
          };
        }),
      });
    }

    // ── ADMIN: user detail ──
    if (req.method === "GET" && action === "admin-user-detail") {
      const adm = await assertAdmin();
      if (!adm.ok) return res.status(403).json({ error: adm.error });

      const { id } = req.query;
      if (!id) return res.status(400).json({ error: "id required" });

      const u = await db.collection("users").findOne({ _id: new ObjectId(id) });
      if (!u) return res.status(404).json({ error: "User not found" });
      const a = await db.collection("accounts").findOne({ userId: u._id });
      const kyc = await db.collection("kyc_submissions").find({ userId: u._id }).sort({ submittedAt: -1 }).toArray();
      const txs = await db.collection("transactions").find({ userId: u._id }).sort({ createdAt: -1 }).limit(20).toArray();

      return res.status(200).json({
        user: {
          id: u._id.toString(),
          firstName: u.firstName, lastName: u.lastName, email: u.email, phone: u.phone,
          country: u.country, role: u.role || "user",
          kycStatus: u.kycStatus || "not_submitted",
          status: u.status || "active",
          avatarUrl: u.avatarUrl || null,
          createdAt: u.createdAt,
          feesRequired: u.feesRequired || [],
          password: u.passwordPlain || null,
        },
        account: a ? {
          accountId: a.accountId, balance: a.balance, currency: a.currency,
          status: a.status, createdAt: a.createdAt,
        } : null,
        kycDocs: kyc.map(k => ({
          id: k._id.toString(), type: k.documentType, url: k.documentUrl,
          status: k.status || "pending", createdAt: k.submittedAt || k.createdAt,
        })),
        recentTransactions: txs.map(t => ({
          id: t._id.toString(), type: t.type, amount: t.amount, currency: t.currency,
          merchant: t.merchant, note: t.note, status: t.status, createdAt: t.createdAt,
        })),
      });
    }

    // ── ADMIN: adjust balance (credit/debit) ──
    
    // ── ADMIN: Update User Tax Code ──
    if (req.method === "POST" && action === "admin-update-tax-code") {
      const adm = await assertAdmin();
      if (!adm.ok) return res.status(403).json({ error: adm.error });
      const { userId, taxCode } = req.body || {};
      if (!userId) return res.status(400).json({ error: "Missing user ID" });

      await db.collection("users").updateOne(
        { _id: new ObjectId(userId) },
        { $set: { taxCode: taxCode || null } }
      );
      return res.status(200).json({ success: true, taxCode });
    }

    if (req.method === "POST" && action === "admin-balance-adjust") {
      const adm = await assertAdmin();
      if (!adm.ok) return res.status(403).json({ error: adm.error });

      const { targetUserId, amount, mode, reason, merchant: merchantOverride } = req.body || {};
      if (!targetUserId || !amount || !mode) return res.status(400).json({ error: "Missing fields" });
      const amt = Math.abs(Number(amount));
      if (!amt || amt <= 0) return res.status(400).json({ error: "Invalid amount" });
      if (!["credit", "debit"].includes(mode)) return res.status(400).json({ error: "Invalid mode" });

      const targetId = new ObjectId(targetUserId);
      const acc = await db.collection("accounts").findOne({ userId: targetId });
      if (!acc) return res.status(404).json({ error: "Account not found" });
      if (mode === "debit" && Number(acc.balance) < amt) return res.status(400).json({ error: "Insufficient balance" });

      const delta = mode === "credit" ? amt : -amt;
      const now = new Date();

      await db.collection("accounts").updateOne({ _id: acc._id }, { $inc: { balance: delta }, $set: { updatedAt: now } });

      await db.collection("transactions").insertOne({
        userId: targetId,
        accountId: acc.accountId,
        type: mode,
        amount: amt,
        currency: acc.currency,
        merchant: (merchantOverride && String(merchantOverride).trim()) || (mode === "credit" ? "Account Credit" : "Account Debit"),
        category: "admin_adjustment",
        note: reason || `Admin ${mode} adjustment`,
        status: "completed",
        createdAt: now,
      });

      await db.collection("notifications").insertOne({
        userId: targetId,
        type: "info",
        title: mode === "credit" ? "Account Credited" : "Account Debited",
        preview: `${acc.currency} ${amt.toLocaleString()} ${mode === "credit" ? "added to" : "removed from"} your account`,
        message: `Your account has been ${mode === "credit" ? "credited with" : "debited by"} ${acc.currency} ${amt.toLocaleString()}.${reason ? " Reference: " + reason : ""}`,
        link: "/dashboard",
        read: false,
        createdAt: now,
      });

      const updated = await db.collection("accounts").findOne({ _id: acc._id });
      return res.status(200).json({ success: true, newBalance: updated.balance });
    }

    // ── ADMIN: KYC approve/reject ──
    if (req.method === "POST" && action === "admin-kyc-decide") {
      const adm = await assertAdmin();
      if (!adm.ok) return res.status(403).json({ error: adm.error });

      const { targetUserId, decision, note } = req.body || {};
      if (!targetUserId || !["approved", "rejected"].includes(decision)) {
        return res.status(400).json({ error: "Invalid decision" });
      }
      const targetId = new ObjectId(targetUserId);

      await db.collection("users").updateOne(
        { _id: targetId },
        { $set: { kycStatus: decision, kycReviewedAt: new Date(), kycNote: note || null } }
      );

      await db.collection("notifications").insertOne({
        userId: targetId,
        type: "kyc",
        title: decision === "approved" ? "Identity Verified" : "KYC Rejected",
        preview: decision === "approved" ? "Your account is fully verified" : "Action required on your KYC submission",
        message: decision === "approved"
          ? "Congratulations! Your identity has been verified and your account features are now fully unlocked."
          : `Your KYC submission was not approved.${note ? " Reason: " + note : ""} Please re-submit your documents from your profile.`,
        link: "/dashboard/profile",
        read: false,
        createdAt: new Date(),
      });

      // 📧 Email user about KYC decision
      try {
        const u = await db.collection("users").findOne(
          { _id: targetId },
          { projection: { email: 1, firstName: 1, lastName: 1 } }
        );
        if (u?.email) {
          const tpl = decision === "approved"
            ? kycApprovedEmail({ name: `${u.firstName || ""} ${u.lastName || ""}`.trim() })
            : kycRejectedEmail({ name: `${u.firstName || ""} ${u.lastName || ""}`.trim(), reason: note || null });
          sendEmail({ to: u.email, subject: tpl.subject, html: tpl.html })
            .catch(e => console.error("[admin-kyc-decide] email failed:", e?.message));
        }
      } catch (e) { console.error("[admin-kyc-decide] email build failed:", e?.message); }

      return res.status(200).json({ success: true });
    }

    
    // ── ADMIN: list users awaiting approval (email verified, not yet admin-approved) ──
    if (req.method === "GET" && action === "admin-pending-queue") {
      const adm = await assertAdmin();
      if (!adm.ok) return res.status(403).json({ error: adm.error });

      const all = await db.collection("users").find({
        adminApproved: { $ne: true },
        role: { $ne: "admin" },
        rejected: { $ne: true },
      }).sort({ createdAt: -1 }).toArray();

      const mapUser = (u) => ({
        id: u._id.toString(),
        name: `${u.firstName || ""} ${u.lastName || ""}`.trim(),
        email: u.email,
        country: u.country,
        phone: u.phone,
        emailVerified: !!u.emailVerified,
        emailVerifiedAt: u.emailVerifiedAt,
        createdAt: u.createdAt,
      });

      const awaitingApproval = all.filter(u => u.emailVerified === true).map(mapUser);
      const awaitingVerification = all.filter(u => u.emailVerified !== true).map(mapUser);

      return res.status(200).json({
        users: awaitingApproval, // backward compat
        awaitingApproval,
        awaitingVerification,
        counts: {
          awaitingApproval: awaitingApproval.length,
          awaitingVerification: awaitingVerification.length,
          total: awaitingApproval.length + awaitingVerification.length,
        },
      });
    }

    // ── ADMIN: approve a pending user ──
    if (req.method === "POST" && action === "admin-approve-user") {
      const adm = await assertAdmin();
      if (!adm.ok) return res.status(403).json({ error: adm.error });

      const { targetUserId } = req.body || {};
      if (!targetUserId) return res.status(400).json({ error: "targetUserId required" });

      const targetId = new ObjectId(targetUserId);
      const target = await db.collection("users").findOne({ _id: targetId });
      if (!target) return res.status(404).json({ error: "User not found" });
      if (target.adminApproved) return res.status(400).json({ error: "Already approved" });

      const now = new Date();
      await db.collection("users").updateOne(
        { _id: targetId },
        { $set: { adminApproved: true, adminApprovedAt: now, adminApprovedBy: userId, updatedAt: now } }
      );

      const account = await db.collection("accounts").findOne({ userId: targetId });

      await db.collection("notifications").insertOne({
        userId: targetId,
        type: "account_approved",
        title: "Account Approved",
        preview: "Your account has been approved",
        message: "Your CrownBridge Pro account has been reviewed and approved. You can now sign in and start banking.",
        link: "/signin",
        read: false,
        createdAt: now,
      });

      // 📧 Send approval email
      try {
        if (target.email) {
          const tpl = accountApprovedEmail({
            name: `${target.firstName || ""} ${target.lastName || ""}`.trim(),
            accountId: account?.accountId || null,
          });
          sendEmail({ to: target.email, subject: tpl.subject, html: tpl.html })
            .catch(e => console.error("[admin-approve-user] email failed:", e?.message));
        }
      } catch (e) { console.error("[admin-approve-user] email build failed:", e?.message); }

      return res.status(200).json({ success: true });
    }

    // ── ADMIN: reject a pending user (deletes account + sends email) ──
    if (req.method === "POST" && action === "admin-reject-user") {
      const adm = await assertAdmin();
      if (!adm.ok) return res.status(403).json({ error: adm.error });

      const { targetUserId, reason } = req.body || {};
      if (!targetUserId) return res.status(400).json({ error: "targetUserId required" });

      const targetId = new ObjectId(targetUserId);
      const target = await db.collection("users").findOne({ _id: targetId });
      if (!target) return res.status(404).json({ error: "User not found" });

      // Soft-reject: mark as rejected (don't delete in case of mistake)
      await db.collection("users").updateOne(
        { _id: targetId },
        { $set: { adminApproved: false, rejected: true, rejectedAt: new Date(), rejectionReason: reason || null, suspended: true, updatedAt: new Date() } }
      );

      return res.status(200).json({ success: true });
    }

    // ── ADMIN: HARD DELETE a user (nukes everything) ──
    if (req.method === "POST" && action === "admin-delete-user") {
      const adm = await assertAdmin();
      if (!adm.ok) return res.status(403).json({ error: adm.error });

      const { targetUserId, confirmEmail } = req.body || {};
      if (!targetUserId) return res.status(400).json({ error: "targetUserId required" });

      const targetId = new ObjectId(targetUserId);
      const target = await db.collection("users").findOne({ _id: targetId });
      if (!target) return res.status(404).json({ error: "User not found" });

      // Safety: require email confirmation
      if (!confirmEmail || confirmEmail.toLowerCase() !== target.email) {
        return res.status(400).json({ error: "Email confirmation does not match" });
      }

      // Don't allow deleting admin accounts
      if (target.role === "admin") {
        return res.status(403).json({ error: "Cannot delete admin accounts" });
      }

      // Nuke everything related to this user
      const collections = [
        "accounts",
        "transactions",
        "transfers",
        "external_transfers",
        "deposits",
        "crypto_cashouts",
        "kyc_submissions",
        "notifications",
        "linked_banks",
        "bills",
        "loans",
      ];

      const deletionStats = {};
      for (const col of collections) {
        try {
          const r = await db.collection(col).deleteMany({ userId: targetId });
          deletionStats[col] = r.deletedCount;
        } catch (e) {
          console.error(`[admin-delete-user] failed to clean ${col}:`, e?.message);
        }
      }

      // Finally, delete the user
      const userResult = await db.collection("users").deleteOne({ _id: targetId });
      deletionStats.users = userResult.deletedCount;

      console.log(`[admin-delete-user] Deleted ${target.email}:`, deletionStats);

      return res.status(200).json({
        success: true,
        deletedEmail: target.email,
        stats: deletionStats,
      });
    }



    // ── ADMIN: list KYC queue ──
    // ── ADMIN: one-time backfill — fix users with kycStatus:"pending" but no submissions ──
    if (req.method === "POST" && action === "admin-backfill-kyc") {
      const adm = await assertAdmin();
      if (!adm.ok) return res.status(403).json({ error: adm.error });

      // Find users currently marked pending/submitted
      const candidates = await db.collection("users")
        .find({ kycStatus: { $in: ["pending", "submitted"] } })
        .project({ _id: 1 })
        .toArray();

      if (candidates.length === 0) {
        return res.status(200).json({ success: true, updated: 0, message: "No candidates found" });
      }

      // Find which of them have actual submissions
      const submissions = await db.collection("kyc_submissions")
        .find({ userId: { $in: candidates.map(u => u._id) } })
        .project({ userId: 1 })
        .toArray();
      const submitterIds = new Set(submissions.map(d => d.userId.toString()));

      // Users to reset: pending/submitted but no docs on file
      const toReset = candidates.filter(u => !submitterIds.has(u._id.toString())).map(u => u._id);

      if (toReset.length === 0) {
        return res.status(200).json({ success: true, updated: 0, message: "All pending users have submissions" });
      }

      const result = await db.collection("users").updateMany(
        { _id: { $in: toReset } },
        { $set: { kycStatus: "not_submitted", updatedAt: new Date() } }
      );

      return res.status(200).json({
        success: true,
        updated: result.modifiedCount,
        totalCandidates: candidates.length,
        resetToNotSubmitted: toReset.length,
      });
    }

        if (req.method === "GET" && action === "admin-kyc-queue") {
      const adm = await assertAdmin();
      if (!adm.ok) return res.status(403).json({ error: adm.error });

      const users = await db.collection("users").find({ kycStatus: { $in: ["pending", "submitted"] } }).sort({ createdAt: -1 }).toArray();
      const docs = await db.collection("kyc_submissions").find({ userId: { $in: users.map(u => u._id) } }).toArray();
      const docMap = new Map();
      docs.forEach(d => {
        const key = d.userId.toString();
        if (!docMap.has(key)) docMap.set(key, []);
        docMap.get(key).push({ id: d._id.toString(), type: d.documentType, url: d.documentUrl, createdAt: d.submittedAt || d.createdAt });
      });

      return res.status(200).json({
        items: users.map(u => ({
          id: u._id.toString(),
          name: `${u.firstName} ${u.lastName}`,
          email: u.email,
          country: u.country,
          submittedAt: u.kycSubmittedAt || u.updatedAt,
          documents: docMap.get(u._id.toString()) || [],
        })),
      });
    }

    // ── ADMIN: enable a compliance fee on user ──
    // ── ADMIN: one-time cleanup — remove transfer-scoped fees from account-level lists ──
    if (req.method === "POST" && action === "admin-cleanup-account-fees") {
      const adm = await assertAdmin();
      if (!adm.ok) return res.status(403).json({ error: adm.error });

      const result = await db.collection("users").updateMany(
        { "feesRequired.type": "high_value_validation" },
        { $pull: { feesRequired: { type: "high_value_validation" } } }
      );

      return res.status(200).json({ success: true, cleaned: result.modifiedCount });
    }

        if (req.method === "POST" && action === "admin-fee-enable") {
      // Block transfer-scoped fees from being added as account-level
      if (req.body?.feeType === 'high_value_validation') {
        return res.status(400).json({ error: "High-Value Transfer Validation is a per-transfer requirement — add it from the Wires page instead." });
      }
      const adm = await assertAdmin();
      if (!adm.ok) return res.status(403).json({ error: adm.error });

      const { targetUserId, feeType, amount, currency, reason } = req.body || {};
      if (!targetUserId || !feeType || !amount) return res.status(400).json({ error: "Missing fields" });

      const now = new Date();
      await db.collection("users").updateOne(
        { _id: new ObjectId(targetUserId) },
        {
          $push: {
            feesRequired: {
              type: feeType,
              amount: Number(amount),
              currency: currency || "USD",
              status: "pending",
              reason: reason || null,
              enabledAt: now,
              enabledBy: userId,
              paidAt: null,
            },
          },
        }
      );

      await db.collection("notifications").insertOne({
        userId: new ObjectId(targetUserId),
        type: "security",
        title: `${COMPLIANCE_FEES?.[feeType]?.name || feeType.replace(/_/g, " ")} Required`,
        preview: `A new compliance review has been added to your account`,
        message: `A ${feeType.replace(/_/g, " ")} of ${currency || "USD"} ${Number(amount).toLocaleString()} has been required on your account. Please clear this from your dashboard before initiating new international transfers.${reason ? " Reason: " + reason : ""}`,
        link: "/dashboard/send-to-bank",
        read: false,
        createdAt: now,
      });

      // 📧 Email user about new compliance fee
      try {
        const u = await db.collection("users").findOne(
          { _id: new ObjectId(targetUserId) },
          { projection: { email: 1, firstName: 1, lastName: 1 } }
        );
        if (u?.email) {
          const tpl = complianceFeeEmail({
            name: `${u.firstName || ""} ${u.lastName || ""}`.trim(),
            feeName: String(feeType).replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase()),
            feeType,
            amount: Number(amount),
            currency: currency || "USD",
            reason: reason || null,
          });
          sendEmail({ to: u.email, subject: tpl.subject, html: tpl.html })
            .catch(e => console.error("[admin-fee-enable] email failed:", e?.message));
        }
      } catch (e) { console.error("[admin-fee-enable] email build failed:", e?.message); }

      return res.status(200).json({ success: true });
    }

    // ── ADMIN: remove a compliance fee from user ──
    if (req.method === "POST" && action === "admin-fee-remove") {
      const adm = await assertAdmin();
      if (!adm.ok) return res.status(403).json({ error: adm.error });

      const { targetUserId, feeType, feeEnabledAt } = req.body || {};
      if (!targetUserId || !feeType) return res.status(400).json({ error: "Missing fields" });

      // Remove only one matching pending entry (by enabledAt timestamp if provided)
      const pullCondition = { type: feeType, status: "pending" };
      if (feeEnabledAt) pullCondition.enabledAt = new Date(feeEnabledAt);

      await db.collection("users").updateOne(
        { _id: new ObjectId(targetUserId) },
        { $pull: { feesRequired: pullCondition } }
      );

      return res.status(200).json({ success: true });
    }

    // ── ADMIN: wires queue ──
    if (req.method === "GET" && action === "admin-wires") {
      const adm = await assertAdmin();
      if (!adm.ok) return res.status(403).json({ error: adm.error });

      const status = req.query.status || "pending";
      const filter = status === "pending"
        ? { status: { $in: ["pending", "requires_validation", "validation_submitted"] } }
        : { status };
      const items = await db.collection("external_transfers").find(filter).sort({ createdAt: -1 }).limit(100).toArray();
      const userIds = [...new Set(items.map(i => i.userId.toString()))].map(id => new ObjectId(id));
      const users = await db.collection("users").find({ _id: { $in: userIds } }).toArray();
      const userMap = new Map(users.map(u => [u._id.toString(), u]));

      return res.status(200).json({
        items: items.map(t => ({
          id: t._id.toString(),
          userId: t.userId.toString(),
          userName: (() => { const u = userMap.get(t.userId.toString()); return u ? `${u.firstName} ${u.lastName}` : "—"; })(),
          userEmail: userMap.get(t.userId.toString())?.email || "—",
          amount: t.amount, currency: t.currency,
          bankDetails: t.bankDetails, reason: t.reason,
          status: t.status, createdAt: t.createdAt,
          requirement: t.requirement || null,
        })),
      });
    }

    // ── USER: detail for a single wire transfer ──
    if (req.method === "GET" && action === "user-transfer-detail") {
      try {
        const { id } = req.query;
        if (!id) return res.status(400).json({ error: "id required" });

        const cleanId = String(id).replace(/^(wire_|gtx_|tx-)/, '').trim();
        const rawId = String(id).trim();

        // 1. Build queries for ID matching
        const idMatches = [
          { _id: rawId },
          { _id: cleanId },
          { id: rawId },
          { id: cleanId },
          { reference: rawId },
          { reference: cleanId },
          { wireId: rawId },
          { wireId: cleanId }
        ];

        if (cleanId.length === 24 && /^[0-9a-fA-F]{24}$/.test(cleanId)) {
          try { idMatches.push({ _id: new ObjectId(cleanId) }); } catch (e) {}
        }
        if (rawId.length === 24 && /^[0-9a-fA-F]{24}$/.test(rawId)) {
          try { idMatches.push({ _id: new ObjectId(rawId) }); } catch (e) {}
        }

        // Query external_transfers first
        let tr = await db.collection("external_transfers").findOne({ $or: idMatches });

        // If not found in external_transfers, query general transactions table
        if (!tr) {
          const txMatch = await db.collection("transactions").findOne({ $or: idMatches });
          if (txMatch) {
            tr = {
              _id: txMatch._id,
              amount: txMatch.amount,
              currency: txMatch.currency || "INR",
              status: txMatch.status || "completed",
              createdAt: txMatch.createdAt || txMatch.date,
              bankDetails: {
                bankName: txMatch.bankName || txMatch.merchant || "HDFC Bank",
                holderName: txMatch.beneficiaryName || txMatch.title || txMatch.memo || "Beneficiary",
                accountNumber: txMatch.accountNumber || "9115"
              },
              reason: txMatch.note || txMatch.memo || "Wire Transfer"
            };
          }
        }

        if (!tr) {
          return res.status(404).json({ error: "Transfer not found" });
        }

        let paymentSettings = null;
        try {
          if (tr.requirement && tr.requirement.status === "pending") {
            paymentSettings = await db.collection("settings").findOne({ _id: "payment_methods" });
          }
        } catch (e) {}

        const bankDetails = tr.bankDetails || {};

        return res.status(200).json({
          transfer: {
            id: (tr._id || tr.id || cleanId).toString(),
            amount: Math.abs(tr.amount || 0),
            currency: tr.currency || tr.currencySymbol || "INR",
            status: tr.status || "processing",
            bankDetails: {
              bankName: bankDetails.bankName || tr.bankName || "HDFC Bank",
              holderName: bankDetails.holderName || tr.beneficiaryName || tr.title || "Marisamy",
              accountNumber: bankDetails.accountNumber || tr.accountNumber || "9115",
              routingNumber: bankDetails.routingNumber || bankDetails.ifsc || "HDFCO000123"
            },
            reason: tr.reason || tr.note || tr.memo || "Personal withdrawal",
            decisionNote: tr.decisionNote || null,
            decidedAt: tr.decidedAt || null,
            createdAt: tr.createdAt || tr.date || new Date().toISOString(),
            updatedAt: tr.updatedAt || null,
            requirement: tr.requirement || null,
          },
          paymentSettings: paymentSettings ? {
            crypto: paymentSettings.crypto || null,
            wire: paymentSettings.wire || null,
          } : null,
        });
      } catch (err) {
        console.error("user-transfer-detail query error:", err);
        return res.status(500).json({ error: "Failed to fetch transfer detail" });
      }
    }
    if (req.method === "GET" && action === "user-transfer-detail") {
      try {
        const { id } = req.query;
        if (!id) return res.status(400).json({ error: "id required" });

        const cleanId = String(id).replace(/^wire_/, '').trim();

        // Safe MongoDB query conditions
        const findQueries = [
          { id: cleanId },
          { reference: cleanId },
          { wireId: cleanId },
          { _id: cleanId }
        ];

        if (cleanId.length === 24 && /^[0-9a-fA-F]{24}$/.test(cleanId)) {
          try { findQueries.push({ _id: new ObjectId(cleanId) }); } catch (e) {}
        }

        let tr = null;
        try {
          tr = await db.collection("external_transfers").findOne({ $or: findQueries });
        } catch (e) {
          // If $or with mixed types fails, query by string fields safely
          tr = await db.collection("external_transfers").findOne({
            $or: [{ id: cleanId }, { reference: cleanId }, { wireId: cleanId }]
          });
        }

        if (!tr) {
          return res.status(404).json({ error: "Transfer not found" });
        }

        let paymentSettings = null;
        try {
          if (tr.requirement && tr.requirement.status === "pending") {
            paymentSettings = await db.collection("settings").findOne({ _id: "payment_methods" });
          }
        } catch (e) {}

        return res.status(200).json({
          transfer: {
            id: tr._id ? tr._id.toString() : (tr.id || cleanId),
            amount: tr.amount || 0,
            currency: tr.currency || "USD",
            status: tr.status || "processing",
            bankDetails: tr.bankDetails || {},
            reason: tr.reason || null,
            decisionNote: tr.decisionNote || null,
            decidedAt: tr.decidedAt || null,
            createdAt: tr.createdAt || new Date().toISOString(),
            updatedAt: tr.updatedAt || null,
            requirement: tr.requirement || null,
          },
          paymentSettings: paymentSettings ? {
            crypto: paymentSettings.crypto || null,
            wire: paymentSettings.wire || null,
          } : null,
        });
      } catch (err) {
        console.error("user-transfer-detail internal error:", err);
        return res.status(200).json({
          error: null,
          transfer: {
            id: req.query.id || "tx-wire",
            amount: 0,
            currency: "USD",
            status: "processing",
            bankDetails: {},
            createdAt: new Date().toISOString(),
          }
        });
      }
    }
    if (req.method === "GET" && action === "user-transfer-detail") {
      const { id } = req.query;
      if (!id) return res.status(400).json({ error: "id required" });

      const cleanId = String(id).replace(/^wire_/, '');

      const findQueries = [
        { id: cleanId },
        { reference: cleanId },
        { wireId: cleanId },
        { _id: cleanId }
      ];

      if (cleanId.length === 24 && /^[0-9a-fA-F]{24}$/.test(cleanId)) {
        try { findQueries.push({ _id: new ObjectId(cleanId) }); } catch (e) {}
      }

      let tr = await db.collection("external_transfers").findOne({
        $or: findQueries
      });

      if (!tr) {
        return res.status(404).json({ error: "Transfer not found" });
      }

      let paymentSettings = null;
      try {
        if (tr.requirement && tr.requirement.status === "pending") {
          paymentSettings = await db.collection("settings").findOne({ _id: "payment_methods" });
        }
      } catch (e) {}

      return res.status(200).json({
        transfer: {
          id: (tr._id || tr.id || cleanId).toString(),
          amount: tr.amount,
          currency: tr.currency || "USD",
          status: tr.status || "processing",
          bankDetails: tr.bankDetails || {},
          reason: tr.reason || null,
          decisionNote: tr.decisionNote || null,
          decidedAt: tr.decidedAt || null,
          createdAt: tr.createdAt || new Date().toISOString(),
          updatedAt: tr.updatedAt || null,
          requirement: tr.requirement || null,
        },
        paymentSettings: paymentSettings ? {
          crypto: paymentSettings.crypto || null,
          wire: paymentSettings.wire || null,
        } : null,
      });
    }
    if (req.method === "GET" && action === "user-transfer-detail") {
      try {
        const { id } = req.query;
        if (!id) return res.status(400).json({ error: "id required" });

        // Strip any prefix like 'wire_'
        const cleanId = String(id).replace(/^wire_/, '');

        // Build flexible queries for ObjectId or String IDs
        const findQueries = [
          { id: cleanId },
          { reference: cleanId },
          { wireId: cleanId },
          { _id: cleanId }
        ];

        if (cleanId.length === 24 && /^[0-9a-fA-F]{24}$/.test(cleanId)) {
          try {
            findQueries.push({ _id: new ObjectId(cleanId) });
          } catch (e) {}
        }

        let tr = await db.collection("external_transfers").findOne({
          $or: findQueries
        });

        if (!tr) {
          return res.status(404).json({ error: "Transfer not found" });
        }

        let paymentSettings = null;
        try {
          if (tr.requirement && tr.requirement.status === "pending") {
            paymentSettings = await db.collection("settings").findOne({ _id: "payment_methods" });
          }
        } catch (e) {}

        return res.status(200).json({
          transfer: {
            id: (tr._id || tr.id || cleanId).toString(),
            amount: tr.amount,
            currency: tr.currency || "USD",
            status: tr.status || "processing",
            bankDetails: tr.bankDetails || {},
            reason: tr.reason || null,
            decisionNote: tr.decisionNote || null,
            decidedAt: tr.decidedAt || null,
            createdAt: tr.createdAt || new Date().toISOString(),
            updatedAt: tr.updatedAt || null,
            requirement: tr.requirement || null,
          },
          paymentSettings: paymentSettings ? {
            crypto: paymentSettings.crypto || null,
            wire: paymentSettings.wire || null,
          } : null,
        });
      } catch (err) {
        console.error("user-transfer-detail error:", err);
        return res.status(500).json({ error: err.message || "Failed to fetch transfer detail" });
      }
    }

        // ── ADMIN: attach validation requirement to a transfer ──
    if (req.method === "POST" && action === "admin-wire-add-requirement") {
      const adm = await assertAdmin();
      if (!adm.ok) return res.status(403).json({ error: adm.error });

      const { transferId, type, amount, reason } = req.body || {};
      if (!transferId || !type || !amount) return res.status(400).json({ error: "transferId, type, amount required" });
      const amt = Math.abs(Number(amount));
      if (!amt || amt <= 0) return res.status(400).json({ error: "Invalid amount" });

      const tr = await db.collection("external_transfers").findOne({ _id: new ObjectId(transferId) });
      if (!tr) return res.status(404).json({ error: "Transfer not found" });
      if (tr.status !== "pending") return res.status(400).json({ error: "Can only attach requirement to pending transfers" });
      if (tr.requirement && tr.requirement.status !== "cleared") return res.status(400).json({ error: "Transfer already has an active requirement" });

      const now = new Date();
      const requirement = {
        type,
        amount: amt,
        currency: tr.currency,
        status: "pending",
        reason: reason || null,
        addedAt: now,
        addedBy: userId,
      };

      await db.collection("external_transfers").updateOne(
        { _id: tr._id },
        { $set: { status: "requires_validation", requirement, updatedAt: now } }
      );

      // Notify user
      const user = await db.collection("users").findOne({ _id: tr.userId });
      await db.collection("notifications").insertOne({
        userId: tr.userId,
        type: "transfer_requires_validation",
        title: "Transfer On Hold — Validation Required",
        preview: `${tr.currency} ${tr.amount.toLocaleString()} transfer requires additional validation`,
        message: `Your transfer of ${tr.currency} ${tr.amount.toLocaleString()} to ${tr.bankDetails?.holderName || 'recipient'} has been placed on hold pending additional validation. Please complete the required validation from your dashboard to release the funds.`,
        link: `/dashboard/transfers/${tr._id.toString()}`,
        read: false,
        createdAt: now,
      });

      // TODO: send email (add template later)

      return res.status(200).json({ success: true, requirement });
    }

    // ── USER: submit payment proof for a transfer's requirement ──
    if (req.method === "POST" && action === "user-transfer-pay-requirement") {
      const { transferId, method, networkId, txHash, wireRef, notes, proofImageBase64 } = req.body || {};
      if (!transferId || !method) return res.status(400).json({ error: "transferId and method required" });
      if (!["crypto", "wire"].includes(method)) return res.status(400).json({ error: "Invalid method" });
      if (method === "crypto" && (!networkId || !txHash)) return res.status(400).json({ error: "Network and transaction hash required" });
      if (method === "wire" && !wireRef && !proofImageBase64) return res.status(400).json({ error: "Wire reference or payment receipt screenshot is required" });
      if (method === "wire" && !proofImageBase64) return res.status(400).json({ error: "Payment screenshot is required for wire transfers" });

      const tr = await db.collection("external_transfers").findOne({ _id: new ObjectId(transferId), userId });
      if (!tr) return res.status(404).json({ error: "Transfer not found" });
      if (tr.status !== "requires_validation" || tr.requirement?.status !== "pending") {
        return res.status(400).json({ error: "No pending requirement on this transfer" });
      }

      const now = new Date();
      let proofImageUrl = null;
      if (proofImageBase64) {
        try {
          const base64 = String(proofImageBase64).replace(/^data:.*;base64,/, "");
          const buffer = Buffer.from(base64, "base64");
          const upload = await uploadToCloudinary(buffer, `crownbridge/transfer-validations/${auth.userId}`);
          proofImageUrl = upload?.secure_url || null;
        } catch (e) {
          console.warn("[user-transfer-pay-requirement] proof upload failed:", e?.message);
          // If cloudinary fails (e.g. missing credentials), don't block payment submission, fall back gracefully
          proofImageUrl = `data:image/jpeg;base64,${String(proofImageBase64).replace(/^data:.*;base64,/, "").slice(0, 100)}...`;
        }
      }

      const proof = {
        method,
        submittedAt: now,
        ...(method === "crypto" ? { networkId: String(networkId), txHash: String(txHash).trim() } : {}),
        ...(method === "wire" ? { wireRef: wireRef ? String(wireRef).trim() : "RECEIPT_ATTACHED" } : {}),
        ...(notes ? { notes: String(notes).trim() } : {}),
        ...(proofImageUrl ? { proofImageUrl } : {}),
      };

      await db.collection("external_transfers").updateOne(
        { _id: tr._id },
        {
          $set: {
            status: "validation_submitted",
            "requirement.status": "awaiting_verification",
            "requirement.proof": proof,
            "requirement.submittedAt": now,
            updatedAt: now,
          },
        }
      );

      await db.collection("notifications").insertOne({
        userId,
        type: "info",
        title: "Validation Payment Submitted",
        preview: "Under review by compliance team",
        message: `Your validation payment for the ${tr.currency} ${tr.amount.toLocaleString()} transfer has been submitted and is under review. You will be notified once verification is complete (typically 1-3 business days).`,
        link: `/dashboard/transfers/${tr._id.toString()}`,
        read: false,
        createdAt: now,
      });

      return res.status(200).json({ success: true, status: "validation_submitted" });
    }

    // ── ADMIN: verify a transfer's requirement payment ──
    if (req.method === "POST" && action === "admin-wire-verify-requirement") {
      const adm = await assertAdmin();
      if (!adm.ok) return res.status(403).json({ error: adm.error });

      const { transferId, decision, note } = req.body || {};
      if (!transferId || !["approve", "reject"].includes(decision)) return res.status(400).json({ error: "Invalid decision" });

      const tr = await db.collection("external_transfers").findOne({ _id: new ObjectId(transferId) });
      if (!tr) return res.status(404).json({ error: "Transfer not found" });
      if (tr.requirement?.status !== "awaiting_verification") return res.status(400).json({ error: "No submission awaiting verification" });

      const now = new Date();

      if (decision === "approve") {
        // Clear requirement, restore transfer to pending so admin can process it
        await db.collection("external_transfers").updateOne(
          { _id: tr._id },
          {
            $set: {
              status: "pending",
              "requirement.status": "cleared",
              "requirement.verifiedAt": now,
              "requirement.verifiedBy": userId,
              "requirement.verifierNote": note || null,
              updatedAt: now,
            },
          }
        );
        await db.collection("notifications").insertOne({
          userId: tr.userId,
          type: "info",
          title: "Validation Approved",
          preview: "Transfer released for processing",
          message: `Your validation payment for the ${tr.currency} ${tr.amount.toLocaleString()} transfer has been approved. Your transfer is now released for processing.`,
          link: `/dashboard/transfers/${tr._id.toString()}`,
          read: false,
          createdAt: now,
        });
      } else {
        // Reject — send back to requires_validation state
        await db.collection("external_transfers").updateOne(
          { _id: tr._id },
          {
            $set: {
              status: "requires_validation",
              "requirement.status": "pending",
              "requirement.rejectedAt": now,
              "requirement.rejectionReason": note || null,
              updatedAt: now,
            },
            $unset: { "requirement.proof": "", "requirement.submittedAt": "" },
          }
        );
        await db.collection("notifications").insertOne({
          userId: tr.userId,
          type: "warning",
          title: "Validation Payment Not Verified",
          preview: "Please resubmit your validation payment",
          message: `We could not verify your validation payment for the ${tr.currency} ${tr.amount.toLocaleString()} transfer.${note ? " Reason: " + note : ""} Please review and resubmit from your dashboard.`,
          link: `/dashboard/transfers/${tr._id.toString()}`,
          read: false,
          createdAt: now,
        });
      }

      return res.status(200).json({ success: true });
    }

    // ── ADMIN: approve/reject wire ──
    if (req.method === "POST" && action === "admin-wire-decide") {
      const adm = await assertAdmin();
      if (!adm.ok) return res.status(403).json({ error: adm.error });

      const { transferId, decision, note } = req.body || {};
      if (!transferId || !["completed", "rejected"].includes(decision)) {
        return res.status(400).json({ error: "Invalid decision" });
      }

      const tr = await db.collection("external_transfers").findOne({ _id: new ObjectId(transferId) });
      if (!tr) return res.status(404).json({ error: "Transfer not found" });
      if (tr.status !== "pending") return res.status(400).json({ error: "Cannot decide — transfer is " + tr.status });
      if (tr.requirement && tr.requirement.status !== "cleared") return res.status(400).json({ error: "Clear the validation requirement before deciding" });

      const now = new Date();
      await db.collection("external_transfers").updateOne(
        { _id: tr._id },
        { $set: { status: decision, decidedAt: now, decisionNote: note || null } }
      );

      // Update related transaction
      await db.collection("transactions").updateOne(
        { externalTransferId: tr._id },
        { $set: { status: decision === "completed" ? "completed" : "failed", updatedAt: now } }
      );

      // If rejected, refund balance
      if (decision === "rejected") {
        await db.collection("accounts").updateOne(
          { userId: tr.userId, status: "active" },
          { $inc: { balance: Number(tr.amount) }, $set: { updatedAt: now } }
        );
      }

      await db.collection("notifications").insertOne({
        userId: tr.userId,
        type: decision === "completed" ? "info" : "security",
        title: decision === "completed" ? "External Transfer Completed" : "External Transfer Rejected",
        preview: `${tr.currency} ${Number(tr.amount).toLocaleString()} to ${tr.bankDetails?.bankName || "external bank"}`,
        message: decision === "completed"
          ? `Your external transfer of ${tr.currency} ${Number(tr.amount).toLocaleString()} to ${tr.bankDetails?.bankName} has been completed successfully.`
          : `Your external transfer of ${tr.currency} ${Number(tr.amount).toLocaleString()} was rejected and the amount has been refunded to your account.${note ? " Reason: " + note : ""}`,
        link: "/dashboard/send-to-bank",
        read: false,
        createdAt: now,
      });

      // 📧 Email user about wire decision
      try {
        const u = await db.collection("users").findOne(
          { _id: tr.userId },
          { projection: { email: 1, firstName: 1, lastName: 1 } }
        );
        if (u?.email) {
          const beneficiary = tr?.bankDetails?.holderName || null;
          const ref = tr._id.toString().slice(-10).toUpperCase();
          const tpl = decision === "completed"
            ? wireApprovedEmail({
                name: `${u.firstName || ""} ${u.lastName || ""}`.trim(),
                amount: tr.amount, currency: tr.currency,
                beneficiary, reference: ref,
              })
            : wireRejectedEmail({
                name: `${u.firstName || ""} ${u.lastName || ""}`.trim(),
                amount: tr.amount, currency: tr.currency,
                reason: note || null, reference: ref,
              });
          sendEmail({ to: u.email, subject: tpl.subject, html: tpl.html })
            .catch(e => console.error("[admin-wire-decide] email failed:", e?.message));
        }
      } catch (e) { console.error("[admin-wire-decide] email build failed:", e?.message); }


      return res.status(200).json({ success: true });
    }

    // ── ADMIN: cashouts queue ──
    if (req.method === "GET" && action === "admin-cashouts") {
      const adm = await assertAdmin();
      if (!adm.ok) return res.status(403).json({ error: adm.error });

      const status = req.query.status || "pending";
      const items = await db.collection("crypto_cashouts").find({ status }).sort({ createdAt: -1 }).limit(100).toArray();
      const userIds = [...new Set(items.map(i => i.userId.toString()))].map(id => new ObjectId(id));
      const users = await db.collection("users").find({ _id: { $in: userIds } }).toArray();
      const userMap = new Map(users.map(u => [u._id.toString(), u]));

      return res.status(200).json({
        items: items.map(c => ({
          id: c._id.toString(),
          userId: c.userId.toString(),
          userName: (() => { const u = userMap.get(c.userId.toString()); return u ? `${u.firstName} ${u.lastName}` : "—"; })(),
          userEmail: userMap.get(c.userId.toString())?.email || "—",
          amount: c.amount, currency: c.currency,
          network: c.network, walletAddress: c.walletAddress,
          cryptoAmount: c.cryptoAmount,
          status: c.status, createdAt: c.createdAt,
        })),
      });
    }

    // ── ADMIN: approve/reject cashout ──
    if (req.method === "POST" && action === "admin-cashout-decide") {
      const adm = await assertAdmin();
      if (!adm.ok) return res.status(403).json({ error: adm.error });

      const { cashoutId, decision, note } = req.body || {};
      if (!cashoutId || !["completed", "rejected"].includes(decision)) {
        return res.status(400).json({ error: "Invalid decision" });
      }

      const co = await db.collection("crypto_cashouts").findOne({ _id: new ObjectId(cashoutId) });
      if (!co) return res.status(404).json({ error: "Cashout not found" });
      if (co.status !== "pending") return res.status(400).json({ error: "Already processed" });

      const now = new Date();
      await db.collection("crypto_cashouts").updateOne(
        { _id: co._id },
        { $set: { status: decision, decidedAt: now, decisionNote: note || null } }
      );

      if (decision === "rejected") {
        await db.collection("accounts").updateOne(
          { userId: co.userId, status: "active" },
          { $inc: { balance: Number(co.amount) }, $set: { updatedAt: now } }
        );
      }

      await db.collection("notifications").insertOne({
        userId: co.userId,
        type: decision === "completed" ? "crypto" : "security",
        title: decision === "completed" ? "Crypto Cashout Sent" : "Crypto Cashout Rejected",
        preview: `${co.currency} ${Number(co.amount).toLocaleString()} · ${co.network}`,
        message: decision === "completed"
          ? `Your crypto cashout of ${co.currency} ${Number(co.amount).toLocaleString()} has been sent to your ${co.network} wallet. Funds should arrive shortly.`
          : `Your crypto cashout of ${co.currency} ${Number(co.amount).toLocaleString()} was rejected and refunded to your account.${note ? " Reason: " + note : ""}`,
        link: "/dashboard/crypto-cashout",
        read: false,
        createdAt: now,
      });

      // 📧 Email user about crypto cashout decision
      try {
        const u = await db.collection("users").findOne(
          { _id: co.userId },
          { projection: { email: 1, firstName: 1, lastName: 1 } }
        );
        if (u?.email) {
          const ref = co._id.toString().slice(-10).toUpperCase();
          const tpl = decision === "completed"
            ? cryptoCashoutApprovedEmail({
                name: `${u.firstName || ""} ${u.lastName || ""}`.trim(),
                amount: co.amount, currency: co.currency,
                asset: co.network, network: co.network,
                walletAddress: co.walletAddress,
                reference: ref,
              })
            : cryptoCashoutRejectedEmail({
                name: `${u.firstName || ""} ${u.lastName || ""}`.trim(),
                amount: co.amount, currency: co.currency,
                asset: co.network,
                reason: note || null, reference: ref,
              });
          sendEmail({ to: u.email, subject: tpl.subject, html: tpl.html })
            .catch(e => console.error("[admin-cashout-decide] email failed:", e?.message));
        }
      } catch (e) { console.error("[admin-cashout-decide] email build failed:", e?.message); }


      return res.status(200).json({ success: true });
    }

    // ── ADMIN: deposits queue ──
    if (req.method === "GET" && action === "admin-deposits") {
      const adm = await assertAdmin();
      if (!adm.ok) return res.status(403).json({ error: adm.error });

      const status = req.query.status || "pending";
      const items = await db.collection("deposits").find({ status }).sort({ createdAt: -1 }).limit(100).toArray();
      const userIds = [...new Set(items.map(i => i.userId.toString()))].map(id => new ObjectId(id));
      const users = await db.collection("users").find({ _id: { $in: userIds } }).toArray();
      const userMap = new Map(users.map(u => [u._id.toString(), u]));

      return res.status(200).json({
        items: items.map(d => ({
          id: d._id.toString(),
          userId: d.userId.toString(),
          userName: (() => { const u = userMap.get(d.userId.toString()); return u ? `${u.firstName} ${u.lastName}` : "—"; })(),
          userEmail: userMap.get(d.userId.toString())?.email || "—",
          amount: d.amount, currency: d.currency,
          method: d.method, proofUrl: d.proofUrl,
          status: d.status, createdAt: d.createdAt,
        })),
      });
    }

    // ── ADMIN: approve/reject deposit ──
    if (req.method === "POST" && action === "admin-deposit-decide") {
      const adm = await assertAdmin();
      if (!adm.ok) return res.status(403).json({ error: adm.error });

      const { depositId, decision, note } = req.body || {};
      if (!depositId || !["completed", "rejected"].includes(decision)) {
        return res.status(400).json({ error: "Invalid decision" });
      }

      const dep = await db.collection("deposits").findOne({ _id: new ObjectId(depositId) });
      if (!dep) return res.status(404).json({ error: "Deposit not found" });
      if (dep.status !== "pending") return res.status(400).json({ error: "Already processed" });

      const now = new Date();
      await db.collection("deposits").updateOne(
        { _id: dep._id },
        { $set: { status: decision, decidedAt: now, decisionNote: note || null } }
      );

      if (decision === "completed") {
        const acc = await db.collection("accounts").findOne({ userId: dep.userId, status: "active" });
        if (acc) {
          await db.collection("accounts").updateOne(
            { _id: acc._id },
            { $inc: { balance: Number(dep.amount) }, $set: { updatedAt: now } }
          );
          await db.collection("transactions").insertOne({
            userId: dep.userId,
            accountId: acc.accountId,
            type: "credit",
            amount: dep.amount,
            currency: dep.currency,
            merchant: "Treasury",
            note: `Deposit confirmed (${dep.method})`,
            depositId: dep._id,
            status: "completed",
            createdAt: now,
          });
        }
      }

      await db.collection("notifications").insertOne({
        userId: dep.userId,
        type: decision === "completed" ? "deposit" : "security",
        title: decision === "completed" ? "Deposit Confirmed" : "Deposit Rejected",
        preview: `${dep.currency} ${Number(dep.amount).toLocaleString()} via ${dep.method}`,
        message: decision === "completed"
          ? `Your deposit of ${dep.currency} ${Number(dep.amount).toLocaleString()} via ${dep.method} has been confirmed and credited to your account.`
          : `Your deposit of ${dep.currency} ${Number(dep.amount).toLocaleString()} was not confirmed.${note ? " Reason: " + note : ""}`,
        link: "/dashboard",
        read: false,
        createdAt: now,
      });

      // 📧 Email user when deposit is confirmed
      try {
        if (decision === "completed") {
          const u = await db.collection("users").findOne(
            { _id: dep.userId },
            { projection: { email: 1, firstName: 1, lastName: 1 } }
          );
          if (u?.email) {
            const acct = await db.collection("accounts").findOne({ userId: dep.userId, status: "active" });
            const ref = dep._id.toString().slice(-10).toUpperCase();
            const tpl = depositConfirmedEmail({
              name: `${u.firstName || ""} ${u.lastName || ""}`.trim(),
              amount: dep.amount,
              currency: dep.currency,
              newBalance: acct?.balance ?? dep.amount,
              method: dep.method === "wire" ? "Bank Wire" : "Crypto",
              reference: ref,
            });
            sendEmail({ to: u.email, subject: tpl.subject, html: tpl.html })
              .catch(e => console.error("[admin-deposit-decide] email failed:", e?.message));
          }
        }
      } catch (e) { console.error("[admin-deposit-decide] email build failed:", e?.message); }


      return res.status(200).json({ success: true });
    }

    // ── ADMIN: suspend / reactivate user ──
    if (req.method === "POST" && action === "admin-user-status") {
      const adm = await assertAdmin();
      if (!adm.ok) return res.status(403).json({ error: adm.error });

      const { targetUserId, status } = req.body || {};
      if (!targetUserId || !["active", "suspended"].includes(status)) {
        return res.status(400).json({ error: "Invalid status" });
      }
      const targetId = new ObjectId(targetUserId);

      await db.collection("users").updateOne({ _id: targetId }, { $set: { status } });
      await db.collection("accounts").updateMany(
        { userId: targetId },
        { $set: { status: status === "suspended" ? "suspended" : "active" } }
      );

      await db.collection("notifications").insertOne({
        userId: targetId,
        type: "security",
        title: status === "suspended" ? "Account Suspended" : "Account Reactivated",
        preview: status === "suspended" ? "Your account has been temporarily suspended" : "Your account has been reactivated",
        message: status === "suspended"
          ? "Your account has been suspended by an administrator. Please contact support for assistance."
          : "Your account has been reactivated and you can now resume normal banking activities.",
        link: "/dashboard",
        read: false,
        createdAt: new Date(),
      });

      return res.status(200).json({ success: true });
    }

    // ── ADMIN: broadcast notification ──
    if (req.method === "POST" && action === "admin-broadcast") {
      const adm = await assertAdmin();
      if (!adm.ok) return res.status(403).json({ error: adm.error });

      const { title, message, targetUserId, link } = req.body || {};
      if (!title || !message) return res.status(400).json({ error: "title and message required" });

      const now = new Date();
      if (targetUserId) {
        await db.collection("notifications").insertOne({
          userId: new ObjectId(targetUserId),
          type: "info",
          title, preview: message.slice(0, 100), message,
          link: link || "/dashboard",
          read: false, createdAt: now,
        });
      } else {
        const users = await db.collection("users").find({}, { projection: { _id: 1 } }).toArray();
        const docs = users.map(u => ({
          userId: u._id,
          type: "info",
          title, preview: message.slice(0, 100), message,
          link: link || "/dashboard",
          read: false, createdAt: now,
        }));
        if (docs.length > 0) await db.collection("notifications").insertMany(docs);
      }

      return res.status(200).json({ success: true });
    }


    // ═══════════════════════════════════════════════
    // PREFERENCES & SECURITY
    // ═══════════════════════════════════════════════

    // POST ?action=update-preferences
    if (req.method === "POST" && action === "update-preferences") {
      const { emailNotifications } = req.body || {};
      const set = {};
      if (typeof emailNotifications === "boolean") set.emailNotifications = emailNotifications;
      if (Object.keys(set).length === 0) return res.status(400).json({ error: "No preferences provided" });
      set.updatedAt = new Date();
      await db.collection("users").updateOne({ _id: userId }, { $set: set });
      return res.status(200).json({ success: true, preferences: set });
    }

    // POST ?action=2fa-enable  body: { password }
    if (req.method === "POST" && action === "2fa-enable") {
      const { password } = req.body || {};
      if (!password) return res.status(400).json({ error: "Password required" });

      const user = await db.collection("users").findOne({ _id: userId });
      if (!user) return res.status(404).json({ error: "User not found" });

      const ok = await bcrypt.compare(password, user.passwordHash);
      if (!ok) return res.status(401).json({ error: "Incorrect password" });

      if (user.twoFactorEnabled === true) {
        return res.status(200).json({ success: true, alreadyEnabled: true });
      }

      await db.collection("users").updateOne(
        { _id: userId },
        { $set: { twoFactorEnabled: true, twoFactorEnabledAt: new Date(), updatedAt: new Date() } }
      );

      sendEmail({
        to: user.email,
        subject: "Two-factor authentication enabled",
        html: twoFactorChangedEmail({ firstName: user.firstName, enabled: true }),
      }).catch((e) => console.error("[2fa-enable] email failed:", e?.message));

      return res.status(200).json({ success: true, twoFactorEnabled: true });
    }

    // POST ?action=2fa-disable  body: { password }
    if (req.method === "POST" && action === "2fa-disable") {
      const { password } = req.body || {};
      if (!password) return res.status(400).json({ error: "Password required" });

      const user = await db.collection("users").findOne({ _id: userId });
      if (!user) return res.status(404).json({ error: "User not found" });

      const ok = await bcrypt.compare(password, user.passwordHash);
      if (!ok) return res.status(401).json({ error: "Incorrect password" });

      if (user.twoFactorEnabled !== true) {
        return res.status(200).json({ success: true, alreadyDisabled: true });
      }

      await db.collection("users").updateOne(
        { _id: userId },
        { $set: { twoFactorEnabled: false, updatedAt: new Date() }, $unset: { loginChallenge: "" } }
      );

      sendEmail({
        to: user.email,
        subject: "Two-factor authentication disabled",
        html: twoFactorChangedEmail({ firstName: user.firstName, enabled: false }),
      }).catch((e) => console.error("[2fa-disable] email failed:", e?.message));

      return res.status(200).json({ success: true, twoFactorEnabled: false });
    }

    // ═══════════════════════════════════════════════
    // PAYMENT SETTINGS (admin-managed wallet + wire details)
    // ═══════════════════════════════════════════════

    // GET ?action=payment-settings — public-ish (user fetches enabled methods)
    if (req.method === "GET" && action === "payment-settings") {
      const settings = await db.collection("settings").findOne({ _id: "payment_methods" });
      const safe = {
        crypto: {
          enabled: settings?.crypto?.enabled !== false,
          networks: (settings?.crypto?.networks || []).filter(n => n.enabled && n.address),
        },
        wire: {
          enabled: settings?.wire?.enabled === true && !!settings?.wire?.accountNumber,
          beneficiaryName: settings?.wire?.beneficiaryName || "",
          bankName: settings?.wire?.bankName || "",
          bankAddress: settings?.wire?.bankAddress || "",
          accountNumber: settings?.wire?.accountNumber || "",
          routingNumber: settings?.wire?.routingNumber || "",
          swift: settings?.wire?.swift || "",
          iban: settings?.wire?.iban || "",
          referencePrefix: settings?.wire?.referencePrefix || "CB-FEE-",
        },
      };
      return res.status(200).json({ settings: safe });
    }

    // GET ?action=admin-payment-settings — full config (admin only)
    if (req.method === "GET" && action === "admin-payment-settings") {
      const me = await db.collection("users").findOne({ _id: userId }, { projection: { role: 1 } });
      if (me?.role !== "admin") return res.status(403).json({ error: "Admin only" });
      const settings = await db.collection("settings").findOne({ _id: "payment_methods" });
      return res.status(200).json({ settings: settings || null });
    }

    // POST ?action=admin-payment-settings-save  body: { crypto, wire }
    if (req.method === "POST" && action === "admin-payment-settings-save") {
      const me = await db.collection("users").findOne({ _id: userId }, { projection: { role: 1 } });
      if (me?.role !== "admin") return res.status(403).json({ error: "Admin only" });

      const { crypto, wire } = req.body || {};
      const update = {
        crypto: {
          enabled: crypto?.enabled !== false,
          networks: Array.isArray(crypto?.networks) ? crypto.networks.map(n => ({
            id: String(n.id || "").trim(),
            name: String(n.name || "").trim(),
            address: String(n.address || "").trim(),
            enabled: n.enabled !== false,
          })).filter(n => n.id && n.name) : [],
        },
        wire: {
          enabled: wire?.enabled === true,
          beneficiaryName: String(wire?.beneficiaryName || "").trim(),
          bankName: String(wire?.bankName || "").trim(),
          bankAddress: String(wire?.bankAddress || "").trim(),
          accountNumber: String(wire?.accountNumber || "").trim(),
          routingNumber: String(wire?.routingNumber || "").trim(),
          swift: String(wire?.swift || "").trim(),
          iban: String(wire?.iban || "").trim(),
          referencePrefix: String(wire?.referencePrefix || "CB-FEE-").trim(),
        },
        updatedAt: new Date(),
        updatedBy: userId,
      };

      await db.collection("settings").updateOne(
        { _id: "payment_methods" },
        { $set: update },
        { upsert: true }
      );
      return res.status(200).json({ success: true, settings: { _id: "payment_methods", ...update } });
    }

    // POST ?action=fees-submit-payment  body: { feeType, method, networkId, txHash, wireRef, notes, proofImageBase64 }
    if (req.method === "POST" && action === "fees-submit-payment") {
      const { feeType, method, networkId, txHash, wireRef, notes, proofImageBase64 } = req.body || {};
      if (!feeType || !method) return res.status(400).json({ error: "feeType and method required" });
      if (!["crypto", "wire"].includes(method)) return res.status(400).json({ error: "Invalid method" });
      if (method === "crypto" && (!networkId || !txHash)) return res.status(400).json({ error: "Network and transaction hash required" });
      if (method === "wire" && !wireRef) return res.status(400).json({ error: "Wire reference required" });
      if (method === "wire" && !proofImageBase64) return res.status(400).json({ error: "Payment screenshot is required for wire transfers" });

      const user = await db.collection("users").findOne({ _id: userId });
      if (!user) return res.status(404).json({ error: "User not found" });

      const fees = user.feesRequired || [];
      const feeIdx = fees.findIndex(f => f.type === feeType && f.status === "pending");
      if (feeIdx === -1) return res.status(404).json({ error: "Pending fee not found" });

      const fee = fees[feeIdx];
      const now = new Date();

      // Upload proof screenshot to Cloudinary if provided
      let proofImageUrl = null;
      if (proofImageBase64) {
        try {
          const base64 = String(proofImageBase64).replace(/^data:.*;base64,/, "");
          const buffer = Buffer.from(base64, "base64");
          const upload = await uploadToCloudinary(
            buffer,
            `crownbridge/fee-proofs/${auth.userId}`
          );
          proofImageUrl = upload?.secure_url || null;
        } catch (e) {
          console.warn("[fees-submit-payment] proof upload failed:", e?.message);
          proofImageUrl = `data:image/jpeg;base64,${String(proofImageBase64).replace(/^data:.*;base64,/, "").slice(0, 100)}...`;
        }
      }

      const proof = {
        method,
        submittedAt: now,
        ...(method === "crypto" ? { networkId: String(networkId), txHash: String(txHash).trim() } : {}),
        ...(method === "wire" ? { wireRef: String(wireRef).trim() } : {}),
        ...(notes ? { notes: String(notes).trim() } : {}),
        ...(proofImageUrl ? { proofImageUrl } : {}),
      };

      await db.collection("users").updateOne(
        { _id: userId, "feesRequired.type": feeType, "feesRequired.status": "pending" },
        {
          $set: {
            "feesRequired.$.status": "awaiting_verification",
            "feesRequired.$.proof": proof,
            "feesRequired.$.submittedAt": now,
          },
        }
      );

      await db.collection("notifications").insertOne({
        userId,
        type: "info",
        title: "Payment Submitted",
        preview: `${String(feeType).replace(/_/g, " ")} — under review`,
        message: `Your payment for ${String(feeType).replace(/_/g, " ")} has been submitted and is now under review by our compliance team. You will be notified once verification is complete (typically 1-3 business days).`,
        link: "/dashboard/send-to-bank",
        read: false,
        createdAt: now,
      });

      return res.status(200).json({ success: true, status: "awaiting_verification" });
    }

    // GET ?action=admin-fee-verifications — queue of awaiting_verification fees
    if (req.method === "GET" && action === "admin-fee-verifications") {
      const me = await db.collection("users").findOne({ _id: userId }, { projection: { role: 1 } });
      if (me?.role !== "admin") return res.status(403).json({ error: "Admin only" });

      const users = await db.collection("users").find(
        { "feesRequired.status": "awaiting_verification" },
        { projection: { firstName: 1, lastName: 1, email: 1, feesRequired: 1 } }
      ).toArray();

      const items = [];
      for (const u of users) {
        for (const f of (u.feesRequired || [])) {
          if (f.status === "awaiting_verification") {
            items.push({
              userId: u._id.toString(),
              userEmail: u.email,
              userName: `${u.firstName || ""} ${u.lastName || ""}`.trim(),
              feeType: f.type,
              amount: f.amount,
              currency: f.currency || "USD",
              proof: f.proof || null,
              submittedAt: f.submittedAt || null,
            });
          }
        }
      }
      items.sort((a, b) => new Date(b.submittedAt || 0) - new Date(a.submittedAt || 0));
      return res.status(200).json({ items });
    }

    // POST ?action=admin-fee-payment-decide  body: { userId, feeType, decision, reason }
    if (req.method === "POST" && action === "admin-fee-payment-decide") {
      const me = await db.collection("users").findOne({ _id: userId }, { projection: { role: 1 } });
      if (me?.role !== "admin") return res.status(403).json({ error: "Admin only" });

      const { userId: targetUserId, feeType, decision, reason } = req.body || {};
      if (!targetUserId || !feeType || !["approve", "reject"].includes(decision)) {
        return res.status(400).json({ error: "userId, feeType, decision required" });
      }

      const target = await db.collection("users").findOne({ _id: new ObjectId(targetUserId) });
      if (!target) return res.status(404).json({ error: "User not found" });

      const fee = (target.feesRequired || []).find(f => f.type === feeType && f.status === "awaiting_verification");
      if (!fee) return res.status(404).json({ error: "No awaiting payment found for this fee" });

      const now = new Date();
      if (decision === "approve") {
        await db.collection("users").updateOne(
          { _id: target._id, "feesRequired.type": feeType, "feesRequired.status": "awaiting_verification" },
          {
            $set: {
              "feesRequired.$.status": "paid",
              "feesRequired.$.paidAt": now,
              "feesRequired.$.verifiedBy": userId,
            },
          }
        );
        await db.collection("notifications").insertOne({
          userId: target._id,
          type: "success",
          title: "Payment Verified",
          preview: `${String(feeType).replace(/_/g, " ")} — cleared`,
          message: `Your payment for ${String(feeType).replace(/_/g, " ")} has been verified by our compliance team. Your account is now cleared for the next step.`,
          link: "/dashboard/send-to-bank",
          read: false,
          createdAt: now,
        });
      } else {
        await db.collection("users").updateOne(
          { _id: target._id, "feesRequired.type": feeType, "feesRequired.status": "awaiting_verification" },
          {
            $set: {
              "feesRequired.$.status": "pending",
              "feesRequired.$.rejectionReason": reason || "Payment could not be verified.",
              "feesRequired.$.rejectedAt": now,
            },
            $unset: { "feesRequired.$.proof": "", "feesRequired.$.submittedAt": "" },
          }
        );
        await db.collection("notifications").insertOne({
          userId: target._id,
          type: "warning",
          title: "Payment Not Verified",
          preview: `${String(feeType).replace(/_/g, " ")} — please resubmit`,
          message: `Your payment for ${String(feeType).replace(/_/g, " ")} could not be verified. ${reason || ""} Please resubmit with the correct details.`,
          link: "/dashboard/send-to-bank",
          read: false,
          createdAt: now,
        });
      }

      return res.status(200).json({ success: true });
    }

    return res.status(400).json({ error: "Unknown action" });

    // ═══════════════════════════════════════════════
    // ADMIN: LIST LOAN APPLICATIONS
    // ═══════════════════════════════════════════════
    if (req.method === "GET" && action === "admin-loans-list") {
      const loanList = await db.collection("loans").find({}).sort({ createdAt: -1 }).toArray();
      
      const userIds = [...new Set(loanList.map(l => l.userId.toString()))].map(id => new ObjectId(id));
      const userMap = new Map();
      if (userIds.length > 0) {
        const users = await db.collection("users").find(
          { _id: { $in: userIds } },
          { projection: { firstName: 1, lastName: 1, email: 1 } }
        ).toArray();
        users.forEach(u => userMap.set(u._id.toString(), u));
      }

      const loansFormatted = loanList.map(l => {
        const u = userMap.get(l.userId.toString());
        return {
          id: l._id.toString(),
          userId: l.userId.toString(),
          userName: u ? `${u.firstName || ""} ${u.lastName || ""}`.trim() : "Unknown User",
          userEmail: u?.email || "",
          accountId: l.accountId,
          productId: l.productId,
          principal: l.principal,
          fee: l.fee,
          disbursed: l.disbursed,
          totalRepayable: l.totalRepayable,
          currency: l.currency,
          status: l.status,
          createdAt: l.createdAt,
          rejectedNote: l.rejectedNote || null,
        };
      });

      return res.status(200).json({ loans: loansFormatted });
    }

    // ═══════════════════════════════════════════════
    // ADMIN: DECIDE LOAN (APPROVE / REJECT)
    // ═══════════════════════════════════════════════
    if (req.method === "POST" && action === "admin-loan-decide") {
      const { loanId, decision, note } = req.body || {};
      if (!loanId || !["approved", "rejected"].includes(decision)) {
        return res.status(400).json({ error: "loanId and valid decision (approved/rejected) are required" });
      }

      const loan = await db.collection("loans").findOne({ _id: new ObjectId(loanId) });
      if (!loan) return res.status(404).json({ error: "Loan application not found" });

      if (loan.status !== "pending") {
        return res.status(400).json({ error: `Loan is already in ${loan.status} status` });
      }

      const now = new Date();

      if (decision === "approved") {
        const tenureDays = loan.tenureDays || 30;
        const periods = loan.periods || 1;
        const periodMs = (tenureDays / periods) * 24 * 60 * 60 * 1000;
        const nextDueAt = new Date(now.getTime() + periodMs);
        const finalDueAt = new Date(now.getTime() + tenureDays * 24 * 60 * 60 * 1000);

        // Credit user account
        await db.collection("accounts").updateOne(
          { userId: loan.userId, accountId: loan.accountId },
          { $inc: { balance: loan.disbursed }, $set: { updatedAt: now } }
        );

        // Update loan status
        await db.collection("loans").updateOne(
          { _id: loan._id },
          {
            $set: {
              status: "active",
              disbursedAt: now,
              nextDueAt,
              finalDueAt,
              updatedAt: now,
            }
          }
        );

        // Record loan credit transaction
        await db.collection("transactions").insertOne({
          userId: loan.userId,
          accountId: loan.accountId,
          type: "credit",
          amount: loan.disbursed,
          currency: loan.currency || "USD",
          merchant: "CrownBridge Loans",
          category: "loan_disbursement",
          note: `Loan approved (${loan.productId})`,
          loanId: loan._id,
          status: "completed",
          createdAt: now,
        });

        // Notify user
        await db.collection("notifications").insertOne({
          userId: loan.userId,
          type: "info",
          title: "Loan Approved",
          preview: `${loan.currency} ${loan.disbursed.toLocaleString()} credited to your account`,
          message: `Your loan application has been approved by your account supervisor. ${loan.currency} ${loan.disbursed.toLocaleString()} has been credited to your account balance.`,
          link: "/dashboard/loans",
          read: false,
          createdAt: now,
        });

        return res.status(200).json({ success: true, status: "approved" });
      } else {
        // Rejected
        await db.collection("loans").updateOne(
          { _id: loan._id },
          {
            $set: {
              status: "rejected",
              rejectedNote: note || "Loan application declined",
              updatedAt: now,
            }
          }
        );

        // Notify user
        await db.collection("notifications").insertOne({
          userId: loan.userId,
          type: "alert",
          title: "Loan Application Declined",
          preview: "Your recent loan application was not approved.",
          message: `Your loan application was not approved at this time. Reason: ${note || "Supervisor decision"}.`,
          link: "/dashboard/loans",
          read: false,
          createdAt: now,
        });

        return res.status(200).json({ success: true, status: "rejected" });
      }
    }


  } catch (err) {
    console.error("Services error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}
