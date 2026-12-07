// api/_lib/email.js
import { Resend } from 'resend';

let _resendClient = null;
function getResendClient() {
  if (!process.env.RESEND_API_KEY) return null;
  if (!_resendClient) {
    _resendClient = new Resend(process.env.RESEND_API_KEY);
  }
  return _resendClient;
}

export const EMAIL_CONFIG = {
  fromName: 'Northvale Crest Capital',
  fromEmail: 'support@Northvale Crestpro.cc',
  replyTo: 'support@Northvale Crestpro.cc',
  appUrl: 'https://Northvale Crestpro.cc',
  brandAddress: '1 Wall Street, Suite 4200 · New York, NY 10005',
  brandYear: new Date().getFullYear(),
};

/**
 * Send an email via Resend.
 * Fails silently (logs error) so API endpoints don't break if email fails.
 */
export async function sendEmail({ to, subject, html, text }) {
  if (!process.env.RESEND_API_KEY) {
    console.warn('[email] RESEND_API_KEY missing — skipping send');
    return { skipped: true };
  }
  if (!to || !subject || !html) {
    console.warn('[email] missing required fields');
    return { error: 'missing fields' };
  }

  try {
    const resend = getResendClient();
    if (!resend) {
      console.warn('[email] RESEND_API_KEY missing — skipping email send');
      return { skipped: true };
    }
    const result = await resend.emails.send({
      from: `${EMAIL_CONFIG.fromName} <${EMAIL_CONFIG.fromEmail}>`,
      to: Array.isArray(to) ? to : [to],
      subject,
      html,
      text: text || stripHtml(html),
      reply_to: EMAIL_CONFIG.replyTo,
    });
    // Resend SDK returns { data, error } — error doesn't throw
    if (result?.error) {
      console.error('[email] Resend API error:', subject, '->', to);
      console.error('[email] error details:', JSON.stringify(result.error, null, 2));
      return { error: result.error.message || 'Resend rejected the email', details: result.error };
    }
    if (!result?.data?.id) {
      console.error('[email] no id returned:', subject, '->', to, 'raw:', JSON.stringify(result));
      return { error: 'No email ID returned from Resend' };
    }
    console.log('[email] sent:', subject, '->', to, 'id:', result.data.id);
    return { ok: true, id: result.data.id };
  } catch (err) {
    console.error('[email] send failed:', subject, err?.message || err);
    return { error: err?.message || 'send failed' };
  }
}

function stripHtml(html) {
  return String(html)
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Safe currency formatter for email content.
 */
export function formatMoney(amount, currency = 'USD') {
  const num = Number(amount) || 0;
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(num);
  } catch {
    return `${currency} ${num.toFixed(2)}`;
  }
}
