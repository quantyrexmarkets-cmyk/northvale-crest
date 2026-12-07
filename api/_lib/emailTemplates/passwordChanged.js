import { baseLayout } from './_base.js';
import { EMAIL_CONFIG } from '../email.js';

export function passwordChangedEmail({ name, when, ip }) {
  const firstName = (name || 'there').split(' ')[0];
  const whenStr = when ? new Date(when).toUTCString() : new Date().toUTCString();
  return {
    subject: 'Your password was changed',
    html: baseLayout({
      preheader: 'Security alert: password updated on your account.',
      status: 'security',
      title: 'Password changed',
      intro: "Hi " + firstName + ", this is a security confirmation that your Northvale Crest Capital account password was successfully changed.",
      infoRows: [
        { label: 'When', value: whenStr },
        ...(ip ? [{ label: 'IP Address', value: '<span style="font-family:\'SF Mono\',Menlo,monospace;font-size:12px;">' + ip + '</span>' }] : []),
      ],
      ctaLabel: 'Review Account Activity',
      ctaUrl: EMAIL_CONFIG.appUrl + '/dashboard/profile',
      footerNote: '<strong>Did not make this change?</strong> Reply to this email immediately and our security team will lock your account.',
    }),
  };
}
