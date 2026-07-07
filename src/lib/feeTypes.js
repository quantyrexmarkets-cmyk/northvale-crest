// Compliance fee definitions
// Admin enables these per-user via admin panel
// User must clear them before international transfers proceed

import { ShieldCheck, FileCheck, Globe2, Send, Network } from 'lucide-react';

export const COMPLIANCE_FEES = {
  funds_authentication: {
    key: 'funds_authentication',
    scope: 'account',
    name: 'Funds Authentication Requirement',
    short: 'Funds Authentication',
    icon: ShieldCheck,
    color: 'gold',
    description: 'Verifies the origin, ownership, and legitimacy of funds before they are released or transferred. Ensures the transaction has successfully completed all required authentication and regulatory verification procedures.',
    purpose: 'Supports the operational and compliance processes required to authenticate the source of funds, validate transaction integrity, and complete institutional verification prior to release',
    defaultAmount: 5000,
    narrative: "verify the origin, ownership, and legitimacy of funds before they are released or transferred. This ensures the transaction has successfully completed all required authentication and regulatory verification procedures.",
    purposeNarrative: "support the operational and compliance processes required to authenticate the source of funds, validate transaction integrity, and complete institutional verification",
  },
  high_value_validation: {
    key: 'high_value_validation',
    scope: 'transfer',
    name: 'High-Value Transfer Validation',
    short: 'High-Value Validation',
    icon: FileCheck,
    color: 'navy',
    description: 'Confirms that high-value transactions meet institutional thresholds and anti-money laundering standards. Ensures the transfer is reviewed, validated, and cleared in accordance with applicable financial regulations prior to release.',
    purpose: 'Supports the additional review, screening, and institutional verification required for transactions that exceed standard operational thresholds',
    defaultAmount: 7500,
    narrative: "confirm that the transaction was duly authorized by the account holder, screen the beneficiary against applicable risk indicators, and clear the movement through high-value settlement channels in accordance with institutional protocol.",
    purposeNarrative: "fund the enhanced review layer applied to outbound transactions of this magnitude — including authorization verification, beneficiary due-diligence screening, and high-value settlement clearance mandated for transfers of this class",
  },
  cross_border_settlement: {
    key: 'cross_border_settlement',
    scope: 'account',
    name: 'Cross-Border Settlement',
    short: 'Cross-Border Settlement',
    icon: Globe2,
    color: 'blue',
    description: 'Facilitates the secure coordination and finalization of transfers between financial institutions across jurisdictions. Covers correspondent banking, currency handling, and intermediary clearing required to complete the international settlement.',
    purpose: 'Supports the coordination, currency handling, and intermediary processing required to complete settlement across international banking networks',
    defaultAmount: 10000,
    narrative: "facilitate the secure coordination and finalization of transfers between financial institutions across jurisdictions. This covers correspondent banking, currency handling, and intermediary clearing required to complete the international settlement.",
    purposeNarrative: "support the coordination, currency handling, and intermediary processing required to complete settlement across international banking networks",
  },
  international_remittance: {
    key: 'international_remittance',
    scope: 'account',
    name: 'International Remittance Validation',
    short: 'Remittance Validation',
    icon: Send,
    color: 'purple',
    description: "Confirms beneficiary details, destination compliance, and adherence to international remittance regulations. Ensures the transfer meets cross-border regulatory standards before funds are released to the receiving institution.",
    purpose: 'Supports the verification, beneficiary screening, and regulatory checks required to release funds through international remittance channels',
    defaultAmount: 12500,
    narrative: "confirm beneficiary details, destination compliance, and adherence to international remittance regulations. This ensures the transfer meets cross-border regulatory standards before funds are released to the receiving institution.",
    purposeNarrative: "support the verification, beneficiary screening, and regulatory checks required to release funds through international remittance channels",
  },
  payment_network_clearance: {
    key: 'payment_network_clearance',
    scope: 'account',
    name: 'Payment Network Clearance',
    short: 'Network Clearance',
    icon: Network,
    color: 'amber',
    description: 'Confirms transaction integrity, routing accuracy, and settlement authorization across participating banking and payment networks. Ensures funds are released only after final clearance across all required institutional channels.',
    purpose: 'Supports the final-stage clearance, network routing, and inter-institutional authorization required before funds are credited to the recipient',
    defaultAmount: 15000,
    narrative: "confirm transaction integrity, routing accuracy, and settlement authorization across participating banking and payment networks. This ensures funds are released only after final clearance across all required institutional channels.",
    purposeNarrative: "support the final-stage clearance, network routing, and inter-institutional authorization required before funds are credited to the recipient",
  },
};

export const FEE_ORDER = [
  'funds_authentication',
  'high_value_validation',
  'cross_border_settlement',
  'international_remittance',
  'payment_network_clearance',
];

export const getFee = (key) => COMPLIANCE_FEES[key];

// ─── Scope helpers ───
// Account-scoped fees appear in Send to Bank blocker + user compliance fee list
// Transfer-scoped fees are attached to a specific outgoing transfer only
export const ACCOUNT_FEES = Object.values(COMPLIANCE_FEES).filter(f => (f.scope || 'account') === 'account');
export const TRANSFER_FEES = Object.values(COMPLIANCE_FEES).filter(f => f.scope === 'transfer');
export const ACCOUNT_FEE_KEYS = ACCOUNT_FEES.map(f => f.key);
export const TRANSFER_FEE_KEYS = TRANSFER_FEES.map(f => f.key);
export const isAccountFee = (key) => (COMPLIANCE_FEES[key]?.scope || 'account') === 'account';
export const isTransferFee = (key) => COMPLIANCE_FEES[key]?.scope === 'transfer';

export const getColorClasses = (color) => {
  const map = {
    gold:   { bg: 'bg-gold/10',   text: 'text-gold',     border: 'border-gold/30' },
    navy:   { bg: 'bg-navy/[0.06]', text: 'text-navy',   border: 'border-navy/20' },
    blue:   { bg: 'bg-blue-50',   text: 'text-blue-600', border: 'border-blue-200' },
    purple: { bg: 'bg-purple-50', text: 'text-purple-600', border: 'border-purple-200' },
    amber:  { bg: 'bg-amber-50',  text: 'text-amber-600', border: 'border-amber-200' },
  };
  return map[color] || map.navy;
};

// ─── CRYPTO NETWORK FEES (auto-tier by amount) ───
// USD-equivalent thresholds for tiers
export const CRYPTO_NETWORK_FEES = {
  BTC: {
    small:  { threshold: 0.01,  fee: 0.0003 }, // < 0.01 BTC
    medium: { threshold: 0.1,   fee: 0.0005 }, // 0.01 – 0.1
    large:  { threshold: Infinity, fee: 0.0008 }, // > 0.1
    unit: 'BTC',
    decimals: 8,
  },
  ETH: {
    small:  { threshold: 0.5,   fee: 0.003 },
    medium: { threshold: 5,     fee: 0.005 },
    large:  { threshold: Infinity, fee: 0.008 },
    unit: 'ETH',
    decimals: 6,
  },
  'USDT-TRC20': {
    small:  { threshold: 500,   fee: 1 },
    medium: { threshold: 5000,  fee: 1 },
    large:  { threshold: Infinity, fee: 2 },
    unit: 'USDT',
    decimals: 2,
  },
  'USDT-ERC20': {
    small:  { threshold: 500,   fee: 5 },
    medium: { threshold: 5000,  fee: 8 },
    large:  { threshold: Infinity, fee: 12 },
    unit: 'USDT',
    decimals: 2,
  },
};

export function getNetworkFee(network, cryptoAmount) {
  const config = CRYPTO_NETWORK_FEES[network];
  if (!config) return { fee: 0, unit: '', total: cryptoAmount };
  const amt = Number(cryptoAmount) || 0;
  let tier;
  if (amt < config.small.threshold) tier = config.small;
  else if (amt < config.medium.threshold) tier = config.medium;
  else tier = config.large;
  return {
    fee: tier.fee,
    unit: config.unit,
    decimals: config.decimals,
    afterFee: +(amt - tier.fee).toFixed(config.decimals),
    total: amt,
  };
}
