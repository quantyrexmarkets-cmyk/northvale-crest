import { baseLayout } from './_base.js';
import { EMAIL_CONFIG } from '../email.js';

export function loginCodeEmail({ firstName, code, ip, userAgent }) {
  const safeName = firstName || 'there';
  const safeIp = ip || 'unknown';
  const safeUa = userAgent || 'unknown device';

  const intro = `
    Hi ${safeName}, we received a sign-in request to your Northvale Crest Capital account. Use the verification code below to complete sign-in.
    <div style="margin:28px 0 8px 0;text-align:center;">
      <div style="display:inline-block;background:#faf8f3;border:1px solid #0a1226;border-radius:6px;padding:18px 28px;">
        <div style="font-family:Montserrat,Arial,sans-serif;font-size:11px;color:#0a1226;opacity:0.55;letter-spacing:0.25em;text-transform:uppercase;font-weight:600;margin-bottom:8px;">Verification Code</div>
        <div style="font-family:Montserrat,Arial,sans-serif;font-size:34px;font-weight:300;color:#0a1226;letter-spacing:0.4em;">${code}</div>
      </div>
    </div>
    <span style="display:block;margin-top:18px;font-size:12px;color:#3c4043;opacity:0.75;">This code expires in <strong>10 minutes</strong>. Do not share it with anyone — Northvale Crest Capital will never ask for it.</span>
  `;

  return {
    subject: `Your sign-in code: ${code}`,
    html: baseLayout({
      title: 'Your sign-in code',
      preheader: `Your Northvale Crest Capital verification code is ${code}`,
      status: 'security',
      intro,
      infoRows: [
        { label: 'When', value: new Date().toUTCString() },
        { label: 'IP Address', value: `<span style="font-family:'SF Mono',Menlo,monospace;font-size:12px;">${safeIp}</span>` },
        { label: 'Device', value: `<span style="font-size:11px;color:#7a808a;">${safeUa}</span>` },
      ],
      ctaLabel: 'Open Dashboard',
      ctaUrl: `${EMAIL_CONFIG.appUrl}/dashboard`,
      footerNote: `If you did not request this code, your password may be compromised. Please change your password immediately and contact ${EMAIL_CONFIG.replyTo}.`,
    }),
  };
}
