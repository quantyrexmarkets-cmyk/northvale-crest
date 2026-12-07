import { baseLayout } from "./_base.js";
import { EMAIL_CONFIG } from "../email.js";

export function twoFactorChangedEmail({ firstName, enabled }) {
  const safeName = firstName || "there";
  const action = enabled ? "enabled" : "disabled";
  const heroStatus = enabled ? "success" : "info";
  const heroLabel = enabled ? "2FA Enabled" : "2FA Disabled";

  const body = `
    <tr>
      <td style="padding:32px 32px 24px 32px; font-family:Montserrat,Arial,sans-serif; color:#0a1226;">
        <p style="margin:0 0 18px 0; font-size:14px; font-weight:300; line-height:1.6;">Hi ${safeName},</p>
        <p style="margin:0 0 18px 0; font-size:14px; font-weight:300; line-height:1.6;">
          Two-factor authentication has been <strong style="font-weight:600;">${action}</strong> on your Northvale Crest Capital account.
        </p>
        ${enabled ? `
        <p style="margin:0 0 18px 0; font-size:13px; font-weight:300; line-height:1.7; opacity:0.8;">
          From now on, every sign-in will require a 6-digit verification code sent to this email address. This adds an extra layer of security against unauthorised access.
        </p>` : `
        <p style="margin:0 0 18px 0; font-size:13px; font-weight:300; line-height:1.7; opacity:0.8;">
          Sign-ins will no longer require an email verification code. We recommend keeping 2FA enabled for the highest level of account security.
        </p>`}
        <p style="margin:16px 0 0 0; font-size:11px; font-weight:300; line-height:1.6; opacity:0.6;">
          If you did not make this change, contact support immediately at ${EMAIL_CONFIG.replyTo}.
        </p>
      </td>
    </tr>
  `;

  return baseLayout({
    title: `Two-factor authentication ${action}`,
    preheader: `2FA was ${action} on your account`,
    heroLabel,
    heroStatus,
    bodyHtml: body,
  });
}
