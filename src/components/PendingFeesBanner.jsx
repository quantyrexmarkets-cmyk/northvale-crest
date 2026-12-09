import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, ArrowRight, X, Info, Wallet, Clock, Loader2 } from 'lucide-react';
import { fees as feesApi } from '../lib/api';
import { COMPLIANCE_FEES, getColorClasses } from '../lib/feeTypes';
import { PaymentInstructionsModal } from './PaymentSubmitPanel';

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

export default function PendingFeesBanner({ currency = 'USD' }) {
  const [pending, setPending] = useState([]);
  const [total, setTotal] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [detailsFee, setDetailsFee] = useState(null);
  const [confirmFee, setConfirmFee] = useState(null);
  const [paying, setPaying] = useState(null);

  const symbol = CURRENCY_SYMBOLS[currency] || currency + ' ';

  const loadFees = async () => {
    try {
      const { pending: list = [], pendingTotal = 0 } = await feesApi.list();
      setPending(list);
      setTotal(pendingTotal);
    } catch (e) {
      console.error('PendingFeesBanner error', e);
    } finally {
      setLoaded(true);
    }
  };

  useEffect(() => {
    loadFees();
  }, []);

  if (!loaded || pending.length === 0) return null;

  const primaryFee = pending[0];
  const primaryMeta = COMPLIANCE_FEES[primaryFee?.type] || {};
  const primaryName = pending.length === 1
    ? (primaryMeta?.name || primaryMeta?.short || 'Compliance Validation')
    : `${pending.length} pending validation requirements`;

  const isAwaitingVerification = primaryFee?.status === 'awaiting_verification' || primaryFee?.status === 'under_review';

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="mb-6 w-full max-w-full overflow-hidden"
      >
        <div
          onClick={() => setDetailsFee(primaryFee)}
          className="cursor-pointer block bg-red-100/90 border border-red-200 rounded-xl p-4 sm:p-5 shadow-lg shadow-red-200/30 hover:bg-red-200/70 transition-all overflow-hidden max-w-full"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-red-700" />
              <h3 className="text-red-900 font-bold text-base leading-tight">
                {isAwaitingVerification ? 'Validation Under Review' : 'Action Required'}
              </h3>
            </div>
            {isAwaitingVerification && (
              <span className="px-2.5 py-0.5 bg-amber-500/20 text-amber-900 border border-amber-500/30 text-[9px] font-bold tracking-wider uppercase rounded-full">
                In Review
              </span>
            )}
          </div>
          <div className="h-px bg-red-300/60 my-4" />
          <p className="text-red-900/90 text-sm leading-relaxed font-light">
            Your <span className="font-semibold text-red-950">{primaryName}</span> {pending.length === 1 ? 'is' : 'are'} pending verification on your account.
            {pending.length === 1 ? ' Please tap below to complete the required validation and resume all transfer services.' : ''}
          </p>
          <div className="h-px bg-red-300/60 my-4" />
          <div className="flex flex-wrap items-end justify-between gap-3 sm:gap-4">
            <div>
              <p className="text-red-700/60 text-[9px] tracking-wider uppercase font-bold mb-1">Required Amount</p>
              <p className="text-red-900 font-bold text-base">{symbol}{fmt(total)}</p>
            </div>
            <button
              type="button"
              className="flex items-center gap-1.5 px-4 py-2 bg-red-700 text-white hover:bg-red-800 rounded-lg text-[11px] tracking-wider uppercase font-bold shrink-0 transition shadow-sm"
            >
              Complete Requirement <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </motion.div>

      {/* Requirement Details Modal */}
      <AnimatePresence>
        {detailsFee && (() => {
          const meta = COMPLIANCE_FEES[detailsFee.type] || {};
          const Icon = meta.icon || AlertTriangle;
          const colors = getColorClasses(meta.color || 'blue');
          return (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-[#0A1128]/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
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
                      <div className={`w-12 h-12 rounded-xl border ${colors.bg || 'bg-amber-50'} ${colors.text || 'text-amber-800'} ${colors.border || 'border-amber-200'} flex items-center justify-center flex-shrink-0`}>
                        <Icon className="w-6 h-6" />
                      </div>
                      <div>
                        <p className="text-[#0A1128]/50 text-[9px] tracking-[0.25em] uppercase font-bold">Requirement Notice</p>
                        <h3 className="text-[#0A1128] font-bold text-lg sm:text-xl tracking-tight leading-tight mt-0.5">{meta.name || 'Compliance Validation'}</h3>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setDetailsFee(null)}
                      className="p-1.5 text-[#0A1128]/40 hover:text-[#0A1128] hover:bg-navy/5 rounded transition"
                      aria-label="Close"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  <div className="space-y-4">
                    <p className="text-[#0A1128]/80 text-sm leading-relaxed">
                      <span className="font-semibold text-[#0A1128]">The verification process is to </span>
                      {meta.narrative || meta.description || 'confirm regulatory clearance and ensure the authenticity and security of all allocated funds.'}
                    </p>
                    <div className="flex items-start gap-2 bg-[#C6A87D]/10 border-l-2 border-[#C6A87D] p-3 rounded-r">
                      <Info className="w-4 h-4 text-[#A88B58] flex-shrink-0 mt-0.5" />
                      <p className="text-[#0A1128]/80 text-xs leading-relaxed">
                        A one-time deposit of <span className="font-bold text-[#0A1128]">{symbol}{fmt(detailsFee.amount)}</span> is required to {meta.purposeNarrative || meta.purpose || 'complete verification'}. In view of the volume of funds allocated to your account, this ensures regulatory clearance.
                      </p>
                    </div>
                    <div className="flex items-center justify-between pt-4 border-t border-[#0A1128]/10">
                      <div>
                        <p className="text-[#0A1128]/50 text-[10px] tracking-[0.2em] uppercase font-bold">Required Amount</p>
                        <p className="text-[#0A1128] font-bold text-2xl tracking-tight mt-0.5">{symbol}{fmt(detailsFee.amount)}</p>
                      </div>
                      <button
                        onClick={() => {
                          const f = detailsFee;
                          setDetailsFee(null);
                          setConfirmFee(f);
                        }}
                        className="px-5 py-3 bg-[#C6A87D] hover:bg-[#b59669] text-[#0A1128] text-xs font-bold tracking-[0.15em] uppercase rounded-lg flex items-center gap-2 transition-colors shadow-sm"
                      >
                        <Wallet className="w-4 h-4" /> Proceed to Complete
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          );
        })()}
      </AnimatePresence>

      {/* Payment Instructions & Proof Upload Modal */}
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
    </>
  );
}
