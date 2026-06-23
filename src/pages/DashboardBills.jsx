import { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Zap, Smartphone, Tv, Wifi, Droplet, Landmark,
  ArrowRight, ChevronLeft, CheckCircle2, AlertCircle,
  Loader2, X, Receipt, Search, Clock
} from 'lucide-react';
import { bills } from '../lib/api';
import { BILL_CATEGORIES, getCategoryProviders } from '../lib/billProviders';

const CURRENCY_SYMBOLS = {
  USD: '$', EUR: '€', GBP: '£', INR: '₹', JPY: '¥',
  CAD: 'C$', AUD: 'A$', NGN: '₦', ZAR: 'R', AED: 'د.إ',
  KES: 'KSh', GHS: '₵', EGP: 'E£', PKR: '₨', BDT: '৳',
  SGD: 'S$', MYR: 'RM', IDR: 'Rp', PHP: '₱', THB: '฿',
  VND: '₫', CNY: '¥', HKD: 'HK$', KRW: '₩', TRY: '₺',
  BRL: 'R$', MXN: 'Mex$', SAR: '﷼',
};

const ICONS = { Zap, Smartphone, Tv, Wifi, Droplet, Landmark };

const COLOR_CLASSES = {
  amber:  { bg: 'bg-amber-50',  text: 'text-amber-600',  ring: 'ring-amber-200' },
  green:  { bg: 'bg-green-50',  text: 'text-green-600',  ring: 'ring-green-200' },
  purple: { bg: 'bg-purple-50', text: 'text-purple-600', ring: 'ring-purple-200' },
  blue:   { bg: 'bg-blue-50',   text: 'text-blue-600',   ring: 'ring-blue-200' },
  cyan:   { bg: 'bg-cyan-50',   text: 'text-cyan-600',   ring: 'ring-cyan-200' },
  navy:   { bg: 'bg-navy/[0.06]', text: 'text-navy',     ring: 'ring-navy/20' },
};

function formatAmount(n) {
  return Number(n || 0).toLocaleString(undefined, {
    minimumFractionDigits: 2, maximumFractionDigits: 2,
  });
}

export default function DashboardBills() {
  const { profile } = useOutletContext();
  const country = profile?.country || 'US';
  const currency = profile?.currency || 'USD';
  const symbol = CURRENCY_SYMBOLS[currency] || currency + ' ';
  const balance = profile?.balance || 0;

  const [step, setStep] = useState(1); // 1=category, 2=provider, 3=details, 4=confirm, 5=done
  const [category, setCategory] = useState(null);
  const [provider, setProvider] = useState('');
  const [customerId, setCustomerId] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [amount, setAmount] = useState('');
  const [plan, setPlan] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState(null);

  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    bills.history().then(({ bills: items }) => setHistory(items || [])).catch(() => {});
  }, [receipt]);

  const reset = () => {
    setStep(1);
    setCategory(null);
    setProvider('');
    setCustomerId('');
    setCustomerName('');
    setAmount('');
    setPlan('');
    setError('');
    setReceipt(null);
  };

  const handlePay = async () => {
    setError('');
    const amt = Number(amount);
    if (!amt || amt <= 0) return setError('Enter a valid amount');
    if (amt > balance) return setError('Insufficient balance');

    setLoading(true);
    try {
      const res = await bills.pay({
        category: category.key,
        provider,
        customerId,
        customerName,
        amount: amt,
        plan,
      });
      setReceipt(res);
      setStep(5);
    } catch (err) {
      setError(err.message || 'Payment failed');
    } finally {
      setLoading(false);
    }
  };

  const STEPS = ['Category', 'Provider', 'Details', 'Confirm'];

  // ─────────────────────── RENDER ───────────────────────
  return (
    <div className="max-w-xl mx-auto px-1 pb-12">

      {/* Progress */}
      {step < 5 && (
        <>
          <div className="flex items-end justify-between mb-3 mt-2">
            <p className="text-navy/60 text-[10px] tracking-[0.3em] uppercase font-semibold">
              Step {step} of 4
            </p>
            <p className="text-gold text-xs font-bold tracking-wide">{STEPS[step - 1]}</p>
          </div>
          <div className="h-[3px] bg-navy/10 rounded-full overflow-hidden mb-10">
            <motion.div
              className="h-full bg-gold"
              initial={{ width: 0 }}
              animate={{ width: `${(step / 4) * 100}%` }}
              transition={{ duration: 0.4 }}
            />
          </div>
        </>
      )}

      {/* History toggle */}
      {step === 1 && history.length > 0 && (
        <button
          onClick={() => setShowHistory(true)}
          className="mb-6 flex items-center gap-2 text-navy/60 hover:text-gold text-[10px] tracking-[0.25em] uppercase font-semibold transition-colors"
        >
          <Clock className="w-3 h-3" />
          View History ({history.length})
        </button>
      )}

      <AnimatePresence mode="wait">
        {/* ═══════════ STEP 1: CATEGORY ═══════════ */}
        {step === 1 && (
          <motion.div
            key="step1"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="h-px w-8 bg-gold" />
              <p className="text-gold text-[10px] tracking-[0.3em] uppercase font-semibold">Step 1 · Category</p>
            </div>

            <h1 className="text-3xl md:text-4xl font-bold text-navy leading-tight mb-3">
              Pay your<br />
              <span className="text-gold">bills.</span>
            </h1>
            <p className="text-navy/60 text-sm leading-relaxed mb-10">
              Settle utilities, airtime, subscriptions and more — instantly.
            </p>

            <div className="grid grid-cols-2 gap-3">
              {BILL_CATEGORIES.map((cat) => {
                const Icon = ICONS[cat.icon];
                const colors = COLOR_CLASSES[cat.color];
                return (
                  <button
                    key={cat.key}
                    onClick={() => { setCategory(cat); setStep(2); }}
                    className={`group p-5 bg-white border border-navy/10 hover:border-gold/40 transition-all text-left rounded-lg`}
                  >
                    <div className={`w-11 h-11 ${colors.bg} ${colors.text} rounded-lg flex items-center justify-center mb-3`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <p className="text-navy font-bold text-sm">{cat.label}</p>
                    <p className="text-navy/40 text-[10px] mt-1 group-hover:text-gold transition-colors">Select →</p>
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* ═══════════ STEP 2: PROVIDER ═══════════ */}
        {step === 2 && category && (
          <motion.div
            key="step2"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
          >
            <button
              onClick={() => setStep(1)}
              className="mb-6 flex items-center gap-1.5 text-navy/60 hover:text-gold text-[10px] tracking-[0.25em] uppercase font-semibold transition-colors"
            >
              <ChevronLeft className="w-3 h-3" /> Back
            </button>

            <div className="flex items-center gap-3 mb-6">
              <div className="h-px w-8 bg-gold" />
              <p className="text-gold text-[10px] tracking-[0.3em] uppercase font-semibold">Step 2 · Provider</p>
            </div>

            <h1 className="text-3xl font-bold text-navy leading-tight mb-3">
              Choose a<br />
              <span className="text-gold">{category.label.toLowerCase()} provider.</span>
            </h1>
            <p className="text-navy/60 text-sm leading-relaxed mb-10">
              We show providers available in your country.
            </p>

            <div className="space-y-2">
              {getCategoryProviders(country, category.key).map((p) => (
                <button
                  key={p}
                  onClick={() => { setProvider(p); setStep(3); }}
                  className="w-full flex items-center justify-between p-4 bg-white border border-navy/10 hover:border-gold/40 transition-all rounded-lg group"
                >
                  <span className="text-navy font-semibold text-sm">{p}</span>
                  <ArrowRight className="w-4 h-4 text-navy/30 group-hover:text-gold transition-colors" />
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {/* ═══════════ STEP 3: DETAILS ═══════════ */}
        {step === 3 && (
          <motion.div
            key="step3"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="space-y-7"
          >
            <button
              onClick={() => setStep(2)}
              className="flex items-center gap-1.5 text-navy/60 hover:text-gold text-[10px] tracking-[0.25em] uppercase font-semibold transition-colors"
            >
              <ChevronLeft className="w-3 h-3" /> Back
            </button>

            <div>
              <div className="flex items-center gap-3 mb-6">
                <div className="h-px w-8 bg-gold" />
                <p className="text-gold text-[10px] tracking-[0.3em] uppercase font-semibold">Step 3 · Details</p>
              </div>
              <h1 className="text-3xl font-bold text-navy leading-tight mb-2">
                Enter your<br />
                <span className="text-gold">{category.label.toLowerCase()} details.</span>
              </h1>
              <p className="text-navy/50 text-xs mt-3">{provider}</p>
            </div>

            {/* Customer ID / meter / phone */}
            <div className="relative">
              <input
                type="text"
                id="customerId"
                value={customerId}
                onChange={(e) => setCustomerId(e.target.value)}
                placeholder=" "
                required
                className="peer w-full bg-transparent border-0 border-b-2 border-navy/40 px-0 py-3 text-navy text-base font-mono tracking-wider placeholder-transparent focus:outline-none focus:border-gold transition-colors"
              />
              <label
                htmlFor="customerId"
                className="absolute left-0 -top-2 text-xs text-navy/80 tracking-[0.15em] uppercase font-semibold transition-all duration-300 peer-placeholder-shown:top-3 peer-placeholder-shown:text-base peer-placeholder-shown:text-navy/50 peer-placeholder-shown:tracking-normal peer-placeholder-shown:normal-case peer-placeholder-shown:font-normal peer-focus:-top-2 peer-focus:text-xs peer-focus:text-gold peer-focus:tracking-[0.15em] peer-focus:uppercase peer-focus:font-semibold"
              >
                {category.key === 'electricity' ? 'Meter Number'
                  : category.key === 'airtime' ? 'Phone Number'
                  : category.key === 'tv' ? 'Smart Card / Subscription ID'
                  : category.key === 'internet' ? 'Account / Customer ID'
                  : category.key === 'water' ? 'Account Number'
                  : 'Reference Number'}
              </label>
            </div>

            {/* Optional plan */}
            {(category.key === 'tv' || category.key === 'internet') && (
              <div className="relative">
                <input
                  type="text"
                  id="plan"
                  value={plan}
                  onChange={(e) => setPlan(e.target.value)}
                  placeholder=" "
                  className="peer w-full bg-transparent border-0 border-b-2 border-navy/40 px-0 py-3 text-navy text-base placeholder-transparent focus:outline-none focus:border-gold transition-colors"
                />
                <label
                  htmlFor="plan"
                  className="absolute left-0 -top-2 text-xs text-navy/80 tracking-[0.15em] uppercase font-semibold transition-all duration-300 peer-placeholder-shown:top-3 peer-placeholder-shown:text-base peer-placeholder-shown:text-navy/50 peer-placeholder-shown:tracking-normal peer-placeholder-shown:normal-case peer-placeholder-shown:font-normal peer-focus:-top-2 peer-focus:text-xs peer-focus:text-gold peer-focus:tracking-[0.15em] peer-focus:uppercase peer-focus:font-semibold"
                >
                  Plan (optional)
                </label>
              </div>
            )}

            {/* Amount */}
            <div className="relative">
              <input
                type="number"
                step="0.01"
                min="0"
                id="amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder=" "
                required
                className="peer w-full bg-transparent border-0 border-b-2 border-navy/40 px-0 py-3 text-navy text-2xl font-bold tracking-tight placeholder-transparent focus:outline-none focus:border-gold transition-colors"
              />
              <label
                htmlFor="amount"
                className="absolute left-0 -top-2 text-xs text-navy/80 tracking-[0.15em] uppercase font-semibold transition-all duration-300 peer-placeholder-shown:top-3 peer-placeholder-shown:text-base peer-placeholder-shown:text-navy/50 peer-placeholder-shown:tracking-normal peer-placeholder-shown:normal-case peer-placeholder-shown:font-normal peer-focus:-top-2 peer-focus:text-xs peer-focus:text-gold peer-focus:tracking-[0.15em] peer-focus:uppercase peer-focus:font-semibold"
              >
                Amount ({currency})
              </label>
              <p className="mt-2 text-[10px] text-navy/50 tracking-wide">
                Balance: {symbol}{formatAmount(balance)}
              </p>
            </div>

            {error && (
              <div className="flex items-center gap-2 text-red-600 text-xs">
                <AlertCircle className="w-3.5 h-3.5" />
                <span>{error}</span>
              </div>
            )}

            <button
              onClick={() => {
                if (!customerId.trim()) return setError('Enter customer details');
                if (!amount || Number(amount) <= 0) return setError('Enter a valid amount');
                if (Number(amount) > balance) return setError('Insufficient balance');
                setError('');
                setStep(4);
              }}
              className="w-full bg-navy text-cream hover:bg-navy/90 text-sm font-bold tracking-[0.2em] uppercase py-4 rounded-lg flex items-center justify-center gap-2 transition-colors"
            >
              Continue <ArrowRight className="w-4 h-4" />
            </button>
          </motion.div>
        )}

        {/* ═══════════ STEP 4: CONFIRM ═══════════ */}
        {step === 4 && (
          <motion.div
            key="step4"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="space-y-7"
          >
            <button
              onClick={() => setStep(3)}
              className="flex items-center gap-1.5 text-navy/60 hover:text-gold text-[10px] tracking-[0.25em] uppercase font-semibold transition-colors"
            >
              <ChevronLeft className="w-3 h-3" /> Back
            </button>

            <div>
              <div className="flex items-center gap-3 mb-6">
                <div className="h-px w-8 bg-gold" />
                <p className="text-gold text-[10px] tracking-[0.3em] uppercase font-semibold">Step 4 · Confirm</p>
              </div>
              <h1 className="text-3xl font-bold text-navy leading-tight">
                Review your<br />
                <span className="text-gold">payment.</span>
              </h1>
            </div>

            {/* Summary card */}
            <div className="bg-white border border-navy/10 rounded-xl overflow-hidden">
              <div className="px-6 py-5 bg-navy text-cream text-center">
                <p className="text-cream/50 text-[10px] tracking-[0.3em] uppercase font-bold">You're paying</p>
                <p className="text-gold text-4xl font-bold tracking-tight mt-2">{symbol}{formatAmount(amount)}</p>
                <p className="text-cream/60 text-xs mt-1">to {provider}</p>
              </div>
              <div className="divide-y divide-navy/5">
                <div className="px-6 py-3.5 flex justify-between">
                  <span className="text-navy/50 text-xs uppercase tracking-wider font-semibold">Category</span>
                  <span className="text-navy text-sm font-semibold">{category.label}</span>
                </div>
                <div className="px-6 py-3.5 flex justify-between">
                  <span className="text-navy/50 text-xs uppercase tracking-wider font-semibold">Reference</span>
                  <span className="text-navy text-sm font-mono font-semibold">{customerId}</span>
                </div>
                {plan && (
                  <div className="px-6 py-3.5 flex justify-between">
                    <span className="text-navy/50 text-xs uppercase tracking-wider font-semibold">Plan</span>
                    <span className="text-navy text-sm font-semibold">{plan}</span>
                  </div>
                )}
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 text-red-600 text-xs">
                <AlertCircle className="w-3.5 h-3.5" />
                <span>{error}</span>
              </div>
            )}

            <button
              onClick={handlePay}
              disabled={loading}
              className="w-full bg-gold hover:bg-gold/90 disabled:opacity-60 text-navy text-sm font-bold tracking-[0.2em] uppercase py-4 rounded-lg flex items-center justify-center gap-2 transition-colors"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
              {loading ? 'Processing...' : 'Confirm Payment'}
            </button>
          </motion.div>
        )}

        {/* ═══════════ STEP 5: RECEIPT ═══════════ */}
        {step === 5 && receipt && (
          <motion.div
            key="step5"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center space-y-6"
          >
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8 text-green-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-navy">Payment Successful</h1>
              <p className="text-navy/60 text-sm mt-2">Your bill has been settled</p>
            </div>

            <div className="bg-white border border-navy/10 rounded-xl overflow-hidden text-left">
              <div className="px-6 py-5 bg-navy text-cream text-center">
                <p className="text-cream/50 text-[10px] tracking-[0.3em] uppercase font-bold">Paid</p>
                <p className="text-gold text-3xl font-bold tracking-tight mt-2">{symbol}{formatAmount(receipt.receipt.amount)}</p>
              </div>
              <div className="divide-y divide-navy/5">
                <div className="px-6 py-3.5 flex justify-between">
                  <span className="text-navy/50 text-xs uppercase tracking-wider font-semibold">Provider</span>
                  <span className="text-navy text-sm font-semibold">{receipt.receipt.provider}</span>
                </div>
                <div className="px-6 py-3.5 flex justify-between">
                  <span className="text-navy/50 text-xs uppercase tracking-wider font-semibold">Reference</span>
                  <span className="text-navy text-sm font-mono">{receipt.receipt.customerId}</span>
                </div>
                <div className="px-6 py-3.5 flex justify-between">
                  <span className="text-navy/50 text-xs uppercase tracking-wider font-semibold">New Balance</span>
                  <span className="text-navy text-sm font-bold">{symbol}{formatAmount(receipt.newBalance)}</span>
                </div>
                <div className="px-6 py-3.5 flex justify-between">
                  <span className="text-navy/50 text-xs uppercase tracking-wider font-semibold">Receipt ID</span>
                  <span className="text-navy text-xs font-mono">{receipt.billId.slice(-12).toUpperCase()}</span>
                </div>
              </div>
            </div>

            <button
              onClick={reset}
              className="w-full bg-navy text-cream hover:bg-navy/90 text-sm font-bold tracking-[0.2em] uppercase py-4 rounded-lg transition-colors"
            >
              Pay Another Bill
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ═══════════ HISTORY DRAWER ═══════════ */}
      <AnimatePresence>
        {showHistory && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setShowHistory(false)}
              className="fixed inset-0 z-40 bg-navy/40 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 280 }}
              className="fixed right-0 top-0 bottom-0 z-50 w-full sm:w-[400px] bg-cream shadow-2xl flex flex-col"
            >
              <div className="bg-navy text-cream px-6 py-5 flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <Receipt className="w-4 h-4 text-gold" />
                    <h2 className="text-sm font-bold tracking-[0.2em] uppercase">Bill History</h2>
                  </div>
                  <p className="text-cream/40 text-[10px] tracking-wider mt-1">{history.length} payments</p>
                </div>
                <button onClick={() => setShowHistory(false)} className="p-2 hover:bg-cream/10 rounded">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto divide-y divide-navy/5">
                {history.map((b) => (
                  <div key={b.id} className="px-6 py-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-navy font-bold text-sm">{b.provider}</p>
                        <p className="text-navy/50 text-xs mt-0.5 capitalize">{b.category} · {b.customerId}</p>
                      </div>
                      <p className="text-navy font-bold text-sm">{symbol}{formatAmount(b.amount)}</p>
                    </div>
                    <p className="text-navy/40 text-[10px] mt-1.5 tracking-wider uppercase font-semibold">
                      {new Date(b.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                    </p>
                  </div>
                ))}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
