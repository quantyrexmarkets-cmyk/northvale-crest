// scripts/migrate-grandfather-users.js
// One-time migration: mark all existing users as emailVerified + adminApproved
// so the new login guards don't lock anyone out.
//
// Run ONCE after deploy. Safe to run multiple times (idempotent).

import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '..');
dotenv.config({ path: path.join(projectRoot, '.env.local') });

if (!process.env.MONGODB_URI) {
  console.error('❌ MONGODB_URI missing from .env.local');
  process.exit(1);
}

const { MongoClient } = await import('mongodb');

const client = new MongoClient(process.env.MONGODB_URI);
await client.connect();
const db = client.db('crownbridge');

console.log('🔍 Checking existing users...');

const usersCol = db.collection('users');
const totalUsers = await usersCol.countDocuments({});
console.log(`   Found ${totalUsers} total users`);

// Mark all users without emailVerified field as verified + approved
const result = await usersCol.updateMany(
  {
    $or: [
      { emailVerified: { $exists: false } },
      { emailVerified: null },
    ],
  },
  {
    $set: {
      emailVerified: true,
      emailVerifiedAt: new Date(),
      adminApproved: true,
      adminApprovedAt: new Date(),
      grandfathered: true,
      updatedAt: new Date(),
    },
  }
);

console.log(`✅ Grandfathered ${result.modifiedCount} existing users`);

// Also ensure the hardcoded admin email is always verified + approved
const ADMIN_EMAIL = "crownbridgestratabank@gmail.com";
const adminResult = await usersCol.updateOne(
  { email: ADMIN_EMAIL },
  {
    $set: {
      emailVerified: true,
      adminApproved: true,
      role: "admin",
      updatedAt: new Date(),
    },
  }
);
console.log(`✅ Admin account ensured (${adminResult.modifiedCount} updated)`);

await client.close();
console.log('🎉 Migration complete');
