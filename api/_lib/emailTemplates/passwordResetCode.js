import { baseLayout } from './_base.js';
import { EMAIL_CONFIG } from '../email.js';

export function passwordResetCodeEmail({ name, code, ip, userAgent }) {
  const firstName = (name || 'there').split(' ')[0];
  const safeIp = ip || 'unknown';
  const safeUa = userAgent || 'unknown device';

  const intro = `
    Hi ${firstName}, we received a request to reset the password on your Northvale Crest Capital account. Use the verification code below to continue.
    <div style="margin:28px 0 8px 0;text-align:center;">
      <div style="display:inline-block;background:#faf8f3;border:1px solid #0a1226;border-radius:6px;padding:18px 28px;">
        <div style="font-family:Montserrat,Arial,sans-serif;font-size:11px;color:#0a1226;opacity:0.55;letter-spacing:0.25em;text-transform:uppercase;font-weight:600;margin-bottom:8px;">Reset Code</div>
        <div style="font-family:Montserrat,Arial,sans-serif;font-size:34px;font-weight:300;color:#0a1226;letter-spacing:0.4em;">${code}</div>
      </div>
    </div>
    <span style="display:block;margin-top:18px;font-size:12px;color:#3c4043;opacity:0.75;">This code expires in <strong>15 minutes</strong>. Do not share it with anyone — Northvale Crest Capital will never ask for it.</span>
  `;

  return {
    subject: `Your password reset code: ${code}`,
    html: baseLayout({
      title: 'Reset your password',
      preheader: `Your Northvale Crest Capital password reset code is ${code}`,
      status: 'security',
      intro,
      infoRows: [
        { label: 'When', value: new Date().toUTCString() },
        { label: 'IP Address', value: `<span style="font-family:'SF Mono',Menlo,monospace;font-size:12px;">${safeIp}</span>` },
        { label: 'Device', value: `<span style="font-size:11px;color:#7a808a;">${safeUa}</span>` },
      ],
      ctaLabel: 'Open Sign-In Page',
      ctaUrl: `${EMAIL_CONFIG.appUrl}/forgot-password`,
      footerNote: `If you did not request this reset, you can safely ignore this email — your password will remain unchanged. If you continue to receive these emails, contact ${EMAIL_CONFIG.replyTo}.`,
    }),
  };
}
