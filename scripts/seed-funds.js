import { MongoClient } from "mongodb";
import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

const ACCOUNT_ID = process.argv[2];
const AMOUNT = Number(process.argv[3]);

if (!ACCOUNT_ID || !AMOUNT) {
  console.log("Usage: node scripts/seed-funds.js CB-XXXX-XXXX-XXXX 10000");
  process.exit(1);
}

const client = new MongoClient(process.env.MONGODB_URI);

async function run() {
  try {
    await client.connect();
    const db = client.db("crownbridge");

    const account = await db.collection("accounts").findOne({ accountId: ACCOUNT_ID.toUpperCase() });
    if (!account) {
      console.log("❌ Account not found:", ACCOUNT_ID);
      process.exit(1);
    }

    const now = new Date();
    const newBalance = Number(account.balance) + AMOUNT;

    await db.collection("accounts").updateOne(
      { _id: account._id },
      { $set: { balance: newBalance, updatedAt: now } }
    );

    await db.collection("transactions").insertOne({
      userId: account.userId,
      accountId: account.accountId,
      type: "credit",
      amount: AMOUNT,
      currency: account.currency,
      merchant: "CrownBridge Treasury",
      note: "Initial funding (test seed)",
      status: "completed",
      createdAt: now,
    });

    await db.collection("notifications").insertOne({
      userId: account.userId,
      type: "deposit",
      title: "Account funded",
      message: `${account.currency} ${AMOUNT.toLocaleString()} credited to your account`,
      read: false,
      createdAt: now,
    });

    console.log("✅ Funded successfully");
    console.log("   Account:", account.accountId);
    console.log("   Currency:", account.currency);
    console.log("   Credited:", AMOUNT.toLocaleString());
    console.log("   New Balance:", newBalance.toLocaleString());
  } catch (err) {
    console.error("❌ Error:", err.message);
  } finally {
    await client.close();
  }
}

run();
