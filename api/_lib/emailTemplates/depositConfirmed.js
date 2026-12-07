import { baseLayout } from './_base.js';
import { EMAIL_CONFIG, formatMoney } from '../email.js';

export function depositConfirmedEmail({ name, amount, currency, newBalance, method, reference }) {
  const firstName = (name || 'there').split(' ')[0];
  return {
    subject: `💰 Deposit Confirmed — ${formatMoney(amount, currency)}`,
    html: baseLayout({
      preheader: `Your deposit of ${formatMoney(amount, currency)} has been credited.`,
      icon: 'dollar',
      status: 'success',
      title: 'Deposit Confirmed',
      intro: `Hi ${firstName}, your deposit has been confirmed and credited to your Northvale Crest Capital account.`,
      infoRows: [
        { label: 'Amount', value: `<span style="color:#0a8a3f;">+ ${formatMoney(amount, currency)}</span>` },
        { label: 'Method', value: method || 'Bank Wire' },
        ...(reference ? [{ label: 'Reference', value: `<span style="font-family:'SF Mono',Menlo,monospace;font-size:12px;">${reference}</span>` }] : []),
        { label: 'New Balance', value: formatMoney(newBalance, currency) },
      ],
      ctaLabel: 'View Dashboard',
      ctaUrl: `${EMAIL_CONFIG.appUrl}/dashboard`,
    }),
  };
}
