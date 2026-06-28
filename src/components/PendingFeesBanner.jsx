import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Lock, ChevronRight } from 'lucide-react';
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

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="mb-6"
    >
      <Link
        to="/dashboard/send-to-bank"
        className="group relative block bg-gradient-to-br from-red-100 via-red-100 to-red-200/70 rounded-xl overflow-hidden border border-red-300 hover:border-red-400 shadow-lg shadow-red-300/40 transition-all"
      >
        <div className="absolute -top-16 -right-16 w-40 h-40 bg-red-300/30 rounded-full blur-3xl pointer-events-none" />

        <div className="relative px-5 py-4 flex items-center gap-4">
          <div className="w-11 h-11 rounded-lg bg-gold/15 border border-gold/30 flex items-center justify-center flex-shrink-0">
            <Lock className="w-5 h-5 text-gold" />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <p className="text-red-700 text-[10px] tracking-[0.3em] uppercase font-bold">Action Required</p>
              <span className="w-1 h-1 rounded-full bg-gold/40" />
              <p className="text-white/60 text-[10px] tracking-wider uppercase">{pending.length} pending</p>
            </div>
            <p className="text-red-900 font-bold text-sm mt-1 truncate">
              {pending.length === 1
                ? `${COMPLIANCE_FEES[pending[0].type]?.short || COMPLIANCE_FEES[pending[0].type]?.name || 'Compliance requirement'} pending`
                : `${pending.length} compliance requirements pending`}
            </p>
            <p className="text-red-700/80 text-[11px] mt-0.5">
              Due: <span className="text-red-700 font-bold">{symbol}{fmt(total)}</span> · Tap to complete
            </p>
          </div>

          <ChevronRight className="w-4 h-4 text-red-400 group-hover:text-red-700 group-hover:translate-x-1 transition-all flex-shrink-0" />
        </div>
      </Link>
    </motion.div>
  );
}
