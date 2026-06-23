import { useState, useEffect } from 'react';
import { useOutletContext, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bitcoin, Loader2, Clock, CheckCircle2, XCircle, AlertCircle,
  ArrowUpFromLine, ArrowRight, X, Sparkles, ExternalLink
} from 'lucide-react';
import { cryptoCashout } from '../lib/api';
import { getNetworkFee } from '../lib/feeTypes';

const CURRENCY_SYMBOLS = {
  USD: '$', EUR: '€', GBP: '£', INR: '₹', JPY: '¥',
  CAD: 'C$', AUD: 'A$', CHF: 'CHF', CNY: '¥',
};

const NETWORKS = [
  { id: 'BTC',        name: 'Bitcoin',           short: 'BTC',  rate: 5500000, hint: 'Bitcoin network · 1–6 confirmations' },
  { id: 'USDT_TRC20', name: 'USDT (TRC-20)',     short: 'USDT', rate: 83,      hint: 'TRON network · ~1 min · Low fees' },
  { id: 'USDT_ERC20', name: 'USDT (ERC-20)',     short: 'USDT', rate: 83,      hint: 'Ethereum network · ~3 min · Higher gas' },
  { id: 'ETH',        name: 'Ethereum',          short: 'ETH',  rate: 280000,  hint: 'Ethereum network · ~3 min' },
];

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.25, 0.1, 0.25, 1] } }
};
const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.08 } } };

export default function DashboardCryptoCashout() {
  const { profile } = useOutletContext();
  const navigate = useNavigate();
  const currency = profile?.currency || 'USD';
  const symbol = CURRENCY_SYMBOLS[currency] || currency;
  const balance = Number(profile?.balance || 0);

  const [network, setNetwork] = useState('USDT_TRC20');
  const [walletAddress, setWalletAddress] = useState('');
  const [amount, setAmount] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successResult, setSuccessResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(true);

  const currentNet = NETWORKS.find((n) => n.id === network);

  // Map network ID to feeTypes key (USDT_TRC20 -> USDT-TRC20)
  const feeNetworkKey = network.replace('_', '-');
  const cryptoAmount = currentNet && amount ? Number(amount) / currentNet.rate : 0;
  const networkFeeInfo = getNetworkFee(feeNetworkKey, cryptoAmount);
  const cryptoAfterFee = Math.max(0, cryptoAmount - networkFeeInfo.fee);
  const cryptoEstimate = amount && currentNet ? (Number(amount) / currentNet.rate).toFixed(8) : null;

  useEffect(() => { refreshHistory(); }, []);

  const refreshHistory = async () => {
    setLoadingHistory(true);
    try {
      const { cashouts } = await cryptoCashout.list();
      setHistory(cashouts || []);
    } catch (err) { console.error(err); }
    finally { setLoadingHistory(false); }
  };

  const handleSubmit = async (e) => {
    e?.preventDefault();
    setError('');

    if (!walletAddress.trim() || walletAddress.trim().length < 10) {
      return setError('Enter a valid wallet address');
    }
    if (!amount || Number(amount) <= 0) {
      return setError('Enter a valid amount');
    }
    if (Number(amount) > balance) {
      return setError('Insufficient funds');
    }

    setLoading(true);
    try {
      const res = await cryptoCashout.create({
        network,
        walletAddress: walletAddress.trim(),
        amount: Number(amount),
      });
      setSuccessResult(res);
      setShowForm(false);
      setAmount(''); setWalletAddress('');
      await refreshHistory();
    } catch (err) {
      setError(err.message || 'Submission failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="max-w-2xl mx-auto pb-12 overflow-x-hidden">

      {/* ═════ HERO: Outbound ═════ */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative bg-gradient-to-br from-navy via-[#0d1830] to-[#050a18] text-cream overflow-hidden mb-10"
      >
        <div className="absolute -top-32 -right-32 w-80 h-80 rounded-full bg-gold/[0.08] blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 -left-10 w-60 h-60 rounded-full bg-gold/[0.04] blur-3xl pointer-events-none" />

        <div className="relative z-10 px-6 py-9 sm:px-10 sm:py-12">

          <h1 className="text-cream font-semibold text-[32px] sm:text-5xl leading-[1.05] tracking-tight mb-4">
            Cashout to<br />
            your <span className="text-gold">wallet.</span>
          </h1>

          <p className="text-cream/55 text-sm sm:text-base font-light leading-relaxed max-w-md mb-9">
            Send funds directly to your cryptocurrency wallet.<br className="hidden sm:block" />
            Processed within 1–6 hours of approval.
          </p>

          <div className="border-t border-cream/15 pt-6 grid grid-cols-3 gap-4 sm:gap-8">
            <StatItem
              label="Available"
              value={`${symbol}${balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}`}
              big
            />
            <StatItem label="Currency" value={`${currency} ${symbol}`} />
            <StatItem
              label="Last Cashout"
              value={history[0] ? new Date(history[0].createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }) : '—'}
            />
          </div>
        </div>
      </motion.div>

      <motion.div initial="hidden" animate="visible" variants={stagger}>

        {/* SUCCESS BANNER */}
        <AnimatePresence>
          {successResult && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mb-8 bg-gold/[0.08] border-l-2 border-gold p-4 flex items-start gap-3"
            >
              <CheckCircle2 className="w-5 h-5 text-gold flex-shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <p className="text-navy font-semibold text-sm">Cashout submitted</p>
                <p className="text-navy/70 text-xs mt-0.5 font-light break-all">
                  {symbol}{Number(successResult.amount).toLocaleString()} → {successResult.network.replace('_', ' ')} pending review
                </p>
              </div>
              <button onClick={() => setSuccessResult(null)} className="text-navy/40 hover:text-navy flex-shrink-0">
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* NETWORK SELECTOR */}
        <motion.div variants={fadeUp} className="mb-6">
          <p className="text-navy/60 text-[10px] tracking-[0.3em] uppercase font-semibold mb-4">
            Select Network
          </p>
          <div className="grid grid-cols-2 gap-3">
            {NETWORKS.map((n) => (
              <NetworkChip
                key={n.id}
                active={network === n.id}
                onClick={() => setNetwork(n.id)}
                label={n.short}
                sub={n.name}
              />
            ))}
          </div>
          <p className="text-navy/50 text-[11px] mt-3 font-light leading-relaxed">
            <span className="font-semibold text-navy/70">{currentNet?.name}:</span> {currentNet?.hint}
          </p>
        </motion.div>

        {/* WALLET ADDRESS */}
        <motion.div variants={fadeUp} className="mb-6 bg-white border border-navy/15 p-5">
          <label className="block text-xs text-navy/80 tracking-[0.15em] uppercase font-semibold mb-3">
            Destination Wallet Address
          </label>
          <input
            type="text"
            value={walletAddress}
            onChange={(e) => setWalletAddress(e.target.value)}
            placeholder={
              network === 'BTC' ? 'bc1q...' :
              network === 'ETH' || network === 'USDT_ERC20' ? '0x...' :
              'T...'
            }
            className="w-full bg-transparent border-0 border-b-2 border-navy/40 py-2 text-navy font-mono text-sm tracking-wider placeholder-navy/30 focus:outline-none focus:border-gold transition-colors break-all"
          />
          <div className="flex items-start gap-2 mt-3">
            <AlertCircle className="w-3.5 h-3.5 text-gold flex-shrink-0 mt-0.5" />
            <p className="text-navy/60 text-[10px] font-light leading-relaxed">
              Double-check the address. Crypto sent to wrong addresses cannot be recovered.
            </p>
          </div>
        </motion.div>

        {/* AMOUNT */}
        <motion.div variants={fadeUp} className="mb-6 bg-white border border-navy/15 p-5">
          <div className="flex items-center justify-between mb-3">
            <label className="text-xs text-navy/80 tracking-[0.15em] uppercase font-semibold">
              Amount ({currency})
            </label>
            <button
              type="button"
              onClick={() => setAmount(balance.toString())}
              className="text-gold text-[10px] tracking-wider uppercase font-bold hover:underline"
            >
              Max
            </button>
          </div>
          <div className="flex items-baseline gap-2 border-b-2 border-navy/40 focus-within:border-gold transition-colors pb-2">
            <span className="text-gold text-2xl font-bold">{symbol}</span>
            <input
              type="number"
              step="0.01"
              min="0"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              className="flex-1 bg-transparent border-0 text-navy text-2xl font-bold tracking-tight tabular-nums placeholder-navy/30 focus:outline-none min-w-0"
            />
          </div>

          {cryptoEstimate && (
            <div className="mt-4 flex items-center justify-between text-xs">
              <span className="text-navy/50 tracking-wider uppercase">You'll receive</span>
              <span className="text-navy font-bold font-mono tabular-nums">
                ≈ {cryptoEstimate} {currentNet?.short}
              </span>
            </div>
          )}
          <div className="mt-2 flex items-center justify-between text-[11px]">
            <span className="text-navy/50">Balance after</span>
            <span className="text-navy/70 font-mono tabular-nums">
              {symbol}{Math.max(0, balance - Number(amount || 0)).toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </span>
          </div>
        </motion.div>

        {/* FEE NOTICE */}
        <motion.div variants={fadeUp} className="mb-6 px-4 py-3 bg-navy/[0.03] border-l-2 border-navy/30">
          <div className="flex justify-between items-center text-xs">
            <span className="text-navy/60 tracking-wider uppercase font-semibold">Network Fee</span>
            <span className="text-navy font-bold">Free <span className="text-navy/40 font-light">· covered by CrownBridge</span></span>
          </div>
        </motion.div>

        {error && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 bg-red-50/80 border-l-2 border-red-500 px-4 py-3 text-sm text-red-800 font-light flex items-start gap-2.5"
          >
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" /> {error}
          </motion.div>
        )}

        {/* SUBMIT */}
        <motion.button
          variants={fadeUp}
          onClick={handleSubmit}
          disabled={loading}
          className="w-full bg-navy text-cream rounded-md font-bold py-4 text-[11px] sm:text-xs tracking-[0.2em] sm:tracking-[0.3em] uppercase hover:bg-[#0d1830] transition-all flex items-center justify-center gap-2 sm:gap-3 disabled:opacity-60"
        >
          {loading ? (
            <><Loader2 className="w-4 h-4 animate-spin" /> Submitting</>
          ) : (
            <>Request Cashout <ArrowRight className="w-3.5 h-3.5" /></>
          )}
        </motion.button>

        {/* HISTORY */}
        <motion.div variants={fadeUp} className="mt-14">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-8 h-px bg-gold" />
            <p className="text-navy/70 text-[10px] tracking-[0.3em] uppercase font-semibold">Recent Cashouts</p>
          </div>

          {loadingHistory ? (
            <p className="text-navy/40 text-xs tracking-[0.2em] uppercase font-semibold text-center py-8">Loading…</p>
          ) : history.length === 0 ? (
            <div className="text-center py-10 border border-dashed border-navy/20">
              <Sparkles className="w-7 h-7 text-navy/30 mx-auto mb-3" />
              <p className="text-navy/60 text-sm font-light">No cashouts yet</p>
            </div>
          ) : (
            <div className="space-y-2">
              {history.map((c) => <HistoryRow key={c.id} c={c} symbol={symbol} />)}
            </div>
          )}
        </motion.div>
      </motion.div>
    </div>
  );
}

/* ── COMPONENTS ── */

function StatItem({ label, value, big }) {
  return (
    <div className="min-w-0">
      <p className="text-cream/40 text-[9px] sm:text-[10px] tracking-[0.25em] uppercase font-semibold mb-1.5 truncate">{label}</p>
      <p className={`text-cream tabular-nums tracking-tight truncate ${big ? 'font-bold text-base sm:text-xl' : 'font-semibold text-sm sm:text-base'}`}>
        {value}
      </p>
    </div>
  );
}

function NetworkChip({ active, onClick, label, sub }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-3 py-3 sm:px-4 sm:py-3.5 border-2 rounded-md text-left transition-all min-w-0 ${
        active
          ? 'border-gold bg-gold/[0.06] shadow-lg shadow-gold/10'
          : 'border-navy/15 bg-white hover:border-navy/40'
      }`}
    >
      <p className={`font-bold text-[13px] sm:text-sm ${active ? 'text-navy' : 'text-navy'}`}>{label}</p>
      <p className="text-navy/50 text-[10px] mt-0.5 font-light truncate">{sub}</p>
    </button>
  );
}

function HistoryRow({ c, symbol }) {
  const statusBadge = {
    pending: { color: 'text-gold bg-gold/15 border-gold/40', icon: Clock, label: 'Pending' },
    processing: { color: 'text-blue-600 bg-blue-50 border-blue-300', icon: Clock, label: 'Processing' },
    completed: { color: 'text-emerald-700 bg-emerald-50 border-emerald-300', icon: CheckCircle2, label: 'Sent' },
    rejected: { color: 'text-red-600 bg-red-50 border-red-300', icon: XCircle, label: 'Rejected' },
  };
  const s = statusBadge[c.status] || statusBadge.pending;
  const SIcon = s.icon;
  return (
    <div className="flex items-center justify-between gap-3 px-4 py-3 bg-white border border-navy/10">
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-10 h-10 bg-gold/10 rounded-full flex items-center justify-center flex-shrink-0">
          <ArrowUpFromLine className="w-4 h-4 text-gold" />
        </div>
        <div className="min-w-0">
          <p className="text-navy font-semibold text-sm tabular-nums">{symbol}{Number(c.amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}</p>
          <p className="text-navy/50 text-[10px] mt-0.5 tracking-wider">{c.network.replace('_', ' ')} · {new Date(c.createdAt).toLocaleDateString()}</p>
        </div>
      </div>
      <span className={`px-2.5 py-1 border text-[10px] tracking-wider uppercase font-bold flex items-center gap-1.5 flex-shrink-0 ${s.color}`}>
        <SIcon className="w-3 h-3" /> {s.label}
      </span>
    </div>
  );
}
