import { useState, useEffect } from 'react';
import { useOutletContext, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
 Send, ArrowRight, CheckCircle2, AlertCircle,
 User, Loader2, Users, Clock
} from 'lucide-react';
import { transfers } from '../lib/api';

const CURRENCY_SYMBOLS = {
 USD: '$', EUR: '€', GBP: '£', INR: '₹', JPY: '¥',
 CAD: 'C$', AUD: 'A$', CHF: 'CHF', CNY: '¥',
};

const fadeUp = {
 hidden: { opacity: 0, y: 24 },
 visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.25, 0.1, 0.25, 1] } }
};

const stagger = {
 hidden: {},
 visible: { transition: { staggerChildren: 0.1, delayChildren: 0.05 } }
};

const STEP_LABELS = ['Recipient', 'Confirm', 'Complete'];

export default function DashboardTransfers() {
 const { profile } = useOutletContext();
 const navigate = useNavigate();
 const currency = profile?.currency || 'USD';
 const symbol = CURRENCY_SYMBOLS[currency] || currency;

 const [searchParams] = useSearchParams();
 const [step, setStep] = useState(1);
 const [recipientId, setRecipientId] = useState('');
 const [recipientInfo, setRecipientInfo] = useState(null);
 const [amount, setAmount] = useState('');
 const [note, setNote] = useState('');
 const [loading, setLoading] = useState(false);
 const [error, setError] = useState('');
 const [result, setResult] = useState(null);
 const [recents, setRecents] = useState([]);
 const [recentsLoading, setRecentsLoading] = useState(true);
 const [quickMode, setQuickMode] = useState(false); // true when recipient picked from recent

 // Load recent recipients
 useEffect(() => {
  transfers.recent()
   .then(({ recipients }) => setRecents(recipients || []))
   .catch(() => setRecents([]))
   .finally(() => setRecentsLoading(false));
 }, []);

 // Pre-fill from URL: ?to=NC-XXXX-XXXX-XXXX
 useEffect(() => {
  const to = searchParams.get('to');
  if (to) setRecipientId(to);
 }, [searchParams]);

 // Quick send: click a recent recipient
 const handleQuickSelect = async (recipient) => {
  setRecipientId(recipient.accountId);
  setError('');
  setLoading(true);
  try {
   const info = await transfers.lookup(recipient.accountId);
   setRecipientInfo(info);
   setQuickMode(true);
   setTimeout(() => {
    document.getElementById('amount-input')?.focus();
   }, 150);
  } catch (err) {
   setError(err.message || 'Could not load recipient');
  } finally {
   setLoading(false);
  }
 };

 const exitQuickMode = () => {
  setQuickMode(false);
  setRecipientInfo(null);
  setRecipientId('');
  setAmount('');
 };

 const handleVerifyAndContinue = async (e) => {
  e.preventDefault();
  setError('');
  if (!amount || Number(amount) <= 0) return setError('Enter a valid amount');

  // Quick mode: recipient already verified, skip lookup
  if (quickMode && recipientInfo) {
   setStep(2);
   return;
  }

  if (!recipientId.trim()) return setError('Enter a recipient Account ID');
  if (!/^(nc|cb)-/i.test(recipientId.trim())) return setError('Invalid format. Use NC-XXXX-XXXX-XXXX');

  setLoading(true);
  try {
   const info = await transfers.lookup(recipientId.trim());
   setRecipientInfo(info);
   setStep(2);
  } catch (err) {
   setError(err.message || 'Recipient not found');
  } finally {
   setLoading(false);
  }
 };

 const handleConfirmSend = async () => {
  setError('');
  setLoading(true);
  try {
   const res = await transfers.send(recipientInfo.accountId, Number(amount), note);
   setResult(res);
   setStep(3);
  } catch (err) {
   setError(err.message || 'Transfer failed');
  } finally {
   setLoading(false);
  }
 };

 const reset = () => {
  setStep(1);
  setQuickMode(false);
  setRecipientId('');
  setRecipientInfo(null);
  setAmount('');
  setNote('');
  setError('');
  setResult(null);
 };

 const currentLabel = STEP_LABELS[step - 1];

 return (
  <div className="max-w-xl mx-auto px-1 pb-12 relative">

   {/* Subtle gold radial */}
   <div className="absolute -top-20 right-0 w-72 h-72 rounded-full bg-gold/[0.04] blur-3xl pointer-events-none" />

   {/* ═══ Progress header (matches SignUp) ═══ */}
   <div className="flex items-end justify-between mb-3 mt-2">
    <p className="text-navy/60 text-[10px] tracking-[0.3em] uppercase font-semibold">
     Step {step} of 3
    </p>
    <p className="text-gold text-xs font-bold tracking-wide">{currentLabel}</p>
   </div>
   <div className="h-[3px] bg-navy/10 rounded-full overflow-hidden mb-10">
    <motion.div
     className="h-full bg-gold"
     initial={{ width: 0 }}
     animate={{ width: `${(step / 3) * 100}%` }}
     transition={{ duration: 0.5, ease: 'easeOut' }}
    />
   </div>

   {/* Section label */}
   <motion.div
    initial="hidden"
    animate="visible"
    variants={stagger}
    className="relative z-10"
   >
    <motion.div variants={fadeUp} className="flex items-center gap-4 mb-6">
     <div className="w-10 h-px bg-gold" />
     <p className="text-gold font-semibold tracking-[0.3em] text-[10px] uppercase">
      Step {step} · {currentLabel}
     </p>
    </motion.div>

    {/* ═══════ STEP 1: ENTER DETAILS ═══════ */}
       {/* ═══ Recent Recipients ═══ */}
   {step === 1 && recents.length > 0 && (
    <div className="mb-8">
     <div className="flex items-center justify-between mb-4">
      <div className="flex items-center gap-2">
       <Users className="w-3.5 h-3.5 text-gold" />
       <p className="text-navy/60 text-[10px] tracking-[0.3em] uppercase font-semibold">Recent</p>
      </div>
      {recents.length > 4 && (
       <p className="text-navy/40 text-[10px] tracking-wider">Swipe →</p>
      )}
     </div>

     <div className="flex gap-3 overflow-x-auto pb-2 -mx-1 px-1 scrollbar-hide">
      {recents.map((r) => {
       const initials = (r.recipientName || 'NC')
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map(w => w[0])
        .join('')
        .toUpperCase();
       const isSelected = recipientInfo?.accountId === r.accountId;
       return (
        <button
         key={r.accountId}
         onClick={() => navigate(`/dashboard/transfers/with/${r.accountId}`)}
         disabled={loading}
         className={`flex-shrink-0 flex flex-col items-center gap-2 group transition-all ${
          isSelected ? 'opacity-100' : 'opacity-90 hover:opacity-100'
         }`}
        >
         <div className={`w-14 h-14 rounded-full flex items-center justify-center font-bold text-sm tracking-wider transition-all ${
          isSelected
           ? 'bg-gold text-navy ring-2 ring-gold ring-offset-2 ring-offset-cream'
           : 'bg-navy text-cream group-hover:ring-2 group-hover:ring-gold/40 group-hover:ring-offset-2 group-hover:ring-offset-cream'
         }`}>
          {initials}
         </div>
         <p className="text-navy text-[10px] font-semibold truncate max-w-[64px] text-center">
          {(r.recipientName || 'Unknown').split(' ')[0]}
         </p>
        </button>
       );
      })}
     </div>

     <div className="border-t border-navy/10 mt-4 pt-4">
      <p className="text-navy/40 text-[10px] tracking-[0.3em] uppercase font-semibold mb-3">Or enter new</p>
     </div>
    </div>
   )}

   {step === 1 && (
     <>
      <motion.h2
       variants={fadeUp}
       className="text-navy font-semibold text-3xl sm:text-4xl leading-tight tracking-tight mb-3"
      >
       Send funds<br />
       <span className="text-gold">
        privately.
       </span>
      </motion.h2>
      <motion.p variants={fadeUp} className="text-navy/60 text-sm font-light mb-10 leading-relaxed">
       Transfer to any Northvale Crest member instantly. Funds settle immediately.
      </motion.p>

      <motion.form variants={fadeUp} onSubmit={handleVerifyAndContinue} className="space-y-8">

       {/* Recipient Account ID — floating label, bottom border */}
       <div className="relative">
        <input
         type="text"
         id="recipient"
         value={recipientId}
         onChange={(e) => setRecipientId(e.target.value.toUpperCase())}
         placeholder=" "
         required
         className="peer w-full bg-transparent border-0 border-b-2 border-navy/40 px-0 py-3 text-navy text-base font-mono tracking-wider placeholder-transparent focus:outline-none focus:border-gold transition-colors"
        />
        <label
         htmlFor="recipient"
         className="absolute left-0 -top-2 text-xs text-navy/80 tracking-[0.15em] uppercase font-semibold transition-all duration-300 peer-placeholder-shown:top-3 peer-placeholder-shown:text-base peer-placeholder-shown:text-navy/50 peer-placeholder-shown:tracking-normal peer-placeholder-shown:normal-case peer-placeholder-shown:font-normal peer-focus:-top-2 peer-focus:text-xs peer-focus:text-gold peer-focus:tracking-[0.15em] peer-focus:uppercase peer-focus:font-semibold"
        >
         Recipient Account ID
        </label>
        <p className="mt-2 text-[10px] text-navy/50 tracking-wide font-light">
         Format: NC-XXXX-XXXX-XXXX
        </p>
       </div>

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
       </div>

       {/* Note */}
       <div className="relative">
        <input
         type="text"
         id="note"
         value={note}
         onChange={(e) => setNote(e.target.value)}
         placeholder=" "
         maxLength={80}
         className="peer w-full bg-transparent border-0 border-b-2 border-navy/40 px-0 py-3 text-navy text-base placeholder-transparent focus:outline-none focus:border-gold transition-colors"
        />
        <label
         htmlFor="note"
         className="absolute left-0 -top-2 text-xs text-navy/80 tracking-[0.15em] uppercase font-semibold transition-all duration-300 peer-placeholder-shown:top-3 peer-placeholder-shown:text-base peer-placeholder-shown:text-navy/50 peer-placeholder-shown:tracking-normal peer-placeholder-shown:normal-case peer-placeholder-shown:font-normal peer-focus:-top-2 peer-focus:text-xs peer-focus:text-gold peer-focus:tracking-[0.15em] peer-focus:uppercase peer-focus:font-semibold"
        >
         Note <span className="normal-case tracking-normal font-light text-navy/40">(optional)</span>
        </label>
       </div>

       {error && (
        <motion.div
         initial={{ opacity: 0, y: -8 }}
         animate={{ opacity: 1, y: 0 }}
         className="bg-red-50/80 border-l-2 border-red-500 px-4 py-3 text-sm text-red-800 font-light"
        >
         {error}
        </motion.div>
       )}

       <button
        type="submit"
        disabled={loading}
        className="group relative w-full bg-gold text-navy font-bold py-4 text-xs tracking-[0.3em] uppercase overflow-hidden transition-all duration-300 hover:bg-[#d4ae2f] active:scale-[0.99] shadow-lg shadow-gold/20 disabled:opacity-60 disabled:cursor-not-allowed mt-4"
       >
        <span className="relative z-10 flex items-center justify-center gap-3">
         {loading ? (
          <>
           <Loader2 className="w-3.5 h-3.5 animate-spin" />
           Verifying
          </>
         ) : (
          <>
           Continue
           <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </>
         )}
        </span>
        <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/30 to-white/0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
       </button>
      </motion.form>
     </>
    )}

    {/* ═══════ STEP 2: CONFIRM ═══════ */}
    {step === 2 && recipientInfo && (
     <>
      <motion.h2
       variants={fadeUp}
       className="text-navy font-semibold text-3xl sm:text-4xl leading-tight tracking-tight mb-3"
      >
       Review<br />
       <span className="text-gold">
        your transfer.
       </span>
      </motion.h2>
      <motion.p variants={fadeUp} className="text-navy/60 text-sm font-light mb-10 leading-relaxed">
       Confirm details before completing the transfer.
      </motion.p>

      {/* Amount hero */}
      <motion.div variants={fadeUp} className="border-l-2 border-gold pl-6 mb-10">
       <p className="text-navy/60 text-[10px] tracking-[0.25em] uppercase font-semibold mb-2">Amount</p>
       <p className="text-navy font-bold text-5xl tracking-tight">
        {symbol}{Number(amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}
       </p>
       <p className="text-navy/50 text-[10px] tracking-[0.25em] uppercase font-semibold mt-2">{currency}</p>
      </motion.div>

      {/* Details */}
      <motion.div variants={fadeUp} className="space-y-6 mb-8">

       <div>
        <p className="text-navy/50 text-[10px] tracking-[0.25em] uppercase font-semibold mb-2">Recipient</p>
        <div className="flex items-center gap-3 pb-4 border-b border-navy/15">
         <div className="w-10 h-10 rounded-full bg-gold/15 flex items-center justify-center">
          <User className="w-4 h-4 text-gold" />
         </div>
         <div className="flex-1 min-w-0">
          <p className="text-navy font-semibold text-base truncate">{recipientInfo.recipientName}</p>
          <p className="text-navy/60 font-mono text-xs mt-0.5 tracking-wider">{recipientInfo.accountId}</p>
         </div>
        </div>
       </div>

       {note && (
        <div className="pb-4 border-b border-navy/15">
         <p className="text-navy/50 text-[10px] tracking-[0.25em] uppercase font-semibold mb-2">Note</p>
         <p className="text-navy text-sm font-light leading-relaxed">{note}</p>
        </div>
       )}

       <div className="pb-4 border-b border-navy/15">
        <p className="text-navy/50 text-[10px] tracking-[0.25em] uppercase font-semibold mb-2">Fee</p>
        <p className="text-navy text-sm font-light">No fee · Northvale Crest members</p>
       </div>
      </motion.div>

      {error && (
       <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6 bg-red-50/80 border-l-2 border-red-500 px-4 py-3 text-sm text-red-800 font-light"
       >
        {error}
       </motion.div>
      )}

      <motion.div variants={fadeUp} className="grid grid-cols-2 gap-3">
       <button
        onClick={() => { setStep(1); setError(''); }}
        disabled={loading}
        className="bg-white border-2 border-navy/40 text-navy font-bold py-4 text-xs tracking-[0.3em] uppercase hover:border-navy hover:bg-navy/5 transition-all"
       >
        ← Back
       </button>
       <button
        onClick={handleConfirmSend}
        disabled={loading}
        className="group relative bg-gold text-navy font-bold py-4 text-xs tracking-[0.3em] uppercase overflow-hidden hover:bg-[#d4ae2f] active:scale-[0.99] shadow-lg shadow-gold/20 disabled:opacity-60 transition-all"
       >
        <span className="relative z-10 flex items-center justify-center gap-2">
         {loading ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
         ) : (
          <>Confirm <Send className="w-3.5 h-3.5" /></>
         )}
        </span>
       </button>
      </motion.div>
     </>
    )}

    {/* ═══════ STEP 3: SUCCESS ═══════ */}
    {step === 3 && result && (
     <>
      <motion.div
       variants={fadeUp}
       className="flex flex-col items-center text-center mb-10"
      >
       <motion.div
        initial={{ scale: 0, rotate: -90 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ delay: 0.2, type: 'spring', damping: 12 }}
        className="w-20 h-20 mb-6 bg-gradient-to-br from-gold to-[#a68420] rounded-full flex items-center justify-center shadow-2xl shadow-gold/30"
       >
        <CheckCircle2 className="w-10 h-10 text-navy" strokeWidth={2.5} />
       </motion.div>

       <h2 className="text-navy font-semibold text-3xl sm:text-4xl leading-tight tracking-tight mb-3">
        Transfer<br />
        <span className="text-gold">
         complete.
        </span>
       </h2>
       <p className="text-navy/60 text-sm font-light leading-relaxed max-w-sm">
        Your funds have been delivered securely. Both parties have been notified.
       </p>
      </motion.div>

      <motion.div variants={fadeUp} className="space-y-5 mb-10">
       <div className="flex justify-between items-baseline pb-4 border-b border-navy/15">
        <span className="text-navy/50 text-[10px] tracking-[0.25em] uppercase font-semibold">Sent</span>
        <span className="text-navy font-bold text-2xl tracking-tight">
         {symbol}{Number(result.amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}
        </span>
       </div>
       <div className="flex justify-between items-center pb-4 border-b border-navy/15">
        <span className="text-navy/50 text-[10px] tracking-[0.25em] uppercase font-semibold">To</span>
        <span className="text-navy font-semibold text-sm text-right truncate ml-4">{result.recipient.name}</span>
       </div>
       <div className="flex justify-between items-center pb-4 border-b border-navy/15">
        <span className="text-navy/50 text-[10px] tracking-[0.25em] uppercase font-semibold">Account</span>
        <span className="text-navy/80 font-mono text-xs tracking-wider">{result.recipient.accountId}</span>
       </div>
       <div className="flex justify-between items-baseline pt-2">
        <span className="text-gold text-[10px] tracking-[0.25em] uppercase font-semibold">New Balance</span>
        <span className="text-gold font-bold text-lg tracking-tight">
         {symbol}{Number(result.newBalance).toLocaleString('en-US', { minimumFractionDigits: 2 })}
        </span>
       </div>
      </motion.div>

      <motion.div variants={fadeUp} className="grid grid-cols-2 gap-3">
       <button
        onClick={reset}
        className="bg-white border-2 border-navy/40 text-navy font-bold py-4 text-xs tracking-[0.3em] uppercase hover:border-navy hover:bg-navy/5 transition-all"
       >
        New Transfer
       </button>
       <button
        onClick={() => navigate('/dashboard')}
        className="group relative bg-gold text-navy font-bold py-4 text-xs tracking-[0.3em] uppercase overflow-hidden hover:bg-[#d4ae2f] active:scale-[0.99] shadow-lg shadow-gold/20 transition-all"
       >
        <span className="relative z-10 flex items-center justify-center gap-2">
         Done <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
        </span>
       </button>
      </motion.div>
     </>
    )}

   </motion.div>
  </div>
 );
}
