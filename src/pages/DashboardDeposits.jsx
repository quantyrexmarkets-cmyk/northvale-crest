import { useState, useEffect, useMemo } from 'react';
import { useOutletContext, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Copy, Check, Loader2, Clock, CheckCircle2, XCircle,
  Upload, Bitcoin, Building2, ArrowDownToLine, Plus, AlertCircle,
  Wallet, Sparkles, ArrowRight, X
} from 'lucide-react';
import { deposits } from '../lib/api';
import { CB_WIRE_DETAILS, CB_CRYPTO_WALLETS } from '../lib/cbBankDetails';

const CURRENCY_SYMBOLS = {
  USD: '$', EUR: '€', GBP: '£', INR: '₹', JPY: '¥',
  CAD: 'C$', AUD: 'A$', CHF: 'CHF', CNY: '¥',
};

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.25, 0.1, 0.25, 1] } }
};
const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.08 } } };

export default function DashboardDeposits() {
  const { profile } = useOutletContext();
  const navigate = useNavigate();
  const currency = profile?.currency || 'USD';
  const symbol = CURRENCY_SYMBOLS[currency] || currency;

  const [method, setMethod] = useState('wire');
  const [cryptoNetwork, setCryptoNetwork] = useState('USDT_TRC20');
  const [showForm, setShowForm] = useState(false);
  const [amount, setAmount] = useState('');
  const [reference, setReference] = useState('');
  const [txHash, setTxHash] = useState('');
  const [proofFile, setProofFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successResult, setSuccessResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(true);

  const generatedRef = useMemo(() => {
    return `${CB_WIRE_DETAILS.referencePrefix}-${profile?.account_id?.split('-').slice(1).join('') || 'XXX'}-${Date.now().toString().slice(-4)}`;
  }, [profile]);

  useEffect(() => {
    setReference(generatedRef);
    refreshHistory();
  }, [generatedRef]);

  const refreshHistory = async () => {
    setLoadingHistory(true);
    try {
      const { deposits: data } = await deposits.list();
      setHistory(data || []);
    } catch (err) { console.error(err); }
    finally { setLoadingHistory(false); }
  };

  const handleSubmit = async (e) => {
    e?.preventDefault();
    setError('');
    if (!amount || Number(amount) <= 0) return setError('Enter a valid amount');

    setLoading(true);
    try {
      const res = await deposits.create({
        method,
        amount: Number(amount),
        reference: method === 'wire' ? reference : txHash || reference,
        proofFile,
      });
      setSuccessResult(res);
      setShowForm(false);
      setAmount(''); setTxHash(''); setProofFile(null);
      await refreshHistory();
    } catch (err) {
      setError(err.message || 'Submission failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="max-w-2xl mx-auto pb-12 overflow-x-hidden">

      {/* ═════ HERO: Treasury Desk ═════ */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative bg-gradient-to-br from-navy via-[#0d1830] to-[#050a18] text-cream overflow-hidden mb-10"
      >
        {/* Subtle radial glows only — no decorative corners */}
        <div className="absolute -top-32 -right-32 w-80 h-80 rounded-full bg-gold/[0.08] blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 -left-10 w-60 h-60 rounded-full bg-gold/[0.04] blur-3xl pointer-events-none" />

        <div className="relative z-10 px-6 py-9 sm:px-10 sm:py-12">

          {/* Section marker: "01 / TREASURY" */}
          <div className="flex items-center gap-3 mb-8">
            <p className="text-gold font-bold text-xs tracking-[0.35em]">01</p>
            <div className="w-6 h-px bg-gold/60" />
            <p className="text-cream/70 text-[10px] tracking-[0.35em] uppercase font-semibold">Treasury</p>
          </div>

          {/* Headline */}
          <h1 className="text-cream font-semibold text-[32px] sm:text-5xl leading-[1.05] tracking-tight mb-4">
            Fund<br />
            your <span className="text-gold">account.</span>
          </h1>

          {/* Subtitle */}
          <p className="text-cream/55 text-sm sm:text-base font-light leading-relaxed max-w-md mb-9">
            Wire from any bank or send cryptocurrency.<br className="hidden sm:block" />
            Funds typically credited within 1–6 hours.
          </p>

          {/* Stat strip */}
          <div className="border-t border-cream/15 pt-6 grid grid-cols-3 gap-4 sm:gap-8">
            <StatItem
              label="Available"
              value={`${symbol}${Number(profile?.balance || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}`}
              big
            />
            <StatItem
              label="Currency"
              value={`${currency} ${symbol}`}
            />
            <StatItem
              label="Last Deposit"
              value={history[0] ? new Date(history[0].createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }) : '—'}
            />
          </div>
        </div>
      </motion.div>

      <motion.div initial="hidden" animate="visible" variants={stagger}>

        {/* ═════ SUCCESS BANNER ═════ */}
        <AnimatePresence>
          {successResult && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mb-8 bg-gold/[0.08] border-l-2 border-gold p-4 flex items-start gap-3 relative"
            >
              <CheckCircle2 className="w-5 h-5 text-gold flex-shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <p className="text-navy font-semibold text-sm">Deposit submitted</p>
                <p className="text-navy/70 text-xs mt-0.5 font-light">
                  {symbol}{Number(successResult.amount).toLocaleString()} pending review. Reference: <span className="font-mono">{reference}</span>
                </p>
              </div>
              <button onClick={() => setSuccessResult(null)} className="text-navy/40 hover:text-navy">
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ═════ METHOD SELECTOR (chip-style) ═════ */}
        <motion.div variants={fadeUp} className="mb-6">
          <p className="text-navy/60 text-[10px] tracking-[0.3em] uppercase font-semibold mb-4">
            Deposit Method
          </p>
          <div className="grid grid-cols-2 gap-3">
            <MethodChip
              active={method === 'wire'}
              onClick={() => setMethod('wire')}
              icon={Building2}
              label="Bank Wire"
              sub="1–2 days"
            />
            <MethodChip
              active={method === 'crypto'}
              onClick={() => setMethod('crypto')}
              icon={Bitcoin}
              label="Crypto"
              sub="1–6 hrs"
            />
          </div>
        </motion.div>

        {/* ═════ METHOD DETAILS PANEL ═════ */}
        <AnimatePresence mode="wait">
          {method === 'wire' && (
            <motion.div
              key="wire"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3 }}
              className="mb-6"
            >
              <div className="border border-navy/15 bg-white">
                <div className="px-5 py-4 border-b border-navy/10 flex items-center justify-between">
                  <p className="text-navy font-bold text-xs tracking-[0.2em] uppercase">Wire Beneficiary</p>
                  <span className="px-2 py-0.5 bg-gold/10 border border-gold/30 text-gold text-[9px] tracking-wider uppercase font-bold">
                    Verified
                  </span>
                </div>
                <div className="divide-y divide-navy/10">
                  <DetailRow label="Beneficiary" value={CB_WIRE_DETAILS.beneficiary} />
                  <DetailRow label="Bank" value={CB_WIRE_DETAILS.bank} />
                  <DetailRow label="Account No." value={CB_WIRE_DETAILS.accountNumber} mono copyable />
                  <DetailRow label="Routing" value={CB_WIRE_DETAILS.routing} mono copyable />
                  <DetailRow label="SWIFT/BIC" value={CB_WIRE_DETAILS.swift} mono copyable />
                  <DetailRow label="IBAN" value={CB_WIRE_DETAILS.iban} mono copyable />
                  <DetailRow label="Address" value={CB_WIRE_DETAILS.bankAddress} small />
                </div>
                <div className="px-5 py-4 bg-navy/[0.02] border-t border-navy/10">
                  <div className="flex items-start gap-2.5">
                    <AlertCircle className="w-4 h-4 text-gold flex-shrink-0 mt-0.5" />
                    <p className="text-navy/70 text-[11px] font-light leading-relaxed">
                      <span className="font-semibold text-navy">Include reference:</span>{' '}
                      <span className="font-mono text-gold">{reference}</span>{' '}
                      in the wire memo to ensure prompt credit.
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {method === 'crypto' && (
            <motion.div
              key="crypto"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3 }}
              className="mb-6"
            >
              <div className="border border-navy/15 bg-white">
                <div className="px-5 py-4 border-b border-navy/10">
                  <p className="text-navy font-bold text-xs tracking-[0.2em] uppercase mb-3">Network</p>
                  <div className="flex flex-wrap gap-2">
                    {Object.keys(CB_CRYPTO_WALLETS).map((k) => (
                      <button
                        key={k}
                        type="button"
                        onClick={() => setCryptoNetwork(k)}
                        className={`px-3 py-1.5 text-[10px] tracking-wider uppercase font-bold border rounded-md transition-all ${
                          cryptoNetwork === k
                            ? 'bg-gold text-navy border-gold'
                            : 'bg-white text-navy/60 border-navy/20 hover:border-navy/40'
                        }`}
                      >
                        {k.replace('_', ' ')}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="divide-y divide-navy/10">
                  <DetailRow label="Network" value={CB_CRYPTO_WALLETS[cryptoNetwork].network} />
                  <DetailRow label="Wallet" value={CB_CRYPTO_WALLETS[cryptoNetwork].address} mono copyable />
                  <DetailRow label="Min" value={`${CB_CRYPTO_WALLETS[cryptoNetwork].minDeposit} ${cryptoNetwork.split('_')[0]}`} mono />
                </div>
                <div className="px-5 py-4 bg-navy/[0.02] border-t border-navy/10">
                  <div className="flex items-start gap-2.5">
                    <AlertCircle className="w-4 h-4 text-gold flex-shrink-0 mt-0.5" />
                    <p className="text-navy/70 text-[11px] font-light leading-relaxed">
                      Send only <span className="font-semibold text-navy">{cryptoNetwork.split('_')[0]}</span> on the <span className="font-semibold text-navy">{CB_CRYPTO_WALLETS[cryptoNetwork].network}</span> network. Wrong network = lost funds.
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ═════ SUBMIT BUTTON / INLINE FORM ═════ */}
        {!showForm ? (
          <motion.button
            variants={fadeUp}
            onClick={() => setShowForm(true)}
            className="w-full bg-gold text-navy rounded-md font-bold py-4 text-[11px] sm:text-xs tracking-[0.2em] sm:tracking-[0.3em] uppercase hover:bg-[#d4ae2f] shadow-lg shadow-gold/20 transition-all flex items-center justify-center gap-2 sm:gap-3"
          >
            <span className="sm:hidden">I've Sent It</span><span className="hidden sm:inline">I've Sent It — Notify Compliance</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </motion.button>
        ) : (
          <motion.form
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            onSubmit={handleSubmit}
            className="border border-navy/15 bg-white p-6 space-y-6"
          >
            <div className="flex items-center justify-between border-b border-navy/10 pb-4">
              <p className="text-navy font-bold text-xs tracking-[0.2em] uppercase">Confirm Your Deposit</p>
              <button type="button" onClick={() => { setShowForm(false); setError(''); }}
                className="text-navy/40 hover:text-navy"><X className="w-4 h-4" /></button>
            </div>

            <AmountField label={`Amount (${currency})`} value={amount} onChange={setAmount} symbol={symbol} />

            {method === 'crypto' && (
              <TextField label="Transaction Hash (optional)" value={txHash} onChange={setTxHash} hint="Paste for faster verification" mono />
            )}

            <FileField label="Proof (optional)" file={proofFile} setFile={setProofFile} />

            {error && (
              <div className="bg-red-50/80 border-l-2 border-red-500 px-4 py-3 text-sm text-red-800 font-light flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" /> {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-navy text-cream rounded-md font-bold py-4 text-xs tracking-[0.3em] uppercase hover:bg-[#0d1830] transition-all flex items-center justify-center gap-3 disabled:opacity-60"
            >
              {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Submitting</> : <>Submit for Review <ArrowRight className="w-3.5 h-3.5" /></>}
            </button>
          </motion.form>
        )}

        {/* ═════ HISTORY TIMELINE ═════ */}
        <motion.div variants={fadeUp} className="mt-14">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-8 h-px bg-gold" />
            <p className="text-navy/70 text-[10px] tracking-[0.3em] uppercase font-semibold">Recent Activity</p>
          </div>

          {loadingHistory ? (
            <p className="text-navy/40 text-xs tracking-[0.2em] uppercase font-semibold text-center py-8">Loading…</p>
          ) : history.length === 0 ? (
            <div className="text-center py-10 border border-dashed border-navy/20">
              <Sparkles className="w-7 h-7 text-navy/30 mx-auto mb-3" />
              <p className="text-navy/60 text-sm font-light">No deposits yet</p>
            </div>
          ) : (
            <div className="space-y-2">
              {history.map((d) => <HistoryRow key={d.id} d={d} symbol={symbol} />)}
            </div>
          )}
        </motion.div>
      </motion.div>
    </div>
  );
}

/* ── COMPONENTS ── */

function MethodChip({ active, onClick, icon: Icon, label, sub }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-3 py-3.5 sm:px-4 sm:py-4 border-2 rounded-md text-left flex items-center gap-2.5 sm:gap-3 transition-all min-w-0 ${
        active
          ? 'border-gold bg-gold/[0.06] shadow-lg shadow-gold/10'
          : 'border-navy/15 bg-white hover:border-navy/40'
      }`}
    >
      <div className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center flex-shrink-0 ${active ? 'bg-gold' : 'bg-navy/[0.04]'}`}>
        <Icon className={`w-4 h-4 ${active ? 'text-navy' : 'text-navy/60'}`} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-navy font-bold text-[13px] sm:text-sm truncate">{label}</p>
        <p className="text-navy/50 text-[9px] sm:text-[10px] tracking-wider uppercase font-semibold mt-0.5">{sub}</p>
      </div>
    </button>
  );
}

function DetailRow({ label, value, mono, copyable, small }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {}
  };
  return (
    <div className="px-4 py-3 sm:px-5 grid grid-cols-[90px,1fr] sm:grid-cols-[110px,1fr] gap-3 items-start">
      <span className="text-navy/50 text-[10px] tracking-[0.2em] uppercase font-semibold pt-0.5">{label}</span>
      <div className="flex items-start justify-end gap-2 min-w-0">
        <span className={`text-navy text-right break-words ${mono ? 'font-mono text-[11px] tracking-wider' : small ? 'text-xs font-light' : 'text-sm font-semibold'}`}>
          {value}
        </span>
        {copyable && (
          <button onClick={copy} type="button" className="text-navy/40 hover:text-gold flex-shrink-0 mt-0.5">
            {copied ? <Check className="w-3.5 h-3.5 text-gold" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
        )}
      </div>
    </div>
  );
}

function AmountField({ label, value, onChange, symbol }) {
  return (
    <div>
      <label className="block text-xs text-navy/80 tracking-[0.15em] uppercase font-semibold mb-3">
        {label}
      </label>
      <div className="flex items-center gap-3 border-b-2 border-navy/40 focus-within:border-gold transition-colors pb-2">
        <span className="text-gold text-2xl font-bold">{symbol}</span>
        <input
          type="number"
          step="0.01"
          min="0"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="0.00"
          className="flex-1 bg-transparent border-0 text-navy text-2xl font-bold tracking-tight tabular-nums placeholder-navy/30 focus:outline-none"
        />
      </div>
    </div>
  );
}

function TextField({ label, value, onChange, hint, mono }) {
  return (
    <div>
      <label className="block text-xs text-navy/80 tracking-[0.15em] uppercase font-semibold mb-3">
        {label}
      </label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full bg-transparent border-0 border-b-2 border-navy/40 py-2 text-navy text-base focus:outline-none focus:border-gold transition-colors ${mono ? 'font-mono tracking-wider' : ''}`}
      />
      {hint && <p className="mt-2 text-[10px] text-navy/50 tracking-wide font-light">{hint}</p>}
    </div>
  );
}

function FileField({ label, file, setFile }) {
  return (
    <div>
      <label className="block text-xs text-navy/80 tracking-[0.15em] uppercase font-semibold mb-3">
        {label}
      </label>
      <label className="flex items-center justify-center gap-3 px-5 py-4 border-2 border-dashed border-navy/30 hover:border-gold hover:bg-gold/5 cursor-pointer transition-colors">
        <Upload className="w-4 h-4 text-navy/60" />
        <span className="text-navy/70 text-xs font-light truncate">
          {file ? file.name : 'Tap to upload image or PDF'}
        </span>
        <input
          type="file"
          accept="image/*,application/pdf"
          onChange={(e) => setFile(e.target.files?.[0] || null)}
          className="hidden"
        />
      </label>
    </div>
  );
}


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

function HistoryRow({ d, symbol }) {
  const statusBadge = {
    pending: { color: 'text-gold bg-gold/15 border-gold/40', icon: Clock, label: 'Pending' },
    approved: { color: 'text-emerald-700 bg-emerald-50 border-emerald-300', icon: CheckCircle2, label: 'Credited' },
    rejected: { color: 'text-red-600 bg-red-50 border-red-300', icon: XCircle, label: 'Rejected' },
  };
  const s = statusBadge[d.status] || statusBadge.pending;
  const SIcon = s.icon;
  return (
    <div className="flex items-center justify-between gap-3 px-4 py-3 bg-white border border-navy/10">
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-10 h-10 bg-gold/10 rounded-full flex items-center justify-center flex-shrink-0">
          <ArrowDownToLine className="w-4 h-4 text-gold" />
        </div>
        <div className="min-w-0">
          <p className="text-navy font-semibold text-sm tabular-nums">{symbol}{Number(d.amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}</p>
          <p className="text-navy/50 text-[10px] capitalize mt-0.5 tracking-wider">{d.method} · {new Date(d.createdAt).toLocaleDateString()}</p>
        </div>
      </div>
      <span className={`px-2.5 py-1 border text-[10px] tracking-wider uppercase font-bold flex items-center gap-1.5 ${s.color}`}>
        <SIcon className="w-3 h-3" /> {s.label}
      </span>
    </div>
  );
}
