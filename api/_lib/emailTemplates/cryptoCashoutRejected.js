import { baseLayout } from './_base.js';
import { EMAIL_CONFIG, formatMoney } from '../email.js';

export function cryptoCashoutRejectedEmail({ name, amount, currency, asset, reason, reference }) {
  const firstName = (name || 'there').split(' ')[0];
  return {
    subject: `❌ Crypto Withdrawal Declined — ${formatMoney(amount, currency)}`,
    html: baseLayout({
      preheader: 'Your crypto withdrawal was not approved. Funds refunded.',
      heroIcon: '❌',
      heroBg: '#b1432a',
      title: 'Crypto Withdrawal Declined',
      intro: `Hi ${firstName}, your crypto withdrawal could not be processed. The full amount has been <strong>refunded to your account balance</strong>.`,
      infoRows: [
        { label: 'Amount Refunded', value: `<span style="color:#0a8a3f;">+ ${formatMoney(amount, currency)}</span>` },
        ...(asset ? [{ label: 'Asset', value: asset }] : []),
        ...(reason ? [{ label: 'Reason', value: escapeHtml(reason) }] : []),
        ...(reference ? [{ label: 'Reference', value: `<span style="font-family:'SF Mono',Menlo,monospace;font-size:12px;">${reference}</span>` }] : []),
        { label: 'Status', value: '<span style="color:#b1432a;">Declined</span>' },
      ],
      ctaLabel: 'View Dashboard',
      ctaUrl: `${EMAIL_CONFIG.appUrl}/dashboard`,
      footerNote: 'Need help? Reply to this email and our team will assist you.',
    }),
  };
}

function escapeHtml(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
