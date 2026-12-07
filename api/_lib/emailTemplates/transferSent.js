import { baseLayout } from './_base.js';
import { EMAIL_CONFIG, formatMoney } from '../email.js';

export function transferSentEmail({ name, amount, currency, recipientName, recipientAccountId, newBalance, note }) {
  const firstName = (name || 'there').split(' ')[0];
  return {
    subject: `💸 Transfer Sent — ${formatMoney(amount, currency)}`,
    html: baseLayout({
      preheader: `You sent ${formatMoney(amount, currency)} to ${recipientName || recipientAccountId}.`,
      icon: 'sent',
      status: 'info',
      title: 'Transfer Sent',
      intro: `Hi ${firstName}, your transfer was completed successfully.`,
      infoRows: [
        { label: 'Amount', value: `<span style="color:#b1432a;">− ${formatMoney(amount, currency)}</span>` },
        { label: 'To', value: recipientName || 'Northvale Crest User' },
        { label: 'Account', value: `<span style="font-family:'SF Mono',Menlo,monospace;font-size:12px;">${recipientAccountId || '—'}</span>` },
        ...(note ? [{ label: 'Note', value: escapeHtml(note) }] : []),
        { label: 'New Balance', value: formatMoney(newBalance, currency) },
      ],
      ctaLabel: 'View Transaction',
      ctaUrl: `${EMAIL_CONFIG.appUrl}/dashboard`,
    }),
  };
}

function escapeHtml(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
