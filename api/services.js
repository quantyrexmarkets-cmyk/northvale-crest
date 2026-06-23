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
  const action = req.query.action;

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

      // Credit disbursed amount
      await db.collection("accounts").updateOne(
        { _id: account._id },
        { $inc: { balance: disbursed }, $set: { updatedAt: now } }
      );

      // Insert loan record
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
        status: "active",
        disbursedAt: now,
        nextDueAt,
        finalDueAt,
        createdAt: now,
      });

      // Transaction: loan credit
      await db.collection("transactions").insertOne({
        userId,
        accountId: account.accountId,
        type: "credit",
        amount: disbursed,
        currency: account.currency,
        merchant: "CrownBridge Loans",
        category: "loan_disbursement",
        note: `Loan disbursed (${productId}) — fee ${account.currency} ${fee.toFixed(2)} deducted`,
        loanId,
        status: "completed",
        createdAt: now,
      });

      // Notification
      await db.collection("notifications").insertOne({
        userId,
        type: "info",
        title: "Loan Approved",
        preview: `${account.currency} ${disbursed.toLocaleString()} credited to your account`,
        message: `Your loan application has been approved. ${account.currency} ${disbursed.toLocaleString()} has been credited to your account after a processing fee of ${account.currency} ${fee.toFixed(2)}. Total repayable: ${account.currency} ${totalRepayable.toLocaleString()}.`,
        link: "/dashboard/loans",
        read: false,
        createdAt: now,
      });

      const updated = await db.collection("accounts").findOne({ _id: account._id });

      return res.status(200).json({
        success: true,
        loanId: loanId.toString(),
        newBalance: updated.balance,
        currency: account.currency,
        disbursed,
        fee,
        totalRepayable,
        periodicPayment,
        nextDueAt,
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
      const fees = (user?.feesRequired || []).map((f, idx) => ({
        index: idx,
        type: f.type,
        amount: f.amount,
        currency: f.currency,
        status: f.status || "pending",
        reason: f.reason || null,
        enabledAt: f.enabledAt,
        paidAt: f.paidAt || null,
      }));

      return res.status(200).json({
        fees,
        pending: fees.filter(f => f.status === "pending"),
        pendingCount: fees.filter(f => f.status === "pending").length,
        pendingTotal: fees
          .filter(f => f.status === "pending")
          .reduce((s, f) => s + Number(f.amount || 0), 0),
      });
    }

    // POST ?action=fees-pay — pay a specific fee
    if (req.method === "POST" && action === "fees-pay") {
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
        title: "Compliance Step Required",
        preview: `A new compliance review has been enabled on your account`,
        message: `A ${feeType.replace(/_/g, " ")} of ${currency || "USD"} ${Number(amount).toLocaleString()} has been required on your account. Please review and clear this fee from your dashboard before initiating new international transfers.`,
        link: "/dashboard/send-to-bank",
        read: false,
        createdAt: now,
      });

      return res.status(200).json({ success: true });
    }


    return res.status(400).json({ error: "Unknown action" });
  } catch (err) {
    console.error("Services error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}
