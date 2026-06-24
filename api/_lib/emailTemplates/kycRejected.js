import { baseLayout } from './_base.js';
import { EMAIL_CONFIG } from '../email.js';

export function kycRejectedEmail({ name, reason }) {
  const firstName = (name || 'there').split(' ')[0];
  return {
    subject: '⚠️ KYC Verification — Action Required',
    html: baseLayout({
      preheader: 'Additional information is required.',
      heroIcon: '⚠️',
      heroBg: '#b1432a',
      title: 'Verification Needs Attention',
      intro: `Hi ${firstName}, we were unable to verify your identity with the documents provided. Please re-submit clear, valid documents to complete verification.`,
      infoRows: reason ? [
        { label: 'Reason', value: `<span style="color:#0a1226;">${escapeHtml(reason)}</span>` },
      ] : [],
      ctaLabel: 'Re-submit KYC',
      ctaUrl: `${EMAIL_CONFIG.appUrl}/dashboard/profile`,
      footerNote: 'Need help? Reply to this email and our team will assist you.',
    }),
  };
}

function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
}
