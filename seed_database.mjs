import { MongoClient, ObjectId } from 'mongodb';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });
dotenv.config({ path: '.env' });

const URI = process.env.MONGODB_URI;

if (!URI) {
  console.error("❌ MONGODB_URI missing in .env.local");
  process.exit(1);
}

async function seed() {
  const client = new MongoClient(URI);
  try {
    await client.connect();
    console.log("Connected to MongoDB Atlas!");
    const db = client.db("crownbridge");

    // 1. Create Admin User
    const adminEmail = "crownbridgepro@gmail.com";
    const passHash = await bcrypt.hash("Password123!", 10);

    const adminUser = {
      email: adminEmail,
      passwordHash: passHash,
      firstName: "CrownBridge",
      lastName: "Admin",
      role: "admin",
      emailVerified: true,
      adminApproved: true,
      suspended: false,
      kycStatus: "approved",
      createdAt: new Date(),
      updatedAt: new Date()
    };

    await db.collection("users").updateOne(
      { email: adminEmail },
      { $set: adminUser },
      { upsert: true }
    );
    console.log("✅ Admin user set up: crownbridgepro@gmail.com / Password123!");

    // 2. Create Demo Client User
    const demoEmail = "user@crownbridgepro.cc";
    const demoUserId = new ObjectId("650000000000000000000001");
    const demoUser = {
      _id: demoUserId,
      email: demoEmail,
      passwordHash: passHash,
      firstName: "Marisamy",
      lastName: "Sundaram",
      role: "user",
      emailVerified: true,
      adminApproved: true,
      suspended: false,
      kycStatus: "approved",
      createdAt: new Date(),
      updatedAt: new Date()
    };

    await db.collection("users").updateOne(
      { _id: demoUserId },
      { $set: demoUser },
      { upsert: true }
    );

    // 3. Create Demo Client Account
    const demoAccount = {
      _id: new ObjectId("650000000000000000000002"),
      userId: demoUserId,
      accountId: "CB-8821-4091-7732",
      accountType: "checking",
      currency: "INR",
      balance: 830000,
      status: "active",
      createdAt: new Date(),
      updatedAt: new Date()
    };

    await db.collection("accounts").updateOne(
      { accountId: "CB-8821-4091-7732" },
      { $set: demoAccount },
      { upsert: true }
    );
    console.log("✅ Demo account set up: CB-8821-4091-7732 (INR 8,30,000.00)");

    // 4. Create Wire Transfers
    const wire1 = {
      _id: new ObjectId("650000000000000000000101"),
      userId: demoUserId,
      fromAccountId: "CB-8821-4091-7732",
      amount: 830000,
      currency: "INR",
      reason: "International Business Capital Transfer",
      bankDetails: {
        bankName: "HDFC Bank",
        holderName: "Marisamy Sundaram",
        accountNumber: "50100239115201",
        swiftCode: "HDFCINBB",
        ifscCode: "HDFC0000128"
      },
      status: "processing",
      requirement: {
        type: "Tax Clearance Certificate",
        amount: 25000,
        status: "pending",
        note: "Requirement validation required before releasing outward remittance."
      },
      createdAt: new Date(Date.now() - 3600000 * 48),
      updatedAt: new Date()
    };

    const wire2 = {
      _id: new ObjectId("650000000000000000000102"),
      userId: demoUserId,
      fromAccountId: "CB-8821-4091-7732",
      amount: 150000,
      currency: "INR",
      reason: "Vendor Remittance Payment",
      bankDetails: {
        bankName: "ICICI Bank",
        holderName: "Tech Solutions Pvt Ltd",
        accountNumber: "000405012399",
        swiftCode: "ICICINBB"
      },
      status: "completed",
      createdAt: new Date(Date.now() - 3600000 * 120),
      updatedAt: new Date()
    };

    await db.collection("external_transfers").updateOne(
      { _id: wire1._id },
      { $set: wire1 },
      { upsert: true }
    );
    await db.collection("external_transfers").updateOne(
      { _id: wire2._id },
      { $set: wire2 },
      { upsert: true }
    );

    // 5. Create Payment Settings Document
    await db.collection("settings").updateOne(
      { _id: "payment_methods" },
      {
        $set: {
          wire: {
            bankName: "CrownBridge Treasury Bank",
            accountName: "CrownBridge Custody LLC",
            accountNumber: "9901-2049-1102",
            swiftCode: "CBUS33XX",
            routingNumber: "021000021"
          },
          crypto: {
            usdtTrc20: "TX9K2m9qZ2vF1nLp8wE3R7tY4uI6oP1aS2d",
            btc: "bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh"
          }
        }
      },
      { upsert: true }
    );

    console.log("✅ Seed complete! All initial collections populated.");
  } catch (e) {
    console.error("❌ Seed error:", e.message);
  } finally {
    await client.close();
  }
}

seed();
