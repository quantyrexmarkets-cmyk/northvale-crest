import { baseLayout } from './_base.js';
import { EMAIL_CONFIG, formatMoney } from '../email.js';

export function wireApprovedEmail({ name, amount, currency, beneficiary, reference }) {
  const firstName = (name || 'there').split(' ')[0];
  return {
    subject: `✅ Wire Transfer Approved — ${formatMoney(amount, currency)}`,
    html: baseLayout({
      preheader: 'Your wire has been approved and is in transit.',
      heroIcon: '✅',
      heroBg: '#0a8a3f',
      title: 'Wire Approved',
      intro: `Hi ${firstName}, your wire transfer has been approved by our compliance team and is now in transit to the beneficiary bank.`,
      infoRows: [
        { label: 'Amount', value: formatMoney(amount, currency) },
        ...(beneficiary ? [{ label: 'Beneficiary', value: escapeHtml(beneficiary) }] : []),
        ...(reference ? [{ label: 'Reference', value: `<span style="font-family:'SF Mono',Menlo,monospace;font-size:12px;">${reference}</span>` }] : []),
        { label: 'Status', value: '<span style="color:#0a8a3f;">Approved</span>' },
      ],
      ctaLabel: 'View Dashboard',
      ctaUrl: `${EMAIL_CONFIG.appUrl}/dashboard`,
      footerNote: 'Funds typically arrive at the beneficiary bank within 1–3 business days.',
    }),
  };
}

function escapeHtml(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
