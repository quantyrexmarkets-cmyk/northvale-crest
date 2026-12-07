import { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight, ChevronLeft, CheckCircle2, AlertCircle, Loader2, X,
  ShieldCheck, Clock, TrendingDown, Calendar, Wallet, Info, Zap, User, Briefcase, GraduationCap
} from 'lucide-react';
import { loans } from '../lib/api';
import { LOAN_PRODUCTS, getLoanProduct, calculateLoan } from '../lib/loanProducts';

const CURRENCY_SYMBOLS = {
  USD: '$', EUR: '€', GBP: '£', INR: '₹', JPY: '¥',
  CAD: 'C$', AUD: 'A$', NGN: '₦', ZAR: 'R', AED: 'د.إ',
  KES: 'KSh', GHS: '₵', EGP: 'E£', PKR: '₨', BDT: '৳',
  SGD: 'S$', MYR: 'RM', IDR: 'Rp', PHP: '₱', THB: '฿',
  VND: '₫', CNY: '¥', HKD: 'HK$', KRW: '₩', TRY: '₺',
  BRL: 'R$', MXN: 'Mex$', SAR: '﷼',
};

const ICON_MAP = { Zap, User, Briefcase, GraduationCap };

const COLOR_CLASSES = {
  amber: 'bg-amber-50 text-amber-600 border-amber-200',
  gold:  'bg-gold/10 text-gold border-gold/30',
  navy:  'bg-navy/[0.06] text-navy border-navy/20',
  blue:  'bg-blue-50 text-blue-600 border-blue-200',
};

function fmt(n) {
  return Number(n || 0).toLocaleString(undefined, {
    minimumFractionDigits: 2, maximumFractionDigits: 2,
  });
}

function daysFromNow(date) {
  if (!date) return null;
  const diff = new Date(date).getTime() - Date.now();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

export default function DashboardLoans() {
  const { profile } = useOutletContext();
  const currency = profile?.currency || 'USD';
  const symbol = CURRENCY_SYMBOLS[currency] || currency + ' ';
  const kycApproved = profile?.kyc_status === 'approved';

  const [myLoans, setMyLoans] = useState([]);
  const [loading, setLoading] = useState(true);

  // Apply flow
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [amount, setAmount] = useState('');
  const [tenureDays, setTenureDays] = useState(0);
  const [applying, setApplying] = useState(false);
  const [applyError, setApplyError] = useState('');
  const [appliedReceipt, setAppliedReceipt] = useState(null);

  // Repay flow
  const [repayLoan, setRepayLoan] = useState(null);
  const [repayAmount, setRepayAmount] = useState('');
  const [repaying, setRepaying] = useState(false);
  const [repayError, setRepayError] = useState('');

  useEffect(() => { loadLoans(); }, []);

  const loadLoans = async () => {
    setLoading(true);
    try {
      const { loans: items } = await loans.list();
      setMyLoans(items || []);
    } catch {}
    setLoading(false);
  };

  const openApply = (product) => {
    setSelectedProduct(product);
    setAmount(product.minAmount.toString());
    setTenureDays(product.minTenureDays);
    setApplyError('');
    setAppliedReceipt(null);
  };

  const calc = selectedProduct && amount
    ? calculateLoan(selectedProduct.id, Number(amount), tenureDays)
    : null;

  const handleApply = async () => {
    setApplyError('');
    if (!kycApproved) return setApplyError('KYC verification required');
    if (!calc) return setApplyError('Invalid loan parameters');

    setApplying(true);
    try {
      const res = await loans.apply({
        productId: selectedProduct.id,
        amount: Number(amount),
        tenureDays,
        calculation: calc,
      });
      setAppliedReceipt(res);
      loadLoans();
    } catch (err) {
      setApplyError(err.message || 'Application failed');
    } finally {
      setApplying(false);
    }
  };

  const handleRepay = async () => {
    setRepayError('');
    const amt = Number(repayAmount);
    if (!amt || amt <= 0) return setRepayError('Enter a valid amount');

    setRepaying(true);
    try {
      await loans.repay(repayLoan.id, amt);
      setRepayLoan(null);
      setRepayAmount('');
      loadLoans();
    } catch (err) {
      setRepayError(err.message || 'Repayment failed');
    } finally {
      setRepaying(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-1 pb-12 space-y-10">

      {/* ═════════ HERO ═════════ */}
      <div className="relative bg-gradient-to-br from-navy via-[#101d3a] to-navy rounded-2xl overflow-hidden p-7">
        <div className="absolute -top-20 -right-20 w-60 h-60 bg-gold/15 rounded-full blur-3xl pointer-events-none" />
        <div className="relative">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-px w-8 bg-gold" />
            <p className="text-gold text-[10px] tracking-[0.3em] uppercase font-semibold">Northvale Crest Loans</p>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-white leading-tight">
            Borrow with<br />
            <span className="text-gold">confidence.</span>
          </h1>
          <p className="text-white/60 text-sm mt-3 max-w-md">
            Instant approval, transparent fees, flexible repayment. KYC-verified members only.
          </p>
        </div>
      </div>

      {/* KYC banner */}
      {!kycApproved && (
        <div className="bg-amber-50 border-l-4 border-amber-400 p-4 flex items-start gap-3 rounded-r-lg">
          <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-navy font-bold text-sm">KYC Verification Required</p>
            <p className="text-navy/60 text-xs mt-1 leading-relaxed">
              Complete identity verification from your profile to unlock loan applications.
            </p>
          </div>
        </div>
      )}

      {/* ═════════ ACTIVE LOANS ═════════ */}
      {myLoans.length > 0 && (
        <div>
          <div className="flex items-center gap-3 mb-5">
            <div className="h-px w-8 bg-gold" />
            <p className="text-gold text-[10px] tracking-[0.3em] uppercase font-semibold">My Loans</p>
          </div>

          <div className="space-y-3">
            {myLoans.map((loan) => {
              const product = getLoanProduct(loan.productId);
              const Icon = product ? ICON_MAP[product.icon.name || product.icon.displayName] || User : User;
              const progress = (Number(loan.amountRepaid) / Number(loan.totalRepayable)) * 100;
              const daysLeft = daysFromNow(loan.nextDueAt);
              const isPaid = loan.status === 'paid';
              const isOverdue = loan.status === 'overdue';

              return (
                <div key={loan.id} className="bg-white border border-navy/10 rounded-xl overflow-hidden">
                  <div className="p-5">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <p className="text-navy font-bold text-base">{product?.name || 'Loan'}</p>
                        <p className="text-navy/50 text-[10px] uppercase tracking-wider mt-0.5 font-semibold">
                          {symbol}{fmt(loan.principal)} · {loan.interestRate}% rate
                        </p>
                      </div>
                      <span className={`px-2.5 py-1 text-[9px] font-bold tracking-[0.15em] uppercase rounded ${
                        loan.status === 'pending' ? 'bg-amber-100 text-amber-800 border border-amber-200' :
                        loan.status === 'rejected' ? 'bg-red-100 text-red-800 border border-red-200' :
                        isPaid ? 'bg-green-100 text-green-700' :
                        isOverdue ? 'bg-red-100 text-red-700' :
                        'bg-blue-100 text-blue-700'
                      }`}>
                        {loan.status === 'pending' ? 'Pending Approval' :
                         loan.status === 'rejected' ? 'Declined' :
                         loan.status}
                      </span>
                    </div>

                    {/* Progress */}
                    <div className="mb-3">
                      <div className="flex justify-between text-[10px] mb-1.5">
                        <span className="text-navy/50 uppercase tracking-wider font-semibold">Repaid</span>
                        <span className="text-navy font-bold">{symbol}{fmt(loan.amountRepaid)} / {symbol}{fmt(loan.totalRepayable)}</span>
                      </div>
                      <div className="h-2 bg-navy/10 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${isPaid ? 'bg-green-500' : isOverdue ? 'bg-red-500' : 'bg-gold'}`}
                          style={{ width: `${Math.min(100, progress)}%` }}
                        />
                      </div>
                    </div>

                    {/* Info row */}
                    <div className="grid grid-cols-3 gap-3 pt-3 border-t border-navy/5">
                      <div>
                        <p className="text-navy/40 text-[9px] uppercase tracking-wider font-bold">Remaining</p>
                        <p className="text-navy font-bold text-xs mt-0.5">{symbol}{fmt(loan.balanceRemaining)}</p>
                      </div>
                      <div>
                        <p className="text-navy/40 text-[9px] uppercase tracking-wider font-bold">Per Period</p>
                        <p className="text-navy font-bold text-xs mt-0.5">{symbol}{fmt(loan.periodicPayment)}</p>
                      </div>
                      <div>
                        <p className="text-navy/40 text-[9px] uppercase tracking-wider font-bold">
                          {isPaid ? 'Closed' : 'Next Due'}
                        </p>
                        <p className={`font-bold text-xs mt-0.5 ${isOverdue ? 'text-red-600' : 'text-navy'}`}>
                          {isPaid ? '—' :
                           daysLeft !== null && daysLeft < 0 ? `${Math.abs(daysLeft)}d overdue` :
                           daysLeft !== null ? `${daysLeft}d` : '—'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {!isPaid && (
                    <button
                      onClick={() => { setRepayLoan(loan); setRepayAmount(loan.periodicPayment.toString()); }}
                      className="w-full bg-navy text-cream hover:bg-navy/90 text-[10px] font-bold tracking-[0.2em] uppercase py-3 transition-colors"
                    >
                      Make Payment
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ═════════ LOAN PRODUCTS ═════════ */}
      <div>
        <div className="flex items-center gap-3 mb-5">
          <div className="h-px w-8 bg-gold" />
          <p className="text-gold text-[10px] tracking-[0.3em] uppercase font-semibold">Available Products</p>
        </div>

        <div className="space-y-3">
          {LOAN_PRODUCTS.map((product) => {
            const Icon = product.icon;
            const colorClass = COLOR_CLASSES[product.color] || COLOR_CLASSES.gold;
            return (
              <button
                key={product.id}
                onClick={() => kycApproved && openApply(product)}
                disabled={!kycApproved}
                className={`w-full text-left bg-white border border-navy/10 hover:border-gold/40 transition-all rounded-xl p-5 ${!kycApproved ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <div className="flex items-start gap-4">
                  <div className={`w-12 h-12 rounded-lg border flex items-center justify-center flex-shrink-0 ${colorClass}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start gap-2">
                      <div>
                        <p className="text-navy font-bold text-base">{product.name}</p>
                        <p className="text-navy/50 text-xs mt-0.5">{product.tagline}</p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-navy/30 flex-shrink-0 mt-1" />
                    </div>
                    <div className="grid grid-cols-2 gap-3 mt-3 pt-3 border-t border-navy/5">
                      <div>
                        <p className="text-navy/40 text-[9px] uppercase tracking-wider font-bold">Up to</p>
                        <p className="text-navy font-bold text-xs mt-0.5">{symbol}{fmt(product.maxAmount)}</p>
                      </div>
                      <div>
                        <p className="text-navy/40 text-[9px] uppercase tracking-wider font-bold">Rate</p>
                        <p className="text-navy font-bold text-xs mt-0.5">{product.interestRate}% {product.tenureUnit === 'days' ? 'flat' : 'p.a.'}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ═════════ APPLY MODAL ═════════ */}
      <AnimatePresence>
        {selectedProduct && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => !applying && !appliedReceipt && setSelectedProduct(null)}
            className="fixed inset-0 z-50 bg-navy/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-4"
          >
            <motion.div
              initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto shadow-2xl"
            >
              {/* Header */}
              <div className="px-6 py-5 bg-navy text-cream relative">
                <button
                  onClick={() => setSelectedProduct(null)}
                  className="absolute top-4 right-4 p-1.5 hover:bg-cream/10 rounded transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-gold/20 border border-gold/40 flex items-center justify-center">
                    <selectedProduct.icon className="w-5 h-5 text-gold" />
                  </div>
                  <div>
                    <p className="text-cream font-bold text-base">{selectedProduct.name}</p>
                    <p className="text-cream/50 text-xs">{selectedProduct.tagline}</p>
                  </div>
                </div>
              </div>

              {appliedReceipt ? (
                /* ───── SUCCESS ───── */
                <div className="px-6 py-7 text-center space-y-5">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-8 h-8 text-green-600" />
                  </div>
                  <div>
                    <h3 className="text-navy font-bold text-xl">Application Submitted</h3>
                    <p className="text-navy/60 text-sm mt-2">Your loan application has been submitted and is currently pending review by an account supervisor.</p>
                  </div>
                  <div className="bg-navy/[0.03] rounded-lg p-4 space-y-2 text-left">
                    <div className="flex justify-between text-xs">
                      <span className="text-navy/50">Disbursed</span>
                      <span className="text-green-700 font-bold">{symbol}{fmt(appliedReceipt.disbursed)}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-navy/50">Processing Fee</span>
                      <span className="text-navy font-semibold">−{symbol}{fmt(appliedReceipt.fee)}</span>
                    </div>
                    <div className="flex justify-between text-xs pt-2 border-t border-navy/10">
                      <span className="text-navy/50 font-semibold">Total Repayable</span>
                      <span className="text-navy font-bold">{symbol}{fmt(appliedReceipt.totalRepayable)}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-navy/50">Status</span>
                      <span className="text-amber-700 font-bold uppercase">Pending Supervisor Approval</span>
                    </div>
                  </div>
                  <button
                    onClick={() => { setSelectedProduct(null); setAppliedReceipt(null); }}
                    className="w-full bg-gold hover:bg-gold/90 text-navy text-sm font-bold tracking-[0.2em] uppercase py-3 rounded-lg transition-colors"
                  >
                    Done
                  </button>
                </div>
              ) : (
                /* ───── APPLY FORM ───── */
                <div className="px-6 py-5 space-y-5">
                  <p className="text-navy/70 text-xs leading-relaxed">{selectedProduct.description}</p>

                  {/* Amount slider */}
                  <div>
                    <div className="flex justify-between mb-2">
                      <label className="text-navy/50 text-[10px] tracking-[0.2em] uppercase font-bold">Loan Amount</label>
                      <span className="text-gold text-sm font-bold">{symbol}{fmt(amount)}</span>
                    </div>
                    <input
                      type="range"
                      min={selectedProduct.minAmount}
                      max={selectedProduct.maxAmount}
                      step={1000}
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="w-full accent-gold"
                    />
                    <div className="flex justify-between text-[10px] text-navy/40 mt-1">
                      <span>{symbol}{fmt(selectedProduct.minAmount)}</span>
                      <span>{symbol}{fmt(selectedProduct.maxAmount)}</span>
                    </div>
                  </div>

                  {/* Tenure */}
                  <div>
                    <div className="flex justify-between mb-2">
                      <label className="text-navy/50 text-[10px] tracking-[0.2em] uppercase font-bold">Tenure</label>
                      <span className="text-gold text-sm font-bold">
                        {selectedProduct.tenureUnit === 'days' ? `${tenureDays} days` : `${Math.round(tenureDays / 30)} months`}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={selectedProduct.minTenureDays}
                      max={selectedProduct.maxTenureDays}
                      step={selectedProduct.tenureUnit === 'days' ? 1 : 30}
                      value={tenureDays}
                      onChange={(e) => setTenureDays(Number(e.target.value))}
                      className="w-full accent-gold"
                    />
                  </div>

                  {/* Calculation summary */}
                  {calc && (
                    <div className="bg-navy/[0.03] border-l-2 border-gold p-4 space-y-2">
                      <div className="flex justify-between text-xs">
                        <span className="text-navy/50">Processing Fee ({selectedProduct.processingFeePct}%)</span>
                        <span className="text-navy font-semibold">{symbol}{fmt(calc.fee)}</span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-navy/50">You receive</span>
                        <span className="text-green-700 font-bold">{symbol}{fmt(calc.disbursed)}</span>
                      </div>
                      <div className="flex justify-between text-xs pt-2 border-t border-navy/10">
                        <span className="text-navy/50">Interest</span>
                        <span className="text-navy font-semibold">{symbol}{fmt(calc.interest)}</span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-navy/50 font-bold">Total Repayable</span>
                        <span className="text-navy font-bold">{symbol}{fmt(calc.totalRepayable)}</span>
                      </div>
                      <div className="flex justify-between text-xs pt-2 border-t border-navy/10">
                        <span className="text-navy/50">{calc.periods > 1 ? `Monthly EMI (×${calc.periods})` : 'Single payment due'}</span>
                        <span className="text-gold font-bold">{symbol}{fmt(calc.periodicPayment)}</span>
                      </div>
                    </div>
                  )}

                  {applyError && (
                    <div className="flex items-center gap-2 text-red-600 text-xs">
                      <AlertCircle className="w-3.5 h-3.5" />
                      <span>{applyError}</span>
                    </div>
                  )}

                  <button
                    onClick={handleApply}
                    disabled={applying || !kycApproved}
                    className="w-full bg-gold hover:bg-gold/90 disabled:opacity-50 text-navy text-sm font-bold tracking-[0.2em] uppercase py-3.5 rounded-lg flex items-center justify-center gap-2 transition-colors"
                  >
                    {applying ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                    {applying ? 'Processing...' : `Apply for ${symbol}${fmt(amount)}`}
                  </button>

                  <p className="text-navy/40 text-[10px] text-center leading-relaxed">
                    By applying, you agree to repay {symbol}{calc ? fmt(calc.totalRepayable) : '0.00'} over {selectedProduct.tenureUnit === 'days' ? `${tenureDays} days` : `${Math.round(tenureDays / 30)} months`}.
                  </p>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ═════════ REPAY MODAL ═════════ */}
      <AnimatePresence>
        {repayLoan && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => !repaying && setRepayLoan(null)}
            className="fixed inset-0 z-50 bg-navy/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-4"
          >
            <motion.div
              initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl"
            >
              <div className="px-6 py-5 bg-navy text-cream flex justify-between items-center">
                <div>
                  <p className="text-cream font-bold text-base">Loan Repayment</p>
                  <p className="text-cream/50 text-xs">{getLoanProduct(repayLoan.productId)?.name}</p>
                </div>
                <button onClick={() => setRepayLoan(null)} className="p-1.5 hover:bg-cream/10 rounded">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="px-6 py-5 space-y-4">
                <div className="bg-navy/[0.03] rounded-lg p-4 space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-navy/50">Outstanding</span>
                    <span className="text-navy font-bold">{symbol}{fmt(repayLoan.balanceRemaining)}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-navy/50">Suggested EMI</span>
                    <span className="text-gold font-bold">{symbol}{fmt(repayLoan.periodicPayment)}</span>
                  </div>
                </div>

                <div>
                  <label className="text-navy/50 text-[10px] tracking-[0.2em] uppercase font-bold">Payment Amount</label>
                  <div className="mt-2 flex items-center gap-2 bg-cream border border-navy/15 rounded-lg px-4 py-3">
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={repayAmount}
                      onChange={(e) => { setRepayAmount(e.target.value); setRepayError(''); }}
                      className="flex-1 bg-transparent border-0 focus:outline-none text-navy text-xl font-bold"
                      autoFocus
                    />
                    <span className="text-navy/50 text-xs font-bold">{currency}</span>
                  </div>
                  <div className="flex gap-2 mt-2">
                    <button
                      onClick={() => setRepayAmount(repayLoan.periodicPayment.toString())}
                      className="flex-1 text-[10px] font-bold tracking-wider uppercase py-1.5 bg-navy/[0.04] hover:bg-navy/[0.08] text-navy rounded transition-colors"
                    >
                      EMI
                    </button>
                    <button
                      onClick={() => setRepayAmount(repayLoan.balanceRemaining.toString())}
                      className="flex-1 text-[10px] font-bold tracking-wider uppercase py-1.5 bg-gold/15 hover:bg-gold/25 text-gold rounded transition-colors"
                    >
                      Pay Off
                    </button>
                  </div>
                </div>

                {repayError && (
                  <div className="flex items-center gap-2 text-red-600 text-xs">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>{repayError}</span>
                  </div>
                )}

                <button
                  onClick={handleRepay}
                  disabled={repaying || !repayAmount}
                  className="w-full bg-gold hover:bg-gold/90 disabled:opacity-50 text-navy text-sm font-bold tracking-[0.2em] uppercase py-3.5 rounded-lg flex items-center justify-center gap-2 transition-colors"
                >
                  {repaying ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wallet className="w-4 h-4" />}
                  {repaying ? 'Processing...' : `Pay ${symbol}${fmt(repayAmount || 0)}`}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {loading && myLoans.length === 0 && (
        <div className="flex justify-center py-10">
          <Loader2 className="w-6 h-6 text-gold animate-spin" />
        </div>
      )}
    </div>
  );
}
