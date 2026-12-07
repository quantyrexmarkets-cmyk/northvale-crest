import { baseLayout } from './_base.js';
import { EMAIL_CONFIG } from '../email.js';

export function accountApprovedEmail({ name, accountId }) {
  const firstName = (name || 'there').split(' ')[0];
  return {
    subject: '✅ Your Northvale Crest Capital account is approved',
    html: baseLayout({
      preheader: 'Your account has been approved. You can now sign in.',
      status: 'success',
      title: 'Account approved',
      intro: `Hi ${firstName}, your Northvale Crest Capital account has been reviewed and approved by our team. You can now sign in and start banking.`,
      infoRows: [
        { label: 'Account ID', value: `<span style="font-family:'SF Mono',Menlo,monospace;color:#0a1226;">${accountId || '—'}</span>` },
        { label: 'Status', value: '<span style="color:#0a8a3f;">Approved</span>' },
      ],
      ctaLabel: 'Sign in',
      ctaUrl: `${EMAIL_CONFIG.appUrl}/signin`,
      footerNote: 'Complete your KYC verification to unlock transfers, deposits, and card services.',
    }),
  };
}
