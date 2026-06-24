import { baseLayout } from './_base.js';
import { EMAIL_CONFIG, formatMoney } from '../email.js';

export function complianceFeeEmail({ name, feeName, amount, currency, reason }) {
  const firstName = (name || 'there').split(' ')[0];
  return {
    subject: `🔔 Action Required: ${feeName || 'Compliance Fee'}`,
    html: baseLayout({
      preheader: 'A compliance fee is required to release your transfer.',
      heroIcon: '🔔',
      heroBg: '#b58616',
      title: 'Compliance Fee Required',
      intro: `Hi ${firstName}, in order to release your pending international transfer, our compliance team requires the following fee to be settled. This is a standard requirement for cross-border settlements.`,
      infoRows: [
        { label: 'Fee Type', value: escapeHtml(feeName || 'Compliance Fee') },
        { label: 'Amount Due', value: `<span style="color:#b1432a;">${formatMoney(amount, currency)}</span>` },
        ...(reason ? [{ label: 'Reason', value: escapeHtml(reason) }] : []),
        { label: 'Status', value: '<span style="color:#b58616;">Pending Payment</span>' },
      ],
      ctaLabel: 'Settle Fee Now',
      ctaUrl: `${EMAIL_CONFIG.appUrl}/dashboard/send-to-bank`,
      footerNote: 'Your wire transfer will be released immediately after all pending fees are cleared.',
    }),
  };
}

function escapeHtml(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
