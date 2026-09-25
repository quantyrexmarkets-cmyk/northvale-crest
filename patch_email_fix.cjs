const fs = require('fs');
const path = require('path');

const filePath = path.join(process.cwd(), 'api/_lib/email.js');
let code = fs.readFileSync(filePath, 'utf8');

// Replace top-level instantiation
code = code.replace(
  'const resend = new Resend(process.env.RESEND_API_KEY);',
  `let _resendClient = null;
function getResendClient() {
  if (!process.env.RESEND_API_KEY) return null;
  if (!_resendClient) {
    _resendClient = new Resend(process.env.RESEND_API_KEY);
  }
  return _resendClient;
}`
);

// Replace resend.emails.send with getResendClient().emails.send
code = code.replace(
  'const result = await resend.emails.send({',
  `const resend = getResendClient();
    if (!resend) {
      console.warn('[email] RESEND_API_KEY missing — skipping email send');
      return { skipped: true };
    }
    const result = await resend.emails.send({`
);

fs.writeFileSync(filePath, code, 'utf8');
console.log("Successfully patched api/_lib/email.js with safe lazy Resend initialization!");
