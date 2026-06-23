// Compliance fee definitions
// Admin enables these per-user via admin panel
// User must clear them before international transfers proceed

import { ShieldCheck, FileCheck, Globe2, Send, Network } from 'lucide-react';

export const COMPLIANCE_FEES = {
  funds_authentication: {
    key: 'funds_authentication',
    name: 'Funds Authentication Fee',
    short: 'Funds Authentication',
    icon: ShieldCheck,
    color: 'gold',
    description: 'Verifies the origin, ownership, and legitimacy of funds before they are released or transferred. Ensures funds have passed all required verification checks and comply with applicable financial regulations.',
    purpose: 'Required when source of funds requires institutional verification',
    defaultAmount: 5000,
  },
  high_value_validation: {
    key: 'high_value_validation',
    name: 'High-Value Transfer Validation Fee',
    short: 'High-Value Validation',
    icon: FileCheck,
    color: 'navy',
    description: 'Validates large-value transactions against anti-money laundering (AML) standards and internal compliance requirements. Confirms the transaction can proceed without violating financial or legal guidelines.',
    purpose: 'Required for transfers exceeding standard thresholds',
    defaultAmount: 7500,
  },
  cross_border_settlement: {
    key: 'cross_border_settlement',
    name: 'Cross-Border Settlement Fee',
    short: 'Cross-Border Settlement',
    icon: Globe2,
    color: 'blue',
    description: 'Covers costs associated with coordinating and finalizing transfers between financial institutions in different countries. Includes settlement processing, intermediary banking networks, currency handling, and international payment infrastructure.',
    purpose: 'Required for international wire transfers',
    defaultAmount: 10000,
  },
  international_remittance: {
    key: 'international_remittance',
    name: 'International Remittance Validation Fee',
    short: 'Remittance Validation',
    icon: Send,
    color: 'purple',
    description: "Validates the recipient's information, transaction details, and regulatory requirements before an international transfer is completed. Ensures funds are delivered accurately and in accordance with applicable regulations.",
    purpose: 'Required for international remittance compliance',
    defaultAmount: 12500,
  },
  payment_network_clearance: {
    key: 'payment_network_clearance',
    name: 'Payment Network Clearance Fee',
    short: 'Network Clearance',
    icon: Network,
    color: 'amber',
    description: 'Clears the transaction through banking and payment networks before funds are credited to the recipient. Confirms transaction integrity, routing information, and settlement authorization between participating financial institutions.',
    purpose: 'Required for final settlement clearance',
    defaultAmount: 15000,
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
