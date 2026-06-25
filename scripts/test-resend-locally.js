import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '..', '.env.local') });

const { getDb } = await import('../api/_lib/mongodb.js');

const email = process.argv[2] || 'kelvinreqp@gmail.com';

try {
  console.log('🔍 Looking up:', email);
  const db = await getDb();
  const users = db.collection('users');

  const user = await users.findOne({ email: String(email).toLowerCase().trim() });

  if (!user) {
    console.log('❌ User not found');
    process.exit(1);
  }

  console.log('✅ User found:');
  console.log('   id:', user._id.toString());
  console.log('   email:', user.email);
  console.log('   emailVerified:', user.emailVerified);
  console.log('   emailVerificationCode:', user.emailVerificationCode);
  console.log('   emailVerificationExpires:', user.emailVerificationExpires);
  console.log('   adminApproved:', user.adminApproved);
  console.log('   role:', user.role);
  console.log('   firstName:', user.firstName);
  console.log('   lastName:', user.lastName);

  process.exit(0);
} catch (err) {
  console.error('💥', err.message);
  console.error(err.stack);
  process.exit(1);
}
