import { baseLayout } from './_base.js';
import { EMAIL_CONFIG } from '../email.js';

export function passwordResetCodeEmail({ name, code, ip, userAgent }) {
  const firstName = (name || 'there').split(' ')[0];
  const safeIp = ip || 'unknown';
  const safeUa = userAgent || 'unknown device';

  const body = `
    <tr>
      <td style="padding:32px 32px 8px 32px; font-family:Montserrat,Arial,sans-serif; color:#0a1226;">
        <p style="margin:0 0 18px 0; font-size:14px; font-weight:300; line-height:1.6;">Hi ${firstName},</p>
        <p style="margin:0 0 24px 0; font-size:14px; font-weight:300; line-height:1.6;">
          We received a request to reset the password on your CrownBridge Pro account. Use the verification code below to continue.
        </p>
      </td>
    </tr>
    <tr>
      <td align="center" style="padding:8px 32px 24px 32px;">
        <div style="display:inline-block; background:#faf8f3; border:1px solid #0a1226; border-radius:6px; padding:18px 28px;">
          <div style="font-family:Montserrat,Arial,sans-serif; font-size:11px; color:#0a1226; opacity:0.55; letter-spacing:0.25em; text-transform:uppercase; font-weight:600; margin-bottom:8px;">
            Reset Code
          </div>
          <div style="font-family:Montserrat,Arial,sans-serif; font-size:34px; font-weight:300; color:#0a1226; letter-spacing:0.4em;">
            ${code}
          </div>
        </div>
      </td>
    </tr>
    <tr>
      <td style="padding:0 32px 28px 32px; font-family:Montserrat,Arial,sans-serif; color:#0a1226;">
        <p style="margin:0 0 18px 0; font-size:12px; font-weight:300; line-height:1.6; opacity:0.75;">
          This code expires in <strong style="font-weight:600;">15 minutes</strong>. Do not share it with anyone — CrownBridge Pro will never ask for it.
        </p>
        <div style="border-top:1px solid rgba(10,18,38,0.08); padding-top:16px; margin-top:8px;">
          <p style="margin:0 0 4px 0; font-size:11px; font-weight:300; line-height:1.6; opacity:0.6;">
            <strong style="font-weight:600;">Request details</strong>
          </p>
          <p style="margin:0; font-size:11px; font-weight:300; line-height:1.7; opacity:0.6;">
            IP address: ${safeIp}<br>
            Device: ${safeUa}<br>
            Time: ${new Date().toUTCString()}
          </p>
        </div>
        <p style="margin:18px 0 0 0; font-size:11px; font-weight:300; line-height:1.6; opacity:0.6;">
          If you did not request this reset, you can safely ignore this email — your password will remain unchanged. If you continue to receive these emails, contact support at ${EMAIL_CONFIG.replyTo}.
        </p>
      </td>
    </tr>
  `;

  return {
    subject: `Your password reset code: ${code}`,
    html: baseLayout({
      title: 'Reset your password',
      preheader: `Your CrownBridge Pro password reset code is ${code}`,
      heroLabel: 'Password Reset',
      heroStatus: 'info',
      bodyHtml: body,
    }),
  };
}
