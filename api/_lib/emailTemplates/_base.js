// api/_lib/emailTemplates/_base.js
import { EMAIL_CONFIG } from '../email.js';

/**
 * Premium CrownBridge email layout.
 * Mobile-responsive, table-based for max client compatibility.
 *
 * Inputs:
 *  - preheader: short hidden preview text
 *  - heroIcon: emoji or text (e.g. '✅', '💰', '🔔')
 *  - heroBg: hex bg for the icon circle (default navy)
 *  - title: big heading
 *  - intro: paragraph under title (may include <strong>)
 *  - infoRows: [{label, value}] info card rows (optional)
 *  - ctaLabel + ctaUrl: gold button (optional)
 *  - footerNote: small note above legal footer (optional)
 */
export function baseLayout({
  preheader = '',
  heroIcon = '🔔',
  heroBg = '#0a1226',
  title = '',
  intro = '',
  infoRows = [],
  ctaLabel = 'Go to Dashboard',
  ctaUrl = EMAIL_CONFIG.appUrl + '/dashboard',
  showCta = true,
  footerNote = '',
}) {
  const rowsHtml = infoRows.length
    ? `
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="margin:24px 0 8px 0;background:#faf8f3;border:1px solid #e8e2d4;border-radius:10px;">
      <tr><td style="padding:8px 18px;">
        ${infoRows.map((r, i) => `
          <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="border-bottom:${i === infoRows.length - 1 ? 'none' : '1px solid #ece6d6'};">
            <tr>
              <td style="padding:12px 0;font-family:Montserrat,Arial,sans-serif;font-size:13px;color:#7a6f54;letter-spacing:.4px;text-transform:uppercase;">${escape(r.label)}</td>
              <td align="right" style="padding:12px 0;font-family:Montserrat,Arial,sans-serif;font-size:14px;color:#0a1226;font-weight:600;">${r.value /* allow inline HTML for emphasis */}</td>
            </tr>
          </table>
        `).join('')}
      </td></tr>
    </table>` : '';

  const ctaHtml = showCta && ctaUrl ? `
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin:28px auto 8px auto;">
      <tr>
        <td align="center" style="border-radius:8px;background:#c9a227;">
          <a href="${ctaUrl}" target="_blank" style="display:inline-block;padding:14px 32px;font-family:Montserrat,Arial,sans-serif;font-size:14px;font-weight:700;color:#0a1226;text-decoration:none;letter-spacing:.5px;border-radius:8px;">
            ${escape(ctaLabel)}
          </a>
        </td>
      </tr>
    </table>` : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light only">
<meta name="supported-color-schemes" content="light">
<title>CrownBridge Pro</title>
</head>
<body style="margin:0;padding:0;background:#f3efe6;font-family:Montserrat,Arial,sans-serif;-webkit-text-size-adjust:100%;">
<div style="display:none;font-size:1px;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;mso-hide:all;">
  ${escape(preheader)}
</div>

<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background:#f3efe6;padding:24px 12px;">
  <tr>
    <td align="center">

      <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="max-width:560px;background:#ffffff;border-radius:14px;overflow:hidden;box-shadow:0 4px 24px rgba(10,18,38,0.08);">

        <!-- Header -->
        <tr>
          <td style="background:#0a1226;padding:22px 28px;">
            <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
              <tr>
                <td style="font-family:Montserrat,Arial,sans-serif;font-size:18px;font-weight:700;color:#ffffff;letter-spacing:.5px;">
                  Crown<span style="color:#c9a227;">Bridge</span> Pro
                </td>
                <td align="right" style="font-family:Montserrat,Arial,sans-serif;font-size:10px;color:#9aa3b8;letter-spacing:1.5px;text-transform:uppercase;">
                  Private Banking
                </td>
              </tr>
            </table>
          </td>
        </tr>

        <!-- Hero -->
        <tr>
          <td align="center" style="padding:36px 28px 8px 28px;">
            <table role="presentation" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td align="center" style="width:72px;height:72px;background:${heroBg};border-radius:50%;font-size:32px;line-height:72px;color:#ffffff;">
                  ${heroIcon}
                </td>
              </tr>
            </table>
          </td>
        </tr>

        <!-- Body -->
        <tr>
          <td style="padding:18px 32px 8px 32px;">
            <h1 style="margin:0 0 12px 0;font-family:Montserrat,Arial,sans-serif;font-size:22px;font-weight:700;color:#0a1226;text-align:center;line-height:1.3;">
              ${escape(title)}
            </h1>
            <p style="margin:0;font-family:Montserrat,Arial,sans-serif;font-size:14px;line-height:1.65;color:#3d4458;text-align:center;">
              ${intro /* allow inline HTML */}
            </p>
            ${rowsHtml}
            ${ctaHtml}
            ${footerNote ? `<p style="margin:18px 0 0 0;font-family:Montserrat,Arial,sans-serif;font-size:12px;line-height:1.6;color:#7a6f54;text-align:center;">${footerNote}</p>` : ''}
          </td>
        </tr>

        <!-- Spacer -->
        <tr><td style="height:24px;line-height:24px;">&nbsp;</td></tr>

        <!-- Footer -->
        <tr>
          <td style="background:#0a1226;padding:22px 28px;text-align:center;">
            <p style="margin:0 0 6px 0;font-family:Montserrat,Arial,sans-serif;font-size:11px;color:#9aa3b8;letter-spacing:.3px;">
              CrownBridge Pro · ${escape(EMAIL_CONFIG.brandAddress)}
            </p>
            <p style="margin:0 0 10px 0;font-family:Montserrat,Arial,sans-serif;font-size:11px;color:#6b748a;">
              © ${EMAIL_CONFIG.brandYear} CrownBridge Pro. All rights reserved.
            </p>
            <p style="margin:0;font-family:Montserrat,Arial,sans-serif;font-size:10px;color:#6b748a;line-height:1.5;">
              You received this email because of activity on your CrownBridge Pro account.<br>
              Questions? Reply to this email or visit
              <a href="${EMAIL_CONFIG.appUrl}" style="color:#c9a227;text-decoration:none;">crownbridgepro.cc</a>
            </p>
          </td>
        </tr>

      </table>

    </td>
  </tr>
</table>
</body>
</html>`;
}

function escape(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
