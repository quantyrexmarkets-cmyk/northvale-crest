const email = process.argv[2];
if (!email) {
  console.error('Usage: node scripts/test-forgot-password.js <email>');
  process.exit(1);
}

const res = await fetch('https://crownbridgepro.cc/api/auth/me?action=forgot-password', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email }),
});

console.log('Status:', res.status);
const text = await res.text();
console.log('Body:', text);
