import { baseLayout } from './_base.js';
import { EMAIL_CONFIG } from '../email.js';

export function welcomeEmail({ name, accountId }) {
  const firstName = (name || 'there').split(' ')[0];
  return {
    subject: '👋 Welcome to Northvale Crest Capital',
    html: baseLayout({
      preheader: 'Your private banking account is ready.',
      icon: 'wave',
      status: 'success',
      title: `Welcome, ${firstName}`,
      intro: `Your Northvale Crest Capital account has been created successfully. You can now access global private banking, transfers, deposits, cards, and more — all from a single secure dashboard.`,
      infoRows: [
        { label: 'Account ID', value: `<span style="font-family:'SF Mono',Menlo,monospace;color:#0a1226;">${accountId || '—'}</span>` },
        { label: 'Status', value: '<span style="color:#0a8a3f;">Active</span>' },
      ],
      ctaLabel: 'Open Dashboard',
      ctaUrl: `${EMAIL_CONFIG.appUrl}/dashboard`,
      footerNote: 'Complete your KYC verification to unlock transfers, deposits, and card services.',
    }),
  };
}
