// scripts/send-test-email.js
// Test email sender — explicitly loads .env.local

import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Resolve project root + load .env.local explicitly
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '..');

const envResult = dotenv.config({ path: path.join(projectRoot, '.env.local') });

if (envResult.error) {
  console.error('❌ Could not load .env.local:', envResult.error.message);
  process.exit(1);
}

console.log('✅ Loaded .env.local');
console.log('   Keys found:', Object.keys(envResult.parsed || {}).join(', '));

if (!process.env.RESEND_API_KEY) {
  console.error('❌ RESEND_API_KEY still missing after load');
  console.error('   Check .env.local has: RESEND_API_KEY=re_xxx (no quotes, no spaces around =)');
  process.exit(1);
}

console.log('✅ RESEND_API_KEY loaded (starts with:', process.env.RESEND_API_KEY.slice(0, 8) + '...)');

// Dynamic imports AFTER env is loaded
const { sendEmail } = await import('../api/_lib/email.js');
const { welcomeEmail } = await import('../api/_lib/emailTemplates/welcome.js');
const { depositConfirmedEmail } = await import('../api/_lib/emailTemplates/depositConfirmed.js');
const { kycApprovedEmail } = await import('../api/_lib/emailTemplates/kycApproved.js');
const { transferSentEmail } = await import('../api/_lib/emailTemplates/transferSent.js');

const RECIPIENT = process.env.TEST_TO || 'kelvinreqp@gmail.com';
const mode = process.argv[2] || 'welcome';

console.log(`\n📧 Sending "${mode}" email to ${RECIPIENT}...`);

let payload;

switch (mode) {
  case 'welcome': {
    const tpl = welcomeEmail({
      name: 'Kelvin Test',
      accountId: 'CB-TEST-9X4K-Q7L2',
    });
    payload = { to: RECIPIENT, subject: tpl.subject, html: tpl.html };
    break;
  }
  case 'deposit': {
    const tpl = depositConfirmedEmail({
      name: 'Kelvin Test',
      amount: 5000,
      currency: 'USD',
      newBalance: 12500,
      method: 'Bank Wire',
      reference: 'DEP-TEST-001',
    });
    payload = { to: RECIPIENT, subject: tpl.subject, html: tpl.html };
    break;
  }
  case 'kyc-approved': {
    const tpl = kycApprovedEmail({ name: 'Kelvin Test' });
    payload = { to: RECIPIENT, subject: tpl.subject, html: tpl.html };
    break;
  }
  case 'transfer': {
    const tpl = transferSentEmail({
      name: 'Kelvin Test',
      amount: 250,
      currency: 'USD',
      recipientName: 'Sarah Johnson',
      recipientAccountId: 'CB-7K2L-MX4P-Q9R8',
      newBalance: 9750,
      note: 'Lunch + coffee',
    });
    payload = { to: RECIPIENT, subject: tpl.subject, html: tpl.html };
    break;
  }
  case 'plain': {
    payload = {
      to: RECIPIENT,
      subject: '✅ CrownBridge Pro — Test Email',
      html: `
        <div style="font-family:Arial,sans-serif;max-width:560px;margin:32px auto;padding:24px;color:#0a1226;">
          <h2 style="margin:0 0 12px 0;">Hello from CrownBridge Pro 👋</h2>
          <p>This is a plain test email sent at <strong>${new Date().toISOString()}</strong>.</p>
          <p>If you're reading this, your Resend integration is working perfectly. 🎉</p>
          <hr style="border:none;border-top:1px solid #eee;margin:24px 0;">
          <p style="font-size:12px;color:#888;">Sent from scripts/send-test-email.js</p>
        </div>
      `,
    };
    break;
  }
  default:
    console.error('❌ Unknown mode:', mode);
    console.error('   Available: welcome | deposit | kyc-approved | transfer | plain');
    process.exit(1);
}

const result = await sendEmail(payload);

if (result?.ok) {
  console.log('✅ Sent! Resend ID:', result.id);
  console.log('   Check inbox (and spam folder) for:', RECIPIENT);
} else if (result?.skipped) {
  console.error('⚠ Skipped — sendEmail says key missing (something is off)');
  process.exit(1);
} else {
  console.error('❌ Send failed:', result?.error);
  process.exit(1);
}
