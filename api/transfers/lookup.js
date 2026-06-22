import { getDb } from "../_lib/mongodb.js";
import { requireAuth } from "../_lib/auth.js";

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const auth = requireAuth(req, res);
  if (!auth) return;

  try {
    const { accountId } = req.body || {};
    if (!accountId) return res.status(400).json({ error: "Account ID required" });

    const normalized = accountId.trim().toUpperCase();

    const db = await getDb();
    const account = await db.collection("accounts").findOne({ accountId: normalized });
    if (!account) return res.status(404).json({ error: "Account not found" });

    if (account.status !== "active") {
      return res.status(403).json({ error: "Account is not active" });
    }

    const user = await db.collection("users").findOne(
      { _id: account.userId },
      { projection: { firstName: 1, lastName: 1 } }
    );

    return res.status(200).json({
      accountId: account.accountId,
      currency: account.currency,
      recipientName: user ? `${user.firstName} ${user.lastName}` : "Unknown",
    });
  } catch (err) {
    console.error("Lookup error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}
