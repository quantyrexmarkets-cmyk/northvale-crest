// api/_lib/emailTemplates/_base.js
// Google-style minimalist email layout for CrownBridge Pro.
import { EMAIL_CONFIG } from '../email.js';

/**
 * Clean, generous, lots of whitespace. Looks like a personal letter, not a marketing blast.
 *
 * Inputs:
 *  - preheader: hidden inbox preview text
 *  - userEmail: shown top-right under brand (like Google's pattern)
 *  - heroIcon: large emoji or single character (gold)
 *  - title: bold large heading
 *  - body: array of paragraphs (HTML allowed inside)
 *  - infoRows: optional [{label,value}] details table
 *  - ctaLabel + ctaUrl: optional subtle CTA
 *  - showCta: default true
 */
export function baseLayout({
  preheader = '',
  userEmail = '',
  heroIcon = '✦',
  title = '',
  intro = '',
  body = [],
  infoRows = [],
  ctaLabel = 'Open dashboard',
  ctaUrl = EMAIL_CONFIG.appUrl + '/dashboard',
  showCta = true,
  footerNote = '',
}) {
  // Build body paragraphs (supports either intro or body array)
  const paragraphs = body.length
    ? body
    : (intro ? [intro] : []);

  const bodyHtml = paragraphs.map(p => `
    <p style="margin:0 0 18px 0;font-family:Montserrat,Arial,sans-serif;font-size:15px;line-height:1.7;color:#202124;">
      ${p}
    </p>
  `).join('');

  // Info rows — clean table, no boxed background
  const rowsHtml = infoRows.length ? `
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="margin:24px 0 8px 0;">
      ${infoRows.map(r => `
        <tr>
          <td style="padding:10px 0;border-bottom:1px solid #ecebe9;font-family:Montserrat,Arial,sans-serif;font-size:13px;color:#5f6368;">${escape(r.label)}</td>
          <td align="right" style="padding:10px 0;border-bottom:1px solid #ecebe9;font-family:Montserrat,Arial,sans-serif;font-size:14px;color:#202124;font-weight:600;">${r.value}</td>
        </tr>
      `).join('')}
    </table>
  ` : '';

  const ctaHtml = showCta && ctaUrl ? `
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:28px 0 8px 0;">
      <tr>
        <td style="border:1px solid #0a1226;border-radius:6px;">
          <a href="${ctaUrl}" target="_blank" style="display:inline-block;padding:11px 22px;font-family:Montserrat,Arial,sans-serif;font-size:14px;font-weight:600;color:#0a1226;text-decoration:none;letter-spacing:.2px;">
            ${escape(ctaLabel)}
          </a>
        </td>
      </tr>
    </table>
  ` : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light only">
<meta name="supported-color-schemes" content="light">
<title>CrownBridge Pro</title>
</head>
<body style="margin:0;padding:0;background:#ffffff;font-family:Montserrat,Arial,sans-serif;-webkit-text-size-adjust:100%;">
<div style="display:none;font-size:1px;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;mso-hide:all;">
  ${escape(preheader)}
</div>

<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background:#ffffff;">
  <tr>
    <td align="center" style="padding:32px 16px;">

      <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="max-width:560px;">

        <!-- Brand header strip -->
        <tr>
          <td style="padding:18px 24px;background:#f7f5ef;border-radius:8px;">
            <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
              <tr>
                <td style="font-family:Montserrat,Arial,sans-serif;font-size:18px;font-weight:700;color:#0a1226;letter-spacing:.3px;">
                  Crown<span style="color:#c9a227;">Bridge</span> Pro
                </td>
                ${userEmail ? `
                <td align="right" style="font-family:Montserrat,Arial,sans-serif;font-size:13px;color:#5f6368;">
                  ${escape(userEmail)}
                </td>` : ''}
              </tr>
            </table>
          </td>
        </tr>

        <!-- Hero icon -->
        <tr>
          <td align="center" style="padding:48px 24px 8px 24px;">
            <div style="font-size:56px;line-height:1;color:#c9a227;">${heroIcon}</div>
          </td>
        </tr>

        <!-- Title -->
        <tr>
          <td align="center" style="padding:24px 24px 0 24px;">
            <h1 style="margin:0;font-family:Montserrat,Arial,sans-serif;font-size:24px;font-weight:600;color:#0a1226;line-height:1.35;letter-spacing:-.2px;">
              ${escape(title)}
            </h1>
          </td>
        </tr>

        <!-- Body -->
        <tr>
          <td style="padding:32px 24px 0 24px;">
            ${bodyHtml}
            ${rowsHtml}
            ${ctaHtml}
            ${footerNote ? `<p style="margin:24px 0 0 0;font-family:Montserrat,Arial,sans-serif;font-size:13px;line-height:1.6;color:#5f6368;">${footerNote}</p>` : ''}
          </td>
        </tr>

        <!-- Divider -->
        <tr>
          <td style="padding:40px 24px 0 24px;">
            <div style="border-top:1px solid #ecebe9;"></div>
          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td style="padding:20px 24px 8px 24px;text-align:left;">
            <p style="margin:0 0 6px 0;font-family:Montserrat,Arial,sans-serif;font-size:12px;line-height:1.6;color:#5f6368;">
              You received this email because of activity on your CrownBridge Pro account.
            </p>
            <p style="margin:0;font-family:Montserrat,Arial,sans-serif;font-size:12px;line-height:1.6;color:#5f6368;">
              © ${EMAIL_CONFIG.brandYear} CrownBridge Pro · ${escape(EMAIL_CONFIG.brandAddress)}
            </p>
            <p style="margin:8px 0 0 0;font-family:Montserrat,Arial,sans-serif;font-size:12px;line-height:1.6;color:#5f6368;">
              <a href="${EMAIL_CONFIG.appUrl}" style="color:#5f6368;text-decoration:underline;">crownbridgepro.cc</a>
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
