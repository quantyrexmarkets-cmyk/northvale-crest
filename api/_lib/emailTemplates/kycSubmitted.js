import { baseLayout } from './_base.js';
import { EMAIL_CONFIG } from '../email.js';

export function kycSubmittedEmail({ name }) {
  const firstName = (name || 'there').split(' ')[0];
  return {
    subject: '🪪 KYC Documents Received',
    html: baseLayout({
      preheader: 'Your verification is now under review.',
      icon: 'shield',
      status: 'pending',
      title: 'KYC Submitted',
      intro: `Hi ${firstName}, we've received your identity documents and they're now under review by our compliance team. This typically takes <strong>1–3 business days</strong>.`,
      infoRows: [
        { label: 'Status', value: '<span style="color:#b58616;">Under Review</span>' },
        { label: 'Estimated', value: '1–3 business days' },
      ],
      ctaLabel: 'View Account',
      ctaUrl: `${EMAIL_CONFIG.appUrl}/dashboard/profile`,
      footerNote: 'We will email you as soon as your verification is complete.',
    }),
  };
}
