const files = [
  '../api/_lib/mongodb.js',
  '../api/_lib/auth.js',
  '../api/_lib/cloudinary.js',
  '../api/_lib/email.js',
  '../api/_lib/emailTemplates/passwordChanged.js',
  '../api/_lib/emailTemplates/emailVerification.js',
  '../api/_lib/emailTemplates/_base.js',
];

import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '..', '.env.local') });

for (const f of files) {
  try {
    await import(f);
    console.log('✅', f);
  } catch (err) {
    console.log('❌', f);
    console.log('   ', err.message);
  }
}
