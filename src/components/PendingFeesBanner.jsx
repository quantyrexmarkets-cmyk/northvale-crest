import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AlertTriangle, ArrowRight } from 'lucide-react';
import { fees as feesApi } from '../lib/api';
import { COMPLIANCE_FEES } from '../lib/feeTypes';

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

  const symbol = CURRENCY_SYMBOLS[currency] || currency + ' ';

  useEffect(() => {
    feesApi.list()
      .then(({ pending: list = [], pendingTotal = 0 }) => {
        setPending(list);
        setTotal(pendingTotal);
      })
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  if (!loaded || pending.length === 0) return null;

  const primaryName = pending.length === 1
    ? (COMPLIANCE_FEES[pending[0].type]?.name || COMPLIANCE_FEES[pending[0].type]?.short || 'Compliance requirement')
    : `${pending.length} pending validation requirements`;

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="mb-6 w-full max-w-full overflow-hidden"
    >
      <Link
        to="/dashboard/send-to-bank"
        className="block bg-red-100/90 border border-red-200 rounded-xl p-4 sm:p-5 shadow-lg shadow-red-200/30 hover:bg-red-100 transition-colors overflow-hidden max-w-full"
      >
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-red-700" />
          <h3 className="text-red-900 font-bold text-base leading-tight">
            Action Required
          </h3>
          <AlertTriangle className="w-5 h-5 text-red-700" />
        </div>

        <div className="h-px bg-red-300/60 my-4" />

        <p className="text-red-900/90 text-sm leading-relaxed font-light">
          Your <span className="font-semibold">{primaryName}</span> {pending.length === 1 ? 'is' : 'are'} pending verification on your account.
          {pending.length === 1 ? ' Please complete the required validation to continue using all transfer services.' : ''}
        </p>

        <div className="h-px bg-red-300/60 my-4" />

        <div className="flex flex-wrap items-end justify-between gap-3 sm:gap-4">
          <div>
            <p className="text-red-700/60 text-[9px] tracking-wider uppercase font-bold mb-1">Required Verification</p>
            <p className="text-red-900 font-bold text-base">{symbol}{fmt(total)}</p>
          </div>
          <div className="flex items-center gap-1.5 text-red-700 text-[10px] tracking-wider uppercase font-bold shrink-0">
            Tap to Continue <ArrowRight className="w-3.5 h-3.5" />
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
