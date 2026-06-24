import { baseLayout } from './_base.js';
import { EMAIL_CONFIG } from '../email.js';

export function passwordChangedEmail({ name, when, ip }) {
  const firstName = (name || 'there').split(' ')[0];
  const whenStr = when ? new Date(when).toUTCString() : new Date().toUTCString();
  return {
    subject: '🔐 Your Password Was Changed',
    html: baseLayout({
      preheader: 'Security alert: password updated on your account.',
      heroIcon: '🔐',
      heroBg: '#0a1226',
      title: 'Password Changed',
      intro: `Hi ${firstName}, this is a security confirmation that your CrownBridge Pro account password was successfully changed.`,
      infoRows: [
        { label: 'When', value: whenStr },
        ...(ip ? [{ label: 'IP Address', value: `<span style="font-family:'SF Mono',Menlo,monospace;font-size:12px;">${ip}</span>` }] : []),
      ],
      ctaLabel: 'Review Account Activity',
      ctaUrl: `${EMAIL_CONFIG.appUrl}/dashboard/profile`,
      footerNote: '<strong>Didn\\'t make this change?</strong> Reply to this email immediately and our security team will lock your account.',
    }),
  };
}
