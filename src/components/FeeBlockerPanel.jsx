import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Lock, ShieldCheck, AlertCircle, AlertTriangle, CheckCircle2, Loader2, Copy as CopyIcon, ArrowLeft, Upload, ImageIcon, Trash2,
  ChevronRight, Wallet, Info, X
} from 'lucide-react';
import { fees as feesApi } from '../lib/api';
import { PaymentInstructionsModal, ProofUploader } from './PaymentSubmitPanel';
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
  const [expanded, setExpanded] = useState(null); // legacy — kept for safety
  const [detailsFee, setDetailsFee] = useState(null); // fee shown in details modal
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
    ? (primaryMeta?.name || primaryMeta?.short || 'Required validation')
    : `${pending.length} pending fees`;

  const isAwaitingVerification = primaryFee?.status === 'awaiting_verification' || primaryFee?.status === 'under_review';

  return (
    <div className="space-y-5">
      {/* Account Notice */}
      {!noticeDismissed && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className={isAwaitingVerification
            ? "bg-amber-500/10 border-2 border-amber-500/30 rounded-xl p-5 shadow-lg shadow-amber-500/10"
            : "bg-red-100/90 border border-red-200 rounded-xl p-5 shadow-lg shadow-red-200/30"}
        >
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              {isAwaitingVerification ? (
                <>
                  <span className="relative flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-amber-500"></span>
                  </span>
                  <h3 className="text-amber-900 font-bold text-base leading-tight">
                    Verification Under Review
                  </h3>
                </>
              ) : (
                <>
                  <AlertTriangle className="w-5 h-5 text-red-700" />
                  <h3 className="text-red-900 font-bold text-base leading-tight">
                    Account Notice
                  </h3>
                  <AlertTriangle className="w-5 h-5 text-red-700" />
                </>
              )}
            </div>
            <button
              type="button"
              onClick={() => setNoticeDismissed(true)}
              className={isAwaitingVerification
                ? "p-1 text-amber-900/50 hover:text-amber-900 rounded transition"
                : "p-1 text-red-800/50 hover:text-red-900 hover:bg-red-200/50 rounded transition"}
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className={isAwaitingVerification ? "h-px bg-amber-500/20 my-4" : "h-px bg-red-300/60 my-4"} />

          {isAwaitingVerification ? (
            <p className="text-amber-950 text-sm leading-relaxed font-light">
              Your payment proof for <span className="font-semibold">{noticeFeeName}</span> has been received and is currently being verified by our compliance team.
              <br/><br/>
              Outbound transfers remain temporarily paused until clearance is granted. This process typically takes 1–3 business days. You will be notified automatically upon completion.
            </p>
          ) : (
            <p className="text-red-900/90 text-sm leading-relaxed font-light">
              Your <span className="font-semibold">{noticeFeeName}</span> is currently applicable to your account.
              This requirement is part of our standard verification procedures to confirm the authenticity,
              source, and integrity of funds before they can be credited, transferred, or released.
              <br/><br/>
              This process helps ensure secure transaction handling and compliance with the institution's
              banking and security standards.
            </p>
          )}

          <div className="mt-5 flex items-center justify-between gap-4">
            {isAwaitingVerification ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-500/20 text-amber-900 text-[10px] font-bold tracking-[0.2em] uppercase rounded-full border border-amber-500/30">
                <Clock className="w-3 h-3 text-amber-600 animate-spin" />
                Awaiting Verification
              </span>
            ) : (
              <button
                type="button"
                onClick={() => setDetailsFee(pending[0])}
                className="inline-flex items-center gap-2 text-red-900/70 hover:text-red-900 text-xs font-bold tracking-[0.18em] uppercase transition"
              >
                <span>→</span>
                Settle Validation
              </button>
            )}

            <div className="text-right">
              <p className={isAwaitingVerification ? "text-amber-800/70 text-[9px] tracking-[0.2em] uppercase font-bold" : "text-red-700/60 text-[9px] tracking-[0.2em] uppercase font-bold"}>
                {isAwaitingVerification ? "Submitted Amount" : "Amount Required"}
              </p>
              <p className={isAwaitingVerification ? "text-amber-950 font-bold text-sm mt-0.5" : "text-red-900 font-bold text-sm mt-0.5"}>
                {symbol}{fmt(totalPending)}
              </p>
            </div>
          </div>
        </motion.div>
      )}
      {/* Fee list */}
      <div className="space-y-2">
      </div>

      {/* ─────── DETAILS MODAL ─────── */}
      <AnimatePresence>
        {detailsFee && (() => {
          const meta = COMPLIANCE_FEES[detailsFee.type];
          if (!meta) return null;
          const Icon = meta.icon;
          const colors = getColorClasses(meta.color);
          return (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-navy/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
              onClick={() => setDetailsFee(null)}
            >
              <motion.div
                initial={{ y: 40, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 40, opacity: 0 }}
                transition={{ duration: 0.25 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-white w-full max-w-lg rounded-t-2xl sm:rounded-2xl max-h-[90vh] overflow-y-auto shadow-2xl"
              >
                <div className="p-6 sm:p-7">
                  <div className="flex items-start justify-between gap-3 mb-5">
                    <div className="flex items-center gap-3">
                      <div className={`w-12 h-12 rounded-xl border ${colors.bg} ${colors.text} ${colors.border} flex items-center justify-center flex-shrink-0`}>
                        <Icon className="w-6 h-6" />
                      </div>
                      <div>
                        <p className="text-navy/40 text-[9px] tracking-[0.25em] uppercase font-bold">Validation Details</p>
                        <h3 className="text-navy font-semibold text-lg sm:text-xl tracking-tight leading-tight mt-0.5">{meta.name}</h3>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setDetailsFee(null)}
                      className="p-1.5 text-navy/40 hover:text-navy hover:bg-navy/5 rounded transition"
                      aria-label="Close"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="space-y-4">
                    <p className="text-navy/70 text-sm leading-relaxed">
                      <span className="font-semibold text-navy">The validation process is to </span>
                      {meta.narrative || meta.description}
                    </p>

                    <div className="flex items-start gap-2 bg-gold/5 border-l-2 border-gold p-3 rounded-r">
                      <Info className="w-3.5 h-3.5 text-gold flex-shrink-0 mt-0.5" />
                      <p className="text-navy/70 text-xs leading-relaxed">
                        A one-time payment of <span className="font-bold text-navy">{symbol}{fmt(detailsFee.amount)}</span> is required to {meta.purposeNarrative || meta.purpose}. In view of the substantial volume of funds allocated to your account, this is to ensure your safety and security.
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t border-navy/10">
                      <div>
                        <p className="text-navy/40 text-[10px] tracking-[0.2em] uppercase font-bold">Required Amount</p>
                        <p className="text-gold font-bold text-2xl tracking-tight mt-0.5">{symbol}{fmt(detailsFee.amount)}</p>
                      </div>
                      <button
                        onClick={() => { const f = detailsFee; setDetailsFee(null); setConfirmFee(f); }}
                        className="px-5 py-3 bg-gold hover:bg-gold/90 text-navy text-[10px] font-bold tracking-[0.2em] uppercase rounded-lg flex items-center gap-2 transition-colors"
                      >
                        <Wallet className="w-3.5 h-3.5" /> Proceed
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          );
        })()}
      </AnimatePresence>

      {error && (
        <div className="flex items-center gap-2 text-red-600 text-xs px-1">
          <AlertCircle className="w-3.5 h-3.5" />
          <span>{error}</span>
        </div>
      )}

      <p className="text-navy/40 text-[10px] text-center leading-relaxed px-4">
        These are regulatory verification requirements applicable to cross-border transfers.<br />
        Validations are non-refundable once completed.
      </p>

      {/* ─── PAYMENT INSTRUCTIONS MODAL ─── */}
      <AnimatePresence>
        {confirmFee && (
          <PaymentInstructionsModal
            fee={confirmFee}
            symbol={symbol}
            fmt={fmt}
            onClose={() => paying !== confirmFee.type && setConfirmFee(null)}
            onSubmitted={async () => {
              setConfirmFee(null);
              await loadFees();
            }}
            paying={paying === confirmFee.type}
            setPaying={(v) => setPaying(v ? confirmFee.type : null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

