// api/_lib/emailTemplates/_base.js
// Spaceship-style header: white bank icon + hosted wordmark image
import { EMAIL_CONFIG } from '../email.js';

const STATUS_STYLES = {
  success:  { bannerBg: '#16a34a', titleColor: '#ffffff' },
  pending:  { bannerBg: '#d97706', titleColor: '#ffffff' },
  failed:   { bannerBg: '#dc2626', titleColor: '#ffffff' },
  rejected: { bannerBg: '#dc2626', titleColor: '#ffffff' },
  security: { bannerBg: '#0a1226', titleColor: '#ffffff' },
  info:     { bannerBg: '#0a1226', titleColor: '#ffffff' },
};

const BRAND_GOLD = '#c9a227';
const BRAND_NAVY = '#0a1226';

const BANK_ICON_URL = 'https://api.iconify.design/lucide/landmark.svg?color=%23ffffff&width=56&height=56';
const USER_ICON_URL = 'https://api.iconify.design/lucide/user.svg?color=%230a1226&width=20&height=20';
const WORDMARK_URL  = 'https://res.cloudinary.com/dxsu7nvey/image/upload/v1782325770/Northvale Crest/brand/wordmark-navy.png';

export function baseLayout({
  preheader = '',
  status = 'info',
  title = '',
  intro = '',
  body = [],
  infoRows = [],
  ctaLabel = 'Open dashboard',
  ctaUrl = EMAIL_CONFIG.appUrl + '/dashboard',
  showCta = true,
  footerNote = '',
  userEmail = '',
  icon, heroIcon, heroBg, labelOverride,
}) {
  const s = STATUS_STYLES[status] || STATUS_STYLES.info;

  const FONT = "'Montserrat', 'Helvetica Neue', Helvetica, Arial, sans-serif";

  const paragraphs = body.length ? body : (intro ? [intro] : []);
  const bodyHtml = paragraphs.map(p => `
    <p style="margin:0 0 16px 0;font-family:${FONT};font-size:14px;line-height:1.7;color:#3c4043;font-weight:300;">
      ${p}
    </p>
  `).join('');

  const rowsHtml = infoRows.length ? `
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="margin:24px 0 8px 0;">
      ${infoRows.map(r => `
        <tr>
          <td style="padding:11px 0;border-bottom:1px solid #ecebe9;font-family:${FONT};font-size:12px;color:#7a808a;font-weight:300;letter-spacing:.3px;">${escape(r.label)}</td>
          <td align="right" style="padding:11px 0;border-bottom:1px solid #ecebe9;font-family:${FONT};font-size:13px;color:#202124;font-weight:400;">${r.value}</td>
        </tr>
      `).join('')}
    </table>
  ` : '';

  const ctaHtml = showCta && ctaUrl ? `
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:28px 0 8px 0;">
      <tr>
        <td style="border:1px solid ${BRAND_NAVY};border-radius:6px;">
          <a href="${ctaUrl}" target="_blank" style="display:inline-block;padding:10px 22px;font-family:${FONT};font-size:13px;font-weight:400;color:${BRAND_NAVY};text-decoration:none;letter-spacing:.3px;">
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
<title>Northvale Crest Capital</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Montserrat:ital,wght@0,100..900;1,100..900&display=swap" rel="stylesheet">
<style>
  @import url('https://fonts.googleapis.com/css2?family=Montserrat:ital,wght@0,100..900;1,100..900&display=swap');
  body, td, p, h1, h2, h3, a, span, div {
    font-family: ${FONT};
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }
</style>
</head>
<body style="margin:0;padding:0;background:#ffffff;font-family:${FONT};-webkit-text-size-adjust:100%;-webkit-font-smoothing:antialiased;">
<div style="display:none;font-size:1px;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;mso-hide:all;">
  ${escape(preheader)}
</div>

<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background:#ffffff;">
  <tr>
    <td align="center" style="padding:0;">

      <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="max-width:560px;">

        <!-- FULL-WIDTH GOLD HEADER BAR -->
        <tr>
          <td bgcolor="${BRAND_GOLD}" style="background:${BRAND_GOLD};background-color:${BRAND_GOLD};padding:16px 24px;">
            <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
              <tr>
                <td valign="middle" align="left">
                  <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                    <tr>
                      <!-- NC Monogram Circle Badge -->
                      <td valign="middle" style="padding-right:12px;">
                        <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                          <tr>
                            <td align="center" valign="middle" width="36" height="36" style="width:36px;height:36px;background-color:#0a1226;border-radius:50%;text-align:center;">
                              <span style="font-family:'Montserrat','Helvetica Neue',Helvetica,Arial,sans-serif;font-size:15px;font-weight:800;color:#FAF8F3;line-height:36px;letter-spacing:-0.5px;display:block;">NC</span>
                            </td>
                          </tr>
                        </table>
                      </td>
                      <!-- Wordmark Text -->
                      <td valign="middle">
                        <div style="font-family:'Montserrat','Helvetica Neue',Helvetica,Arial,sans-serif;font-size:16px;font-weight:800;color:#0a1226;line-height:1.1;letter-spacing:0.5px;text-transform:uppercase;">
                          NORTHVALE CREST
                        </div>
                        <div style="font-family:'Montserrat','Helvetica Neue',Helvetica,Arial,sans-serif;font-size:8px;font-weight:700;color:#0a1226;letter-spacing:2px;text-transform:uppercase;margin-top:2px;opacity:0.85;">
                          PRIVATE WEALTH CAPITAL
                        </div>
                      </td>
                    </tr>
                  </table>
                </td>
                <td valign="middle" align="right" style="font-family:'Montserrat','Helvetica Neue',Helvetica,Arial,sans-serif;font-size:10px;font-weight:600;color:#0a1226;letter-spacing:1px;text-transform:uppercase;">
                  PRIORITY SECURE
                </td>
              </tr>
            </table>
          </td>
        </tr>

        <!-- White gap -->
        <tr><td style="height:32px;line-height:32px;font-size:0;background:#ffffff;">&nbsp;</td></tr>

        <!-- SOLID COLORED HERO BANNER -->
        <tr>
          <td style="background:${s.bannerBg};padding:48px 24px;text-align:center;">
            <h1 style="margin:0;font-family:${FONT};font-size:30px;font-weight:200;color:${s.titleColor};line-height:1.3;letter-spacing:1.5px;">
              ${escape(title)}
            </h1>
          </td>
        </tr>

        <!-- Body -->
        <tr>
          <td style="padding:30px 24px 0 24px;">
            ${bodyHtml}
            ${rowsHtml}
            ${ctaHtml}
            ${footerNote ? `<p style="margin:22px 0 0 0;font-family:${FONT};font-size:12px;line-height:1.6;color:#7a808a;font-weight:300;">${footerNote}</p>` : ''}
          </td>
        </tr>

        <!-- Divider -->
        <tr>
          <td style="padding:36px 24px 0 24px;">
            <div style="border-top:1px solid #ecebe9;"></div>
          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td style="padding:18px 24px 24px 24px;text-align:left;">
            <p style="margin:0 0 5px 0;font-family:${FONT};font-size:11px;line-height:1.6;color:#7a808a;font-weight:300;">
              You received this email because of activity on your Northvale Crest Capital account.
            </p>
            <p style="margin:0;font-family:${FONT};font-size:11px;line-height:1.6;color:#7a808a;font-weight:300;">
              © ${EMAIL_CONFIG.brandYear} Northvale Crest Capital · ${escape(EMAIL_CONFIG.brandAddress)}
            </p>
            <p style="margin:6px 0 0 0;font-family:${FONT};font-size:11px;line-height:1.6;color:#7a808a;font-weight:300;">
              <a href="${EMAIL_CONFIG.appUrl}" style="color:#7a808a;text-decoration:underline;font-family:${FONT};font-weight:300;">Northvale Crestpro.cc</a>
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
