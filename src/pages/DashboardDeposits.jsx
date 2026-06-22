import { useState, useEffect, useMemo } from 'react';
import { useOutletContext, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight, AlertCircle, Copy, Check, Loader2,
  Clock, CheckCircle2, XCircle, Upload, Wallet, Bitcoin,
  Building2, ArrowDownToLine
} from 'lucide-react';
import { deposits } from '../lib/api';
import { CB_WIRE_DETAILS, CB_CRYPTO_WALLETS } from '../lib/cbBankDetails';

const CURRENCY_SYMBOLS = {
  USD: '$', EUR: '€', GBP: '£', INR: '₹', JPY: '¥',
  CAD: 'C$', AUD: 'A$', CHF: 'CHF', CNY: '¥',
};

const fadeUp = { hidden: { opacity: 0, y: 24 }, visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.25, 0.1, 0.25, 1] } } };
const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.1 } } };

export default function DashboardDeposits() {
  const { profile } = useOutletContext();
  const navigate = useNavigate();
  const currency = profile?.currency || 'USD';
  const symbol = CURRENCY_SYMBOLS[currency] || currency;

  const [step, setStep] = useState(1); // 1: method, 2: details/upload, 3: success
  const [method, setMethod] = useState('wire'); // 'wire' | 'crypto'
  const [cryptoChoice, setCryptoChoice] = useState('USDT_TRC20');
  const [amount, setAmount] = useState('');
  const [reference, setReference] = useState('');
  const [proofFile, setProofFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(true);

  const generatedRef = useMemo(() => {
    return `${CB_WIRE_DETAILS.referencePrefix}-${profile?.account_id?.split('-').slice(1).join('') || 'XXX'}-${Date.now().toString().slice(-4)}`;
  }, [profile]);

  useEffect(() => {
    setReference(generatedRef);
    deposits.list()
      .then(({ deposits: data }) => setHistory(data || []))
      .catch(() => {})
      .finally(() => setLoadingHistory(false));
  }, [generatedRef]);

  const handleSubmit = async (e) => {
    e?.preventDefault();
    setError('');
    if (!amount || Number(amount) <= 0) return setError('Enter a valid amount');

    setLoading(true);
    try {
      const res = await deposits.create({ method, amount: Number(amount), reference, proofFile });
      setResult(res);
      setStep(3);
      const { deposits: refreshed } = await deposits.list();
      setHistory(refreshed || []);
    } catch (err) {
      setError(err.message || 'Submission failed');
    } finally { setLoading(false); }
  };

  const reset = () => {
    setStep(1); setMethod('wire'); setAmount(''); setReference(generatedRef);
    setProofFile(null); setError(''); setResult(null);
  };

  const STEP_LABELS = ['Method', 'Details', 'Submitted'];
  const currentLabel = STEP_LABELS[step - 1];

  return (
    <div className="max-w-xl mx-auto px-1 pb-12 relative">
      <div className="absolute -top-20 right-0 w-72 h-72 rounded-full bg-gold/[0.04] blur-3xl pointer-events-none" />

      {/* Progress */}
      <div className="flex items-end justify-between mb-3 mt-2">
        <p className="text-navy/60 text-[10px] tracking-[0.3em] uppercase font-semibold">Step {step} of 3</p>
        <p className="text-gold text-xs font-bold tracking-wide">{currentLabel}</p>
      </div>
      <div className="h-[3px] bg-navy/10 rounded-full overflow-hidden mb-10">
        <motion.div className="h-full bg-gold" initial={{ width: 0 }} animate={{ width: `${(step / 3) * 100}%` }} transition={{ duration: 0.5 }} />
      </div>

      <motion.div initial="hidden" animate="visible" variants={stagger} className="relative z-10">
        <motion.div variants={fadeUp} className="flex items-center gap-4 mb-6">
          <div className="w-10 h-px bg-gold" />
          <p className="text-gold font-semibold tracking-[0.3em] text-[10px] uppercase">Step {step} · {currentLabel}</p>
        </motion.div>

        {/* ── STEP 1: METHOD ── */}
        {step === 1 && (
          <>
            <motion.h2 variants={fadeUp} className="text-navy font-semibold text-3xl sm:text-4xl leading-tight tracking-tight mb-3">
              Fund your<br />
              <span className="text-gold">private account.</span>
            </motion.h2>
            <motion.p variants={fadeUp} className="text-navy/60 text-sm font-light mb-10 leading-relaxed">
              Choose how you'd like to deposit. Funds credited upon confirmation.
            </motion.p>

            <motion.div variants={fadeUp} className="space-y-3 mb-8">
              <MethodCard
                active={method === 'wire'}
                onClick={() => setMethod('wire')}
                icon={Building2}
                title="Bank Wire Transfer"
                desc="Wire from your bank · 1–2 business days"
              />
              <MethodCard
                active={method === 'crypto'}
                onClick={() => setMethod('crypto')}
                icon={Bitcoin}
                title="Cryptocurrency"
                desc="BTC · USDT · ETH · 1–6 confirmations"
              />
            </motion.div>

            <button
              onClick={() => setStep(2)}
              className="group relative w-full bg-gold text-navy font-bold py-4 text-xs tracking-[0.3em] uppercase hover:bg-[#d4ae2f] shadow-lg shadow-gold/20 transition-all"
            >
              <span className="flex items-center justify-center gap-3">
                Continue <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </span>
            </button>

            {/* History (compact, if any) */}
            {history.length > 0 && (
              <motion.div variants={fadeUp} className="mt-12">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-8 h-px bg-gold/40" />
                  <p className="text-navy/60 text-[10px] tracking-[0.3em] uppercase font-semibold">Recent Deposits</p>
                </div>
                <div className="space-y-2">
                  {history.slice(0, 5).map((d) => <HistoryRow key={d.id} d={d} symbol={symbol} />)}
                </div>
              </motion.div>
            )}
          </>
        )}

        {/* ── STEP 2: DETAILS ── */}
        {step === 2 && method === 'wire' && (
          <WireStep
            symbol={symbol} currency={currency}
            amount={amount} setAmount={setAmount}
            reference={reference} setReference={setReference}
            proofFile={proofFile} setProofFile={setProofFile}
            error={error} loading={loading}
            onBack={() => setStep(1)} onSubmit={handleSubmit}
          />
        )}

        {step === 2 && method === 'crypto' && (
          <CryptoStep
            symbol={symbol} currency={currency}
            cryptoChoice={cryptoChoice} setCryptoChoice={setCryptoChoice}
            amount={amount} setAmount={setAmount}
            reference={reference} setReference={setReference}
            proofFile={proofFile} setProofFile={setProofFile}
            error={error} loading={loading}
            onBack={() => setStep(1)} onSubmit={handleSubmit}
          />
        )}

        {/* ── STEP 3: SUCCESS ── */}
        {step === 3 && result && (
          <>
            <motion.div variants={fadeUp} className="flex flex-col items-center text-center mb-10">
              <motion.div
                initial={{ scale: 0, rotate: -90 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ delay: 0.2, type: 'spring', damping: 12 }}
                className="w-20 h-20 mb-6 bg-gradient-to-br from-gold to-[#a68420] rounded-full flex items-center justify-center shadow-2xl shadow-gold/30"
              >
                <Clock className="w-9 h-9 text-navy" strokeWidth={2.5} />
              </motion.div>

              <h2 className="text-navy font-semibold text-3xl sm:text-4xl leading-tight tracking-tight mb-3">
                Deposit<br />
                <span className="text-gold">submitted.</span>
              </h2>
              <p className="text-navy/60 text-sm font-light leading-relaxed max-w-sm">
                Your deposit is pending confirmation. Funds will reflect in your balance once verified.
              </p>
            </motion.div>

            <motion.div variants={fadeUp} className="space-y-5 mb-10">
              <Row label="Amount" value={`${symbol}\u202F${Number(result.amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}`} bold />
              <Row label="Method" value={result.amount && method === 'wire' ? 'Bank Wire' : 'Cryptocurrency'} />
              <Row label="Status" value="Pending Review" badge />
              <Row label="Reference" value={reference} mono />
            </motion.div>

            <div className="grid grid-cols-2 gap-3">
              <button onClick={reset} className="bg-white border-2 border-navy/40 text-navy font-bold py-4 text-xs tracking-[0.3em] uppercase hover:border-navy hover:bg-navy/5 transition-all">New Deposit</button>
              <button onClick={() => navigate('/dashboard')} className="group bg-gold text-navy font-bold py-4 text-xs tracking-[0.3em] uppercase hover:bg-[#d4ae2f] shadow-lg shadow-gold/20 transition-all flex items-center justify-center gap-2">
                Done <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
}

/* ── WIRE STEP ── */
function WireStep({ symbol, currency, amount, setAmount, reference, setReference, proofFile, setProofFile, error, loading, onBack, onSubmit }) {
  return (
    <>
      <motion.h2 variants={fadeUp} className="text-navy font-semibold text-3xl sm:text-4xl leading-tight tracking-tight mb-3">
        Wire to<br />
        <span className="text-gold">CrownBridge.</span>
      </motion.h2>
      <motion.p variants={fadeUp} className="text-navy/60 text-sm font-light mb-8 leading-relaxed">
        Send funds from your bank using the details below. Include the reference to ensure prompt credit.
      </motion.p>

      {/* Wire details card */}
      <motion.div variants={fadeUp} className="border border-navy/15 bg-white p-6 mb-8 space-y-4">
        <DetailRow label="Beneficiary" value={CB_WIRE_DETAILS.beneficiary} />
        <DetailRow label="Bank" value={CB_WIRE_DETAILS.bank} />
        <DetailRow label="Account Number" value={CB_WIRE_DETAILS.accountNumber} mono copyable />
        <DetailRow label="Routing (ABA)" value={CB_WIRE_DETAILS.routing} mono copyable />
        <DetailRow label="SWIFT/BIC" value={CB_WIRE_DETAILS.swift} mono copyable />
        <DetailRow label="IBAN" value={CB_WIRE_DETAILS.iban} mono copyable />
        <DetailRow label="Bank Address" value={CB_WIRE_DETAILS.bankAddress} small />
      </motion.div>

      <motion.form variants={fadeUp} onSubmit={onSubmit} className="space-y-7">
        <Field label={`Amount (${currency})`} type="number" value={amount} onChange={setAmount} required big symbol={symbol} />
        <Field label="Reference (use exactly)" value={reference} onChange={setReference} hint="Pre-filled — copy into your wire message" mono copyable />
        <FileField label="Proof of Wire (optional)" file={proofFile} setFile={setProofFile} />

        {error && <ErrorBox text={error} />}

        <div className="grid grid-cols-2 gap-3">
          <button type="button" onClick={onBack} disabled={loading} className="bg-white border-2 border-navy/40 text-navy font-bold py-4 text-xs tracking-[0.3em] uppercase hover:border-navy hover:bg-navy/5 transition-all">← Back</button>
          <button type="submit" disabled={loading} className="bg-gold text-navy font-bold py-4 text-xs tracking-[0.3em] uppercase hover:bg-[#d4ae2f] shadow-lg shadow-gold/20 transition-all flex items-center justify-center gap-2 disabled:opacity-60">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <>Submit <ArrowRight className="w-3.5 h-3.5" /></>}
          </button>
        </div>
      </motion.form>
    </>
  );
}

/* ── CRYPTO STEP ── */
function CryptoStep({ symbol, currency, cryptoChoice, setCryptoChoice, amount, setAmount, reference, setReference, proofFile, setProofFile, error, loading, onBack, onSubmit }) {
  const wallet = CB_CRYPTO_WALLETS[cryptoChoice];

  return (
    <>
      <motion.h2 variants={fadeUp} className="text-navy font-semibold text-3xl sm:text-4xl leading-tight tracking-tight mb-3">
        Crypto<br />
        <span className="text-gold">deposit.</span>
      </motion.h2>
      <motion.p variants={fadeUp} className="text-navy/60 text-sm font-light mb-8 leading-relaxed">
        Send crypto to the address below. We'll credit your account after blockchain confirmation.
      </motion.p>

      {/* Network selector */}
      <motion.div variants={fadeUp} className="grid grid-cols-2 gap-0 border-b border-navy/15 mb-6">
        {Object.keys(CB_CRYPTO_WALLETS).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setCryptoChoice(k)}
            className={`py-3 text-[10px] tracking-[0.2em] uppercase font-semibold border-b-2 transition-colors ${
              cryptoChoice === k ? 'text-gold border-gold' : 'text-navy/50 border-transparent hover:text-navy'
            }`}
          >
            {k.replace('_', ' ')}
          </button>
        ))}
      </motion.div>

      <motion.div variants={fadeUp} className="border border-navy/15 bg-white p-6 mb-8 space-y-4">
        <DetailRow label="Network" value={wallet.network} />
        <DetailRow label="Wallet Address" value={wallet.address} mono copyable />
        <DetailRow label="Min Deposit" value={`${wallet.minDeposit} ${cryptoChoice.split('_')[0]}`} mono />
      </motion.div>

      <motion.form variants={fadeUp} onSubmit={onSubmit} className="space-y-7">
        <Field label={`Expected Amount (${currency})`} type="number" value={amount} onChange={setAmount} required big symbol={symbol} hint="Estimated value in your account currency" />
        <Field label="Transaction Hash (optional)" value={reference} onChange={setReference} hint="Paste the TX hash for faster verification" mono />
        <FileField label="Proof Screenshot (optional)" file={proofFile} setFile={setProofFile} />

        {error && <ErrorBox text={error} />}

        <div className="grid grid-cols-2 gap-3">
          <button type="button" onClick={onBack} disabled={loading} className="bg-white border-2 border-navy/40 text-navy font-bold py-4 text-xs tracking-[0.3em] uppercase hover:border-navy hover:bg-navy/5 transition-all">← Back</button>
          <button type="submit" disabled={loading} className="bg-gold text-navy font-bold py-4 text-xs tracking-[0.3em] uppercase hover:bg-[#d4ae2f] shadow-lg shadow-gold/20 transition-all flex items-center justify-center gap-2 disabled:opacity-60">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <>Submit <ArrowRight className="w-3.5 h-3.5" /></>}
          </button>
        </div>
      </motion.form>
    </>
  );
}

/* ── HELPERS ── */
function MethodCard({ active, onClick, icon: Icon, title, desc }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full text-left bg-white border p-5 flex items-center gap-4 transition-all ${
        active ? 'border-gold shadow-lg shadow-gold/10' : 'border-navy/15 hover:border-navy/40'
      }`}
    >
      <div className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 ${active ? 'bg-gold' : 'bg-gold/15'}`}>
        <Icon className={`w-5 h-5 ${active ? 'text-navy' : 'text-gold'}`} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-navy font-semibold text-sm">{title}</p>
        <p className="text-navy/60 text-xs font-light mt-0.5">{desc}</p>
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
    <div className="flex items-start justify-between gap-3 pb-3 border-b border-navy/10 last:border-0 last:pb-0">
      <span className="text-navy/50 text-[10px] tracking-[0.25em] uppercase font-semibold mt-1 flex-shrink-0">{label}</span>
      <div className="text-right flex items-center gap-2 min-w-0">
        <span className={`text-navy ${mono ? 'font-mono text-xs tracking-wider' : small ? 'text-xs font-light' : 'text-sm font-semibold'} break-all`}>
          {value}
        </span>
        {copyable && (
          <button onClick={copy} type="button" className="text-navy/40 hover:text-gold flex-shrink-0">
            {copied ? <Check className="w-3.5 h-3.5 text-gold" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
        )}
      </div>
    </div>
  );
}

function Field({ label, value, onChange, required, hint, mono, type = 'text', big, symbol, copyable }) {
  const [copied, setCopied] = useState(false);
  const id = label.replace(/\s|\(|\)/g, '-').toLowerCase();
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {}
  };
  return (
    <div className="relative">
      {symbol && big && <span className="absolute left-0 top-3 text-gold text-2xl font-bold pointer-events-none">{symbol}</span>}
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder=" "
        required={required}
        step={type === 'number' ? '0.01' : undefined}
        className={`peer w-full bg-transparent border-0 border-b-2 border-navy/40 ${symbol && big ? 'pl-8' : 'px-0'} py-3 text-navy placeholder-transparent focus:outline-none focus:border-gold transition-colors ${big ? 'text-2xl font-bold tracking-tight' : 'text-base'} ${mono ? 'font-mono tracking-wider' : ''} ${copyable ? 'pr-10' : ''}`}
      />
      <label htmlFor={id} className="absolute left-0 -top-2 text-xs text-navy/80 tracking-[0.15em] uppercase font-semibold transition-all duration-300 peer-placeholder-shown:top-3 peer-placeholder-shown:text-base peer-placeholder-shown:text-navy/50 peer-placeholder-shown:tracking-normal peer-placeholder-shown:normal-case peer-placeholder-shown:font-normal peer-focus:-top-2 peer-focus:text-xs peer-focus:text-gold peer-focus:tracking-[0.15em] peer-focus:uppercase peer-focus:font-semibold">{label}</label>
      {copyable && (
        <button onClick={copy} type="button" className="absolute right-0 top-3 text-navy/40 hover:text-gold">
          {copied ? <Check className="w-4 h-4 text-gold" /> : <Copy className="w-4 h-4" />}
        </button>
      )}
      {hint && <p className="mt-2 text-[10px] text-navy/50 tracking-wide font-light">{hint}</p>}
    </div>
  );
}

function FileField({ label, file, setFile }) {
  return (
    <div>
      <p className="text-xs text-navy/80 tracking-[0.15em] uppercase font-semibold mb-3">{label}</p>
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

function Row({ label, value, mono, bold, badge }) {
  return (
    <div className="flex justify-between items-center pb-4 border-b border-navy/15">
      <span className="text-navy/50 text-[10px] tracking-[0.25em] uppercase font-semibold">{label}</span>
      {badge ? (
        <span className="px-3 py-1 bg-gold/15 border border-gold/30 text-gold text-[10px] tracking-[0.2em] uppercase font-bold">{value}</span>
      ) : (
        <span className={`text-navy text-right ml-4 ${mono ? 'font-mono text-xs tracking-wider' : 'text-sm'} ${bold ? 'font-bold' : 'font-semibold'}`}>{value}</span>
      )}
    </div>
  );
}

function ErrorBox({ text }) {
  return (
    <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="bg-red-50/80 border-l-2 border-red-500 px-4 py-3 text-sm text-red-800 font-light flex items-start gap-2.5">
      <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" /> {text}
    </motion.div>
  );
}

function HistoryRow({ d, symbol }) {
  const statusBadge = {
    pending: { color: 'text-gold bg-gold/15 border-gold/30', icon: Clock, label: 'Pending' },
    approved: { color: 'text-emerald-700 bg-emerald-50 border-emerald-300', icon: CheckCircle2, label: 'Approved' },
    rejected: { color: 'text-red-600 bg-red-50 border-red-300', icon: XCircle, label: 'Rejected' },
  };
  const s = statusBadge[d.status] || statusBadge.pending;
  const SIcon = s.icon;
  return (
    <div className="flex items-center justify-between gap-3 px-4 py-3 bg-white border border-navy/10">
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-9 h-9 bg-gold/10 rounded-full flex items-center justify-center flex-shrink-0">
          <ArrowDownToLine className="w-4 h-4 text-gold" />
        </div>
        <div className="min-w-0">
          <p className="text-navy font-semibold text-sm">{symbol}{Number(d.amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}</p>
          <p className="text-navy/50 text-[10px] capitalize mt-0.5">{d.method} · {new Date(d.createdAt).toLocaleDateString()}</p>
        </div>
      </div>
      <span className={`px-2.5 py-1 border text-[10px] tracking-wider uppercase font-bold flex items-center gap-1.5 ${s.color}`}>
        <SIcon className="w-3 h-3" /> {s.label}
      </span>
    </div>
  );
}
