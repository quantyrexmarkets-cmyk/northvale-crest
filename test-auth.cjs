const { MongoClient } = require('mongodb');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

// Read .env.local or fallback to standard env vars
let uri = process.env.MONGODB_URI;
if (fs.existsSync('.env.local')) {
  const envContent = fs.readFileSync('.env.local', 'utf8');
  for (const line of envContent.split('\n')) {
    const trimmed = line.trim();
    if (trimmed.startsWith('MONGODB_URI=')) {
      uri = trimmed.substring('MONGODB_URI='.length).replace(/["']/g, '').trim();
    }
  }
}

console.log('========================================');
console.log(' NORTHVALE CREST AUTH DIAGNOSTIC TOOL ');
console.log('========================================');

if (!uri) {
  console.error('[FAIL] MONGODB_URI is not set in .env.local or environment!');
  process.exit(1);
}

// Masked URI display
const maskedUri = uri.replace(/:([^:@]+)@/, ':****@');
console.log(`Testing MongoDB URI: ${maskedUri}`);

async function run() {
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 });
  try {
    console.log('Connecting to MongoDB Atlas...');
    await client.connect();
    console.log('[SUCCESS] Connected to MongoDB Atlas successfully!\n');

    const db = client.db('northvalecrest');
    const usersCol = db.collection('users');

    const totalUsers = await usersCol.countDocuments();
    console.log(`Total users in northvalecrest.users collection: ${totalUsers}`);

    if (totalUsers === 0) {
      console.warn('[WARNING] The users collection is EMPTY! Database needs to be re-seeded.');
      await client.close();
      return;
    }

    // List all users in DB
    const allUsers = await usersCol.find({}, { projection: { password: 0 } }).toArray();
    console.log('\nFound users:');
    allUsers.forEach((u, i) => {
      console.log(` ${i + 1}. Name: ${u.firstName || ''} ${u.lastName || ''}`);
      console.log(`    Email: ${u.email}`);
      console.log(`    Account Number: ${u.accountNumber || 'N/A'}`);
      console.log(`    Role: ${u.role || 'client'}`);
      console.log(`    Status: ${u.status || 'active'}`);
    });

    // Test client login query
    console.log('\n--- Testing Client Login Query ---');
    const testId = 'NC-4920-8812-3301';
    const testPass = 'Password123!';

    const user = await usersCol.findOne({
      $or: [
        { accountNumber: testId },
        { email: 'client@northvalecrest.com' },
        { accountNumber: { $regex: new RegExp(`^${testId}$`, 'i') } }
      ]
    });

    if (!user) {
      console.error(`[FAIL] Could not find user with ID "${testId}" or "client@northvalecrest.com"`);
    } else {
      console.log(`[PASS] Found account: ${user.accountNumber} (${user.email})`);
      
      const passValid = await bcrypt.compare(testPass, user.password);
      if (passValid) {
        console.log(`[PASS] Password "${testPass}" is VALID!`);
      } else {
        console.error(`[FAIL] Password comparison failed against stored hash!`);
      }
    }

  } catch (err) {
    console.error('\n[DATABASE ERROR]:', err.message);
  } finally {
    await client.close();
    console.log('\n========================================');
  }
}

run();
