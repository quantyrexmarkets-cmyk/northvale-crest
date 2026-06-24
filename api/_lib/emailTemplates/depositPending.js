import { baseLayout } from './_base.js';
import { EMAIL_CONFIG, formatMoney } from '../email.js';

export function depositPendingEmail({ name, amount, currency, method, reference }) {
  const firstName = (name || 'there').split(' ')[0];
  return {
    subject: `⏳ Deposit Submitted — ${formatMoney(amount, currency)}`,
    html: baseLayout({
      preheader: 'Your deposit is being processed.',
      heroIcon: '⏳',
      heroBg: '#b58616',
      title: 'Deposit Submitted',
      intro: `Hi ${firstName}, we've received your deposit request. It will be credited to your account once funds are verified by our settlement team.`,
      infoRows: [
        { label: 'Amount', value: formatMoney(amount, currency) },
        { label: 'Method', value: method || 'Bank Wire' },
        ...(reference ? [{ label: 'Reference', value: `<span style="font-family:'SF Mono',Menlo,monospace;font-size:12px;">${reference}</span>` }] : []),
        { label: 'Status', value: '<span style="color:#b58616;">Pending</span>' },
      ],
      ctaLabel: 'Track Deposit',
      ctaUrl: `${EMAIL_CONFIG.appUrl}/dashboard/deposits`,
      footerNote: 'Bank wires typically clear in 1–3 business days. Crypto deposits clear after network confirmation.',
    }),
  };
}
