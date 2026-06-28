import 'dotenv/config';

const apiKey = process.env.RESEND_API_KEY;
if (!apiKey) {
  console.error('RESEND_API_KEY missing');
  process.exit(1);
}

const res = await fetch('https://api.resend.com/emails', {
  headers: { Authorization: `Bearer ${apiKey}` },
});
const data = await res.json();
console.log(JSON.stringify(data, null, 2));
