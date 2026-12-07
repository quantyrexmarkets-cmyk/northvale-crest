import { baseLayout } from './_base.js';
import { EMAIL_CONFIG } from '../email.js';

export function emailVerificationEmail({ name, code }) {
  const firstName = (name || 'there').split(' ')[0];
  const safeCode = String(code || '').replace(/[^0-9]/g, '');
  return {
    subject: `Your Northvale Crest Capital verification code: ${safeCode}`,
    html: baseLayout({
      preheader: `Your verification code is ${safeCode}.`,
      status: 'security',
      title: 'Verify your email',
      intro: `Hi ${firstName}, welcome to Northvale Crest Capital. Enter the code below to verify your email address and continue setting up your account.`,
      infoRows: [
        {
          label: 'Verification code',
          value: `<span style="font-family:'SF Mono','Menlo',monospace;font-size:22px;font-weight:600;letter-spacing:6px;color:#0a1226;">${safeCode}</span>`,
        },
        { label: 'Expires in', value: '15 minutes' },
      ],
      showCta: false,
      footerNote: "If you didn't create a Northvale Crest Capital account, you can safely ignore this email.",
    }),
  };
}
