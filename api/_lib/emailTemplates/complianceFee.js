import { baseLayout } from './_base.js';
import { EMAIL_CONFIG, formatMoney } from '../email.js';

export function complianceFeeEmail({ name, feeName, amount, currency, reason }) {
  const firstName = (name || 'there').split(' ')[0];
  const displayName = feeName || 'Compliance Fee';

  return {
    subject: `Action Required: ${displayName}`,
    html: baseLayout({
      preheader: `${displayName} must be settled before further international transfers.`,
      icon: 'shield',
      status: 'pending',
      title: `${displayName} Required`,
      intro: `Hi ${firstName}, our compliance team has assessed a ${displayName.toLowerCase()} on your account. This fee must be settled before any new international transfers can be initiated. This is a standard requirement under our cross-border regulatory framework.`,
      infoRows: [
        { label: 'Fee Type', value: escapeHtml(displayName) },
        { label: 'Amount Due', value: `<span style="color:#b1432a;">${formatMoney(amount, currency)}</span>` },
        ...(reason ? [{ label: 'Reason', value: escapeHtml(reason) }] : []),
        { label: 'Status', value: '<span style="color:#b58616;">Pending Payment</span>' },
      ],
      ctaLabel: 'Settle Fee Now',
      ctaUrl: `${EMAIL_CONFIG.appUrl}/dashboard/send-to-bank`,
      footerNote: 'Once the fee is settled, all transfer functions will be unlocked immediately. No transfers have been initiated on your account at this time.',
    }),
  };
}

function escapeHtml(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
