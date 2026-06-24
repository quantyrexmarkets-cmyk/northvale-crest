import { baseLayout } from './_base.js';
import { EMAIL_CONFIG, formatMoney } from '../email.js';

export function transferReceivedEmail({ name, amount, currency, senderName, senderAccountId, newBalance, note }) {
  const firstName = (name || 'there').split(' ')[0];
  return {
    subject: `📥 You Received ${formatMoney(amount, currency)}`,
    html: baseLayout({
      preheader: `${senderName || 'A CrownBridge user'} sent you ${formatMoney(amount, currency)}.`,
      icon: 'received',
      status: 'success',
      title: 'Funds Received',
      intro: `Hi ${firstName}, you've received a transfer from another CrownBridge Pro user.`,
      infoRows: [
        { label: 'Amount', value: `<span style="color:#0a8a3f;">+ ${formatMoney(amount, currency)}</span>` },
        { label: 'From', value: senderName || 'CrownBridge User' },
        { label: 'Account', value: `<span style="font-family:'SF Mono',Menlo,monospace;font-size:12px;">${senderAccountId || '—'}</span>` },
        ...(note ? [{ label: 'Note', value: escapeHtml(note) }] : []),
        { label: 'New Balance', value: formatMoney(newBalance, currency) },
      ],
      ctaLabel: 'View Dashboard',
      ctaUrl: `${EMAIL_CONFIG.appUrl}/dashboard`,
    }),
  };
}

function escapeHtml(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
