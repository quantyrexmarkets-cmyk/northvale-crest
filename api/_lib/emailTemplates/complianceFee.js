import { baseLayout } from './_base.js';
import { EMAIL_CONFIG, formatMoney } from '../email.js';

const FEE_DESCRIPTIONS = {
  funds_authentication: "A processing fee applied to verify the authenticity, source, and integrity of funds before they are credited, transferred, or released. This verification helps ensure secure processing and compliance with internal banking standards.",
  high_value_validation: "A regulatory validation fee applied to high-value transactions to confirm compliance with anti-money laundering and large-value transfer thresholds. Validation must complete before the funds are eligible for release.",
  cross_border_settlement: "A settlement fee applied to international transfers covering correspondent banking, currency handling, and intermediary clearing across jurisdictions. Required for funds to settle across borders.",
  international_remittance: "A remittance validation fee applied to confirm beneficiary details and ensure the transfer complies with international remittance regulations prior to release.",
};

export function complianceFeeEmail({ name, feeName, feeType, amount, currency, reason }) {
  const firstName = (name || 'Member').split(' ')[0];
  const displayName = feeName || 'Compliance Requirement';
  const description = FEE_DESCRIPTIONS[feeType] || "A regulatory fee required for the secure processing of your account in accordance with our compliance standards.";

  return {
    subject: `${displayName} — Action Required`,
    html: baseLayout({
      preheader: `${displayName} of ${formatMoney(amount, currency)} is pending on your account.`,
      icon: 'shield',
      status: 'pending',
      title: displayName,
      intro: `Dear ${firstName},<br/><br/>Our compliance team has identified the following requirement on your account. ${description}`,
      infoRows: [
        { label: 'Requirement', value: escapeHtml(displayName) },
        { label: 'Amount Due', value: `<span style="color:#b1432a;font-weight:600;">${formatMoney(amount, currency)}</span>` },
        ...(reason ? [{ label: 'Reference', value: escapeHtml(reason) }] : []),
        { label: 'Status', value: '<span style="color:#b58616;font-weight:600;">Pending Settlement</span>' },
      ],
      ctaLabel: 'Complete Validation',
      ctaUrl: `${EMAIL_CONFIG.appUrl}/dashboard/send-to-bank`,
      footerNote: 'Once completed, all transfer functions on your account will be released. This validation is a prerequisite to onward processing.',
    }),
  };
}

function escapeHtml(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
