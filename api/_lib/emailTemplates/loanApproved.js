import { baseLayout } from './_base.js';
import { EMAIL_CONFIG, formatMoney } from '../email.js';

export function loanApprovedEmail({ name, productName, amount, currency, tenureMonths, emi, reference }) {
  const firstName = (name || 'there').split(' ')[0];
  return {
    subject: `🏛 Loan Approved — ${formatMoney(amount, currency)}`,
    html: baseLayout({
      preheader: 'Your loan has been approved and disbursed.',
      icon: 'doc',
      status: 'success',
      title: 'Loan Approved & Disbursed',
      intro: `Congratulations ${firstName}! Your ${escapeHtml(productName || 'loan')} application has been approved. Funds have been disbursed to your Northvale Crest Capital account.`,
      infoRows: [
        { label: 'Product', value: escapeHtml(productName || 'Loan') },
        { label: 'Disbursed', value: `<span style="color:#0a8a3f;">+ ${formatMoney(amount, currency)}</span>` },
        ...(tenureMonths ? [{ label: 'Tenure', value: `${tenureMonths} months` }] : []),
        ...(emi ? [{ label: 'Monthly EMI', value: formatMoney(emi, currency) }] : []),
        ...(reference ? [{ label: 'Loan ID', value: `<span style="font-family:'SF Mono',Menlo,monospace;font-size:12px;">${reference}</span>` }] : []),
      ],
      ctaLabel: 'View Loan Details',
      ctaUrl: `${EMAIL_CONFIG.appUrl}/dashboard/loans`,
      footerNote: 'Your first EMI will be auto-debited on the schedule shown in your dashboard.',
    }),
  };
}

function escapeHtml(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
