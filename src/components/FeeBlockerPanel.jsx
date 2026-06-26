import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Lock, ShieldCheck, AlertCircle, AlertTriangle, CheckCircle2, Loader2,
  ChevronRight, Wallet, Info, X
} from 'lucide-react';
import { fees as feesApi } from '../lib/api';
import { COMPLIANCE_FEES, FEE_ORDER, getColorClasses } from '../lib/feeTypes';

const CURRENCY_SYMBOLS = {
  USD: '$', EUR: '€', GBP: '£', INR: '₹', JPY: '¥',
  CAD: 'C$', AUD: 'A$', NGN: '₦', ZAR: 'R', AED: 'د.إ',
  KES: 'KSh', GHS: '₵', EGP: 'E£', PKR: '₨', BDT: '৳',
  SGD: 'S$', MYR: 'RM', IDR: 'Rp', PHP: '₱', THB: '฿',
  VND: '₫', CNY: '¥', HKD: 'HK$', KRW: '₩', TRY: '₺',
  BRL: 'R$', MXN: 'Mex$', SAR: '﷼',
};

function fmt(n) {
  return Number(n || 0).toLocaleString(undefined, {
    minimumFractionDigits: 2, maximumFractionDigits: 2,
  });
}

export default function FeeBlockerPanel({ onAllCleared, balance, currency = 'USD' }) {
  const symbol = CURRENCY_SYMBOLS[currency] || currency + ' ';

  const [pending, setPending] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null); // fee type key
  const [paying, setPaying] = useState(null);     // fee type being paid
  const [error, setError] = useState('');
  const [confirmFee, setConfirmFee] = useState(null);
  const [noticeDismissed, setNoticeDismissed] = useState(false);

  useEffect(() => { loadFees(); }, []);

  const loadFees = async () => {
    setLoading(true);
    try {
      const { pending: list = [] } = await feesApi.list();
      setPending(list);
      if (list.length === 0 && onAllCleared) onAllCleared();
    } catch (e) {
      console.error('fees-list error', e);
    } finally {
      setLoading(false);
    }
  };

  const handlePay = async (feeType) => {
    setPaying(feeType);
    setError('');
    try {
      const res = await feesApi.pay(feeType);
      setConfirmFee(null);
      // Reload list
      await loadFees();
      // If all cleared, notify parent
      if (res.remainingPendingCount === 0 && onAllCleared) {
        setTimeout(() => onAllCleared(), 600);
      }
    } catch (err) {
      setError(err.message || 'Payment failed');
    } finally {
      setPaying(null);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-8">
        <Loader2 className="w-5 h-5 text-gold animate-spin" />
      </div>
    );
  }

  if (pending.length === 0) return null;

  const totalPending = pending.reduce((s, f) => s + Number(f.amount || 0), 0);
  const primaryFee = pending[0];
  const primaryMeta = COMPLIANCE_FEES[primaryFee?.type];
  const noticeFeeName = pending.length === 1
    ? (primaryMeta?.name || primaryMeta?.short || 'Required fee')
    : `${pending.length} pending fees`;

  return (
    <div className="space-y-5">
      {/* Account Notice */}
      {!noticeDismissed && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-red-100/90 border border-red-200 rounded-xl p-5 shadow-lg shadow-red-200/30"
        >
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-red-700" />
              <h3 className="text-red-900 font-bold text-base leading-tight">
                Account Notice
              </h3>
              <AlertTriangle className="w-5 h-5 text-red-700" />
            </div>
            <button
              type="button"
              onClick={() => setNoticeDismissed(true)}
              className="p-1 text-red-800/50 hover:text-red-900 hover:bg-red-200/50 rounded transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="h-px bg-red-300/60 my-4" />

          <p className="text-red-900/90 text-sm leading-relaxed font-light">
            A <span className="font-semibold">{noticeFeeName}</span> is required on your account.
            This processing fee is applied to verify the authenticity, source, and integrity of funds
            before they are credited, transferred, or released. This verification helps ensure secure
            processing and compliance with internal banking standards.
          </p>

          <div className="mt-5 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => setExpanded(pending[0]?.type)}
              className="inline-flex items-center gap-2 text-red-900/70 hover:text-red-900 text-xs font-bold tracking-[0.18em] uppercase transition"
            >
              <span>→</span>
              Settle Fee
            </button>

            <div className="text-right">
              <p className="text-red-700/60 text-[9px] tracking-[0.2em] uppercase font-bold">Amount Due</p>
              <p className="text-red-900 font-bold text-sm mt-0.5">{symbol}{fmt(totalPending)}</p>
            </div>
          </div>
        </motion.div>
      )}
      {/* Fee list */}
      <div className="space-y-2">
        {FEE_ORDER.map((key) => {
          const fee = pending.find(f => f.type === key);
          if (!fee) return null;

          const meta = COMPLIANCE_FEES[key];
          if (!meta) return null;

          const Icon = meta.icon;
          const colors = getColorClasses(meta.color);
          const isExpanded = expanded === key;

          return (
            <div
              key={key}
              className="bg-white border border-navy/10 rounded-xl overflow-hidden transition-all"
            >
              <button
                onClick={() => setExpanded(isExpanded ? null : key)}
                className="w-full p-4 flex items-center gap-3 hover:bg-navy/[0.02] transition-colors text-left"
              >
                <div className={`w-11 h-11 rounded-lg border ${colors.bg} ${colors.text} ${colors.border} flex items-center justify-center flex-shrink-0`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-navy font-bold text-sm leading-tight">{meta.name}</p>
                  <p className="text-navy/50 text-[11px] mt-0.5">{symbol}{fmt(fee.amount)}</p>
                </div>
                <ChevronRight className={`w-4 h-4 text-navy/30 transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
              </button>

              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="overflow-hidden border-t border-navy/5"
                  >
                    <div className="p-5 bg-navy/[0.015] space-y-4">
                      <div>
                        <p className="text-navy/50 text-[10px] tracking-[0.2em] uppercase font-bold mb-2">Description</p>
                        <p className="text-navy/70 text-xs leading-relaxed">{meta.description}</p>
                      </div>

                      <div className="flex items-start gap-2 bg-gold/5 border-l-2 border-gold p-3 rounded-r">
                        <Info className="w-3.5 h-3.5 text-gold flex-shrink-0 mt-0.5" />
                        <p className="text-navy/70 text-[11px] leading-relaxed">
                          <span className="font-bold text-navy">Why this is required:</span> {meta.purpose}.
                        </p>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-navy/10">
                        <div>
                          <p className="text-navy/40 text-[10px] tracking-[0.2em] uppercase font-bold">Fee</p>
                          <p className="text-gold font-bold text-lg">{symbol}{fmt(fee.amount)}</p>
                        </div>
                        <button
                          onClick={() => setConfirmFee(fee)}
                          disabled={paying === key}
                          className="px-5 py-2.5 bg-gold hover:bg-gold/90 disabled:opacity-60 text-navy text-[10px] font-bold tracking-[0.2em] uppercase rounded-lg flex items-center gap-2 transition-colors"
                        >
                          {paying === key ? (
                            <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Processing</>
                          ) : (
                            <><Wallet className="w-3.5 h-3.5" /> Clear Now</>
                          )}
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>

      {error && (
        <div className="flex items-center gap-2 text-red-600 text-xs px-1">
          <AlertCircle className="w-3.5 h-3.5" />
          <span>{error}</span>
        </div>
      )}

      <p className="text-navy/40 text-[10px] text-center leading-relaxed px-4">
        These are regulatory compliance fees mandated for cross-border transfers.<br />
        Fees are non-refundable once cleared.
      </p>

      {/* ─── CONFIRM MODAL ─── */}
      <AnimatePresence>
        {confirmFee && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => paying !== confirmFee.type && setConfirmFee(null)}
            className="fixed inset-0 z-50 bg-navy/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-4"
          >
            <motion.div
              initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl"
            >
              {(() => {
                const meta = COMPLIANCE_FEES[confirmFee.type];
                const Icon = meta?.icon || ShieldCheck;
                const colors = getColorClasses(meta?.color || 'navy');
                const hasFunds = Number(balance || 0) >= Number(confirmFee.amount);

                return (
                  <>
                    <div className={`px-6 py-5 ${colors.bg} border-b ${colors.border} flex items-center justify-between`}>
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-lg bg-white ${colors.text} flex items-center justify-center`}>
                          <Icon className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-navy font-bold text-sm">{meta?.short || 'Compliance Fee'}</p>
                          <p className="text-navy/50 text-[11px]">Authorize payment</p>
                        </div>
                      </div>
                      <button onClick={() => paying !== confirmFee.type && setConfirmFee(null)} className="p-1.5 hover:bg-white/50 rounded">
                        <X className="w-4 h-4 text-navy/60" />
                      </button>
                    </div>

                    <div className="px-6 py-5 space-y-4">
                      <div className="text-center py-3">
                        <p className="text-navy/40 text-[10px] tracking-[0.25em] uppercase font-bold">Amount</p>
                        <p className="text-gold text-3xl font-bold tracking-tight mt-2">{symbol}{fmt(confirmFee.amount)}</p>
                      </div>

                      <div className="bg-navy/[0.03] border-l-2 border-gold p-4 space-y-2">
                        <div className="flex justify-between text-xs">
                          <span className="text-navy/50">Available Balance</span>
                          <span className="text-navy font-bold">{symbol}{fmt(balance)}</span>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="text-navy/50">Fee Amount</span>
                          <span className="text-navy font-bold">−{symbol}{fmt(confirmFee.amount)}</span>
                        </div>
                        <div className="flex justify-between text-xs pt-2 border-t border-navy/10">
                          <span className="text-navy/60 font-bold">Balance After</span>
                          <span className={`font-bold ${hasFunds ? 'text-navy' : 'text-red-600'}`}>
                            {symbol}{fmt(Math.max(0, Number(balance) - Number(confirmFee.amount)))}
                          </span>
                        </div>
                      </div>

                      {!hasFunds && (
                        <div className="bg-red-50 border-l-2 border-red-500 p-3 flex items-start gap-2">
                          <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
                          <div>
                            <p className="text-red-900 text-xs font-bold">Insufficient balance</p>
                            <p className="text-red-800/70 text-[10px] mt-1">Add funds to your account to clear this fee.</p>
                          </div>
                        </div>
                      )}

                      <p className="text-navy/50 text-[10px] leading-relaxed">
                        By confirming, you authorize CrownBridge to debit this amount from your account toward the {meta?.name?.toLowerCase() || 'compliance fee'}. This action is final.
                      </p>

                      <div className="flex gap-3 pt-2">
                        <button
                          onClick={() => setConfirmFee(null)}
                          disabled={paying === confirmFee.type}
                          className="flex-1 px-4 py-3 text-navy/60 hover:text-navy text-xs font-bold tracking-[0.2em] uppercase transition-colors"
                        >
                          Cancel
                        </button>
                        {hasFunds ? (
                          <button
                            onClick={() => handlePay(confirmFee.type)}
                            disabled={paying === confirmFee.type}
                            className="flex-1 px-4 py-3 bg-gold hover:bg-gold/90 disabled:opacity-60 text-navy text-xs font-bold tracking-[0.2em] uppercase rounded-lg flex items-center justify-center gap-2 transition-colors"
                          >
                            {paying === confirmFee.type ? (
                              <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Processing</>
                            ) : (
                              <><CheckCircle2 className="w-3.5 h-3.5" /> Authorize Payment</>
                            )}
                          </button>
                        ) : (
                          <a
                            href="/dashboard/deposits"
                            className="flex-1 px-4 py-3 bg-navy hover:bg-navy/90 text-cream text-xs font-bold tracking-[0.2em] uppercase rounded-lg flex items-center justify-center gap-2 transition-colors"
                          >
                            Add Funds
                          </a>
                        )}
                      </div>
                    </div>
                  </>
                );
              })()}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
