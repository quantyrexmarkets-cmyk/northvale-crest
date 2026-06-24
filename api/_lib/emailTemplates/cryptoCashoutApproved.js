import { baseLayout } from './_base.js';
import { EMAIL_CONFIG, formatMoney } from '../email.js';

export function cryptoCashoutApprovedEmail({ name, amount, currency, asset, network, walletAddress, txHash, reference }) {
  const firstName = (name || 'there').split(' ')[0];
  return {
    subject: `✅ Crypto Withdrawal Sent — ${formatMoney(amount, currency)}`,
    html: baseLayout({
      preheader: 'Your crypto withdrawal has been broadcast to the network.',
      icon: 'check',
      status: 'success',
      title: 'Crypto Withdrawal Sent',
      intro: `Hi ${firstName}, your crypto withdrawal has been approved and broadcast to the ${network || 'blockchain'} network.`,
      infoRows: [
        { label: 'Amount', value: formatMoney(amount, currency) },
        { label: 'Asset', value: `${asset || '—'}${network ? ` <span style="color:#7a6f54;">(${escapeHtml(network)})</span>` : ''}` },
        ...(walletAddress ? [{ label: 'Wallet', value: `<span style="font-family:'SF Mono',Menlo,monospace;font-size:11px;word-break:break-all;">${truncate(walletAddress, 28)}</span>` }] : []),
        ...(txHash ? [{ label: 'Tx Hash', value: `<span style="font-family:'SF Mono',Menlo,monospace;font-size:11px;word-break:break-all;">${truncate(txHash, 28)}</span>` }] : []),
        ...(reference ? [{ label: 'Reference', value: `<span style="font-family:'SF Mono',Menlo,monospace;font-size:12px;">${reference}</span>` }] : []),
        { label: 'Status', value: '<span style="color:#0a8a3f;">Sent</span>' },
      ],
      ctaLabel: 'View Dashboard',
      ctaUrl: `${EMAIL_CONFIG.appUrl}/dashboard`,
      footerNote: 'Final confirmation depends on network congestion. Funds usually settle within 30 minutes.',
    }),
  };
}

function escapeHtml(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function truncate(s,n){s=String(s||'');return s.length<=n?s:s.slice(0,Math.floor(n/2))+'…'+s.slice(-Math.floor(n/2));}
