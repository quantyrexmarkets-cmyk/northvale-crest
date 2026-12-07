const { MongoClient, ObjectId } = require('mongodb');
const bcrypt = require('bcryptjs');
const fs = require('fs');

// Read .env.local
const envContent = fs.readFileSync('.env.local', 'utf8');
const match = envContent.match(/MONGODB_URI=(.*)/);
const uri = match ? match[1].trim() : null;

if (!uri) {
  console.error("❌ MONGODB_URI not found in .env.local");
  process.exit(1);
}

async function init() {
  console.log("Connecting to Northvale Crest MongoDB Atlas...");
  const client = new MongoClient(uri);

  try {
    await client.connect();
    console.log("✅ SUCCESS! Connected to Northvale Crest Atlas Cluster.");
    const db = client.db('northvalecrest');

    // 1. Create Admin Account
    const adminEmail = "admin@northvalecrest.com";
    const passHash = await bcrypt.hash("Password123!", 10);

    await db.collection('users').updateOne(
      { email: adminEmail },
      {
        $set: {
          email: adminEmail,
          passwordHash: passHash,
          firstName: "Northvale",
          lastName: "Admin",
          role: "admin",
          emailVerified: true,
          adminApproved: true,
          suspended: false,
          kycStatus: "approved",
          updatedAt: new Date()
        },
        $setOnInsert: { createdAt: new Date() }
      },
      { upsert: true }
    );
    console.log("✅ Admin user ready: admin@northvalecrest.com / Password123!");

    // 2. Create Test Client Account (USD)
    const testEmail = "client@northvalecrest.com";
    const testUserId = new ObjectId("650000000000000000000001");

    await db.collection('users').updateOne(
      { _id: testUserId },
      {
        $set: {
          email: testEmail,
          passwordHash: passHash,
          firstName: "Harrison",
          lastName: "Vance",
          role: "user",
          emailVerified: true,
          adminApproved: true,
          suspended: false,
          kycStatus: "approved",
          taxCode: "TAX-US-8821-9940",
          updatedAt: new Date()
        },
        $setOnInsert: { createdAt: new Date() }
      },
      { upsert: true }
    );

    await db.collection('accounts').updateOne(
      { accountId: "NC-4920-8812-3301" },
      {
        $set: {
          userId: testUserId,
          accountId: "NC-4920-8812-3301",
          accountType: "checking",
          currency: "USD",
          balance: 1250000, // $1,250,000 USD Private Wealth balance
          status: "active",
          updatedAt: new Date()
        },
        $setOnInsert: { createdAt: new Date() }
      },
      { upsert: true }
    );
    console.log("✅ Client account ready: NC-4920-8812-3301 ($1,250,000.00 USD)");

    // 3. Payment Methods & Wire Details
    await db.collection('settings').updateOne(
      { _id: "payment_methods" },
      {
        $set: {
          wire: {
            bankName: "Northvale Crest Custody Bank",
            accountName: "Northvale Crest Capital LLC",
            accountNumber: "8801-4921-7710",
            swiftCode: "NCCUS33X",
            routingNumber: "021000088"
          },
          crypto: {
            usdtTrc20: "TX9K2m9qZ2vF1nLp8wE3R7tY4uI6oP1aS2d",
            btc: "bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh"
          }
        }
      },
      { upsert: true }
    );
    console.log("✅ Default treasury payment methods initialized.");

    console.log("\n🎉 Database setup & seeding completed successfully!");
  } catch (err) {
    console.error("❌ Database connection error:", err.message);
  } finally {
    await client.close();
  }
}

init();
