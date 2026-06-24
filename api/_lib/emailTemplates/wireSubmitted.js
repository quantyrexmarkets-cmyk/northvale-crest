import { baseLayout } from './_base.js';
import { EMAIL_CONFIG, formatMoney } from '../email.js';

export function wireSubmittedEmail({ name, amount, currency, beneficiary, bankName, country, reference }) {
  const firstName = (name || 'there').split(' ')[0];
  return {
    subject: `🏦 Wire Transfer Submitted — ${formatMoney(amount, currency)}`,
    html: baseLayout({
      preheader: 'Your international wire is being processed.',
      heroIcon: '🏦',
      heroBg: '#b58616',
      title: 'Wire Transfer Submitted',
      intro: `Hi ${firstName}, your wire transfer request has been received and is being processed by our settlement team. International wires typically clear in <strong>1–5 business days</strong>.`,
      infoRows: [
        { label: 'Amount', value: formatMoney(amount, currency) },
        ...(beneficiary ? [{ label: 'Beneficiary', value: escapeHtml(beneficiary) }] : []),
        ...(bankName ? [{ label: 'Bank', value: escapeHtml(bankName) }] : []),
        ...(country ? [{ label: 'Country', value: escapeHtml(country) }] : []),
        ...(reference ? [{ label: 'Reference', value: `<span style="font-family:'SF Mono',Menlo,monospace;font-size:12px;">${reference}</span>` }] : []),
        { label: 'Status', value: '<span style="color:#b58616;">Processing</span>' },
      ],
      ctaLabel: 'Track Transfer',
      ctaUrl: `${EMAIL_CONFIG.appUrl}/dashboard`,
    }),
  };
}

function escapeHtml(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
