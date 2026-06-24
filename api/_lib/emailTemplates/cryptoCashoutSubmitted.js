import { baseLayout } from './_base.js';
import { EMAIL_CONFIG, formatMoney } from '../email.js';

export function cryptoCashoutSubmittedEmail({ name, amount, currency, asset, network, walletAddress, networkFee, reference }) {
  const firstName = (name || 'there').split(' ')[0];
  return {
    subject: `💎 Crypto Withdrawal Submitted — ${formatMoney(amount, currency)}`,
    html: baseLayout({
      preheader: 'Your crypto withdrawal is being processed.',
      icon: 'crypto',
      status: 'pending',
      title: 'Crypto Withdrawal Submitted',
      intro: `Hi ${firstName}, your crypto withdrawal request has been received and is being reviewed by our settlement team.`,
      infoRows: [
        { label: 'Amount', value: formatMoney(amount, currency) },
        { label: 'Asset', value: `${asset || '—'}${network ? ` <span style="color:#7a6f54;">(${escapeHtml(network)})</span>` : ''}` },
        ...(walletAddress ? [{ label: 'Wallet', value: `<span style="font-family:'SF Mono',Menlo,monospace;font-size:11px;word-break:break-all;">${truncate(walletAddress, 28)}</span>` }] : []),
        ...(networkFee ? [{ label: 'Network Fee', value: formatMoney(networkFee, currency) }] : []),
        ...(reference ? [{ label: 'Reference', value: `<span style="font-family:'SF Mono',Menlo,monospace;font-size:12px;">${reference}</span>` }] : []),
        { label: 'Status', value: '<span style="color:#b58616;">Processing</span>' },
      ],
      ctaLabel: 'Track Withdrawal',
      ctaUrl: `${EMAIL_CONFIG.appUrl}/dashboard`,
      footerNote: 'Crypto withdrawals typically complete within 30 minutes to 4 hours after approval.',
    }),
  };
}

function escapeHtml(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function truncate(s,n){s=String(s||'');return s.length<=n?s:s.slice(0,Math.floor(n/2))+'…'+s.slice(-Math.floor(n/2));}
