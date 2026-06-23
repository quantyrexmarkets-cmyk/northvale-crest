// Loan products available globally. Amounts are in user's account currency.
// Processing fee deducted upfront. Interest is flat (simple) for clarity.

import { Zap, User, Briefcase, GraduationCap } from 'lucide-react';

export const LOAN_PRODUCTS = [
  {
    id: 'quick-cash',
    name: 'Quick Cash',
    tagline: 'Instant funds for emergencies',
    icon: Zap,
    color: 'amber',
    minAmount: 5000,
    maxAmount: 50000,
    minTenureDays: 7,
    maxTenureDays: 30,
    tenureUnit: 'days',
    interestRate: 1.5,   // % per period (flat over the tenure)
    processingFeePct: 2, // % of principal
    lateFeePctPerWeek: 2,
    requiresKyc: true,
    description: 'Fast approval, short-term loan to cover unexpected expenses. Repay within 30 days.',
    eligibilityNote: 'Available to all KYC-verified members',
  },
  {
    id: 'personal',
    name: 'Personal Loan',
    tagline: 'Flexible funds for life',
    icon: User,
    color: 'gold',
    minAmount: 50000,
    maxAmount: 500000,
    minTenureDays: 180,
    maxTenureDays: 720,
    tenureUnit: 'months',
    interestRate: 12,    // % APR
    processingFeePct: 2,
    lateFeePctPerWeek: 2,
    requiresKyc: true,
    description: 'Mid-term loan for personal expenses, weddings, travel, or home improvement.',
    eligibilityNote: 'Requires verified KYC and active account',
  },
  {
    id: 'business',
    name: 'Business Loan',
    tagline: 'Grow your venture',
    icon: Briefcase,
    color: 'navy',
    minAmount: 100000,
    maxAmount: 2000000,
    minTenureDays: 180,
    maxTenureDays: 1080,
    tenureUnit: 'months',
    interestRate: 14,
    processingFeePct: 2.5,
    lateFeePctPerWeek: 2,
    requiresKyc: true,
    description: 'Capital for business expansion, inventory, equipment, or working capital.',
    eligibilityNote: 'Requires verified KYC. Business documentation may be requested.',
  },
  {
    id: 'education',
    name: 'Education Loan',
    tagline: 'Invest in your future',
    icon: GraduationCap,
    color: 'blue',
    minAmount: 50000,
    maxAmount: 1000000,
    minTenureDays: 365,
    maxTenureDays: 1800,
    tenureUnit: 'months',
    interestRate: 8,
    processingFeePct: 1.5,
    lateFeePctPerWeek: 1.5,
    requiresKyc: true,
    description: 'Long-term financing for tuition, courses, certifications, and academic expenses.',
    eligibilityNote: 'Requires verified KYC. Enrolment proof may be required.',
  },
];

export function getLoanProduct(id) {
  return LOAN_PRODUCTS.find(p => p.id === id);
}

// Calculate EMI / repayment summary
// principal: amount user receives + fee BEFORE deduction (loan amount)
// tenureDays: total loan duration
// interestRate: annual % for monthly loans, flat % for short-term
// type: 'monthly' for personal/business/education, 'flat' for quick-cash
export function calculateLoan(productId, amount, tenureDays) {
  const product = getLoanProduct(productId);
  if (!product) return null;

  const principal = Number(amount);
  const fee = +(principal * product.processingFeePct / 100).toFixed(2);
  const disbursed = +(principal - fee).toFixed(2);

  let totalRepayable, interest, periodicPayment, periods;

  if (product.tenureUnit === 'days') {
    // Flat interest for short-term loans
    interest = +(principal * product.interestRate / 100).toFixed(2);
    totalRepayable = +(principal + interest).toFixed(2);
    periods = 1;
    periodicPayment = totalRepayable;
  } else {
    // Monthly EMI for longer loans (simple flat-rate calc for clarity)
    const months = Math.round(tenureDays / 30);
    const annualRate = product.interestRate / 100;
    const totalInterest = +(principal * annualRate * (months / 12)).toFixed(2);
    interest = totalInterest;
    totalRepayable = +(principal + totalInterest).toFixed(2);
    periods = months;
    periodicPayment = +(totalRepayable / months).toFixed(2);
  }

  return {
    productId,
    principal,
    fee,
    disbursed,
    interest,
    totalRepayable,
    periods,
    periodicPayment,
    tenureDays,
    interestRate: product.interestRate,
    processingFeePct: product.processingFeePct,
  };
}
