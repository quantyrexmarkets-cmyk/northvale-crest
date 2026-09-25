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
    const userId = new ObjectId(auth.userId);

    const limit = Math.min(parseInt(req.query.limit) || 20, 200);
    const skip = Math.max(parseInt(req.query.skip) || 0, 0);
    const { from, to, type, category, search } = req.query;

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
      { toUserId: uObj },
      { toUserId: uStr },
    ];

    if (meEmail) {
      userOrConditions.push(
        { userEmail: meEmail },
        { email: meEmail },
        { userEmail: meEmail.toLowerCase() },
        { email: meEmail.toLowerCase() }
      );
    }

    accIds.forEach(id => userOrConditions.push({ accountId: id }, { fromAccountId: id }, { toAccountId: id }));
    accStrs.forEach(idStr => userOrConditions.push({ accountId: idStr }, { fromAccountId: idStr }, { toAccountId: idStr }));
    accNums.forEach(num => userOrConditions.push({ accountNumber: num }, { fromAccountNumber: num }, { toAccountNumber: num }));

    const filter = { $or: userOrConditions };

    // Date range
    if (from || to) {
      filter.createdAt = {};
      if (from) filter.createdAt.$gte = new Date(from);
      if (to) {
        const toDate = new Date(to);
        toDate.setHours(23, 59, 59, 999);
        filter.createdAt.$lte = toDate;
      }
    }

    // Type: credit | debit
    if (type && ["credit", "debit"].includes(type)) {
      filter.type = type;
    }

    // Status filter (pending shows pending)
    if (category === "pending") {
      filter.status = "pending";
    }

    // Category — by source
    // credit/debit done above; specific source types:
    if (category === "transfer") {
      filter.transferId = { $exists: true };
    }
    if (category === "wire") {
      filter.externalTransferId = { $exists: true };
    }
    if (category === "crypto") {
      filter.cryptoCashoutId = { $exists: true };
    }
    if (category === "deposit") {
      // Deposits live in their own collection but transactions of type=credit with merchant "Treasury" indicate deposit credits
      filter.merchant = { $regex: /treasury|deposit/i };
    }

    // Search across merchant, note, accountId
    if (search) {
      const safe = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.$or = [
        { merchant: { $regex: safe, $options: "i" } },
        { note: { $regex: safe, $options: "i" } },
        { accountId: { $regex: safe, $options: "i" } },
      ];
    }

    const [list, total] = await Promise.all([
      db.collection("transactions")
        .find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .toArray(),
      db.collection("transactions").countDocuments(filter),
    ]);

    // Running totals over filtered set (not paginated)
    const totals = await db.collection("transactions").aggregate([
      { $match: filter },
      {
        $group: {
          _id: "$type",
          sum: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
    ]).toArray();

    const summary = {
      income: 0,
      expense: 0,
      net: 0,
      count: total,
    };
    totals.forEach((t) => {
      if (t._id === "credit") summary.income = t.sum;
      if (t._id === "debit") summary.expense = t.sum;
    });
    summary.net = summary.income - summary.expense;

    return res.status(200).json({
      transactions: list.map((t) => ({
        id: t._id.toString(),
        type: t.type,
        amount: t.amount,
        currency: t.currency,
        merchant: t.merchant,
        note: t.note,
        status: t.status,
        accountId: t.accountId,
        category:
          t.transferId ? "transfer" :
          t.externalTransferId ? "wire" :
          t.cryptoCashoutId ? "crypto" :
          (t.type === "credit" && /treasury|deposit/i.test(t.merchant || "")) ? "deposit" :
          "other",
        createdAt: t.createdAt,
      })),
      total,
      summary,
      hasMore: skip + list.length < total,
    });
  } catch (err) {
    console.error("Transactions error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}
