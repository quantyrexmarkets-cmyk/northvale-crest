import { baseLayout } from './_base.js';
import { EMAIL_CONFIG } from '../email.js';

export function kycApprovedEmail({ name }) {
  const firstName = (name || 'there').split(' ')[0];
  return {
    subject: '✅ KYC Approved — Full Access Unlocked',
    html: baseLayout({
      preheader: 'Your identity has been verified.',
      icon: 'check',
      status: 'success',
      title: 'Identity Verified',
      intro: `Congratulations ${firstName}! Your identity has been verified. Your Northvale Crest Capital account is now fully active with access to <strong>transfers, deposits, cards, loans, and bill payments</strong>.`,
      infoRows: [
        { label: 'KYC Status', value: '<span style="color:#0a8a3f;">Approved</span>' },
        { label: 'Account Tier', value: 'Standard' },
      ],
      ctaLabel: 'Start Banking',
      ctaUrl: `${EMAIL_CONFIG.appUrl}/dashboard`,
    }),
  };
}
