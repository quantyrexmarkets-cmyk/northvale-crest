import { MongoClient } from "mongodb";
import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

const client = new MongoClient(process.env.MONGODB_URI);

async function run() {
  try {
    await client.connect();
    const db = client.db("crownbridge");
    const banks = db.collection("linked_banks");

    const all = await banks.find({}).toArray();
    let migrated = 0;

    for (const b of all) {
      if (b.bankCode) continue; // already migrated
      let update = {};
      if (b.ifsc) {
        update.bankCode = b.ifsc;
        update.bankCodeType = "IFSC";
      } else if (b.routingNumber) {
        update.bankCode = b.routingNumber;
        update.bankCodeType = "Routing";
      } else {
        update.bankCode = null;
        update.bankCodeType = null;
      }
      await banks.updateOne({ _id: b._id }, { $set: update });
      migrated++;
    }

    console.log(`✅ Migrated ${migrated} of ${all.length} bank records`);
  } catch (err) {
    console.error("❌ Error:", err.message);
  } finally {
    await client.close();
  }
}

run();
