import { useState } from 'react';
import { useOutletContext, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Send, ArrowRight, CheckCircle2, AlertCircle, Search,
  User, Wallet, X, Loader2
} from 'lucide-react';
import { transfers } from '../lib/api';

const CURRENCY_SYMBOLS = {
  USD: '$', EUR: '€', GBP: '£', INR: '₹', JPY: '¥',
  CAD: 'C$', AUD: 'A$', CHF: 'CHF', CNY: '¥',
};

export default function DashboardTransfers() {
  const { profile } = useOutletContext();
  const navigate = useNavigate();
  const currency = profile?.currency || 'USD';
  const symbol = CURRENCY_SYMBOLS[currency] || currency;

  const [step, setStep] = useState(1); // 1: enter, 2: confirm, 3: success
  const [recipientId, setRecipientId] = useState('');
  const [recipientInfo, setRecipientInfo] = useState(null);
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  // STEP 1 → verify recipient + go to confirm
  const handleVerifyAndContinue = async (e) => {
    e.preventDefault();
    setError('');

    if (!recipientId.trim()) return setError('Enter recipient Account ID');
    if (!/^cb-/i.test(recipientId.trim())) return setError('Invalid format. Use CB-XXXX-XXXX-XXXX');
    if (!amount || Number(amount) <= 0) return setError('Enter a valid amount');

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

  // STEP 2 → confirm send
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
    setRecipientId('');
    setRecipientInfo(null);
    setAmount('');
    setNote('');
    setError('');
    setResult(null);
  };

  return (
    <div className="max-w-md mx-auto lg:max-w-2xl space-y-5 pb-8">

      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <p className="text-navy/60 text-xs font-light">Banking</p>
        <p className="text-navy font-bold text-2xl tracking-tight mt-0.5">Transfer Money</p>
      </motion.div>

      {/* ═══════ STEP INDICATOR ═══════ */}
      <div className="flex items-center gap-2">
        {[1, 2, 3].map((n) => {
          const active = step >= n;
          return (
            <div key={n} className="flex-1">
              <div className={`h-1 rounded-full transition-all ${active ? 'bg-gold' : 'bg-navy/10'}`} />
            </div>
          );
        })}
      </div>

      {/* ═══════ STEP 1: ENTER DETAILS ═══════ */}
      {step === 1 && (
        <motion.form
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          onSubmit={handleVerifyAndContinue}
          className="space-y-5"
        >
          <div className="bg-white border border-navy/10 rounded-2xl p-5 space-y-5">

            <div>
              <label className="text-navy/70 text-[11px] font-semibold tracking-[0.2em] uppercase">Recipient Account ID</label>
              <div className="relative mt-2">
                <input
                  type="text"
                  value={recipientId}
                  onChange={(e) => setRecipientId(e.target.value.toUpperCase())}
                  placeholder="CB-XXXX-XXXX-XXXX"
                  className="w-full bg-cream/40 border border-navy/15 rounded-xl px-4 py-3.5 pr-10 text-navy font-mono text-sm font-semibold tracking-wider focus:outline-none focus:border-gold transition-colors"
                />
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-navy/40" />
              </div>
            </div>

            <div>
              <label className="text-navy/70 text-[11px] font-semibold tracking-[0.2em] uppercase">
                Amount ({currency})
              </label>
              <div className="relative mt-2">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gold font-bold text-lg">{symbol}</span>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full bg-cream/40 border border-navy/15 rounded-xl pl-9 pr-4 py-3.5 text-navy font-bold text-lg focus:outline-none focus:border-gold transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="text-navy/70 text-[11px] font-semibold tracking-[0.2em] uppercase">Note (optional)</label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="What's this for?"
                maxLength={80}
                className="w-full mt-2 bg-cream/40 border border-navy/15 rounded-xl px-4 py-3.5 text-navy text-sm focus:outline-none focus:border-gold transition-colors"
              />
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border-l-2 border-red-500 px-4 py-3 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-red-800 text-xs">{error}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gold hover:bg-[#d4ae2f] text-navy font-bold py-4 rounded-full text-xs tracking-[0.25em] uppercase shadow-lg shadow-gold/20 transition-all active:scale-[0.99] flex items-center justify-center gap-3 disabled:opacity-60"
          >
            {loading ? (
              <><Loader2 className="w-4 h-4 animate-spin" /> Verifying</>
            ) : (
              <>Continue <ArrowRight className="w-3.5 h-3.5" /></>
            )}
          </button>
        </motion.form>
      )}

      {/* ═══════ STEP 2: CONFIRM ═══════ */}
      {step === 2 && recipientInfo && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-5"
        >
          <div className="bg-gradient-to-br from-navy to-[#050a18] text-cream rounded-2xl p-6 shadow-xl shadow-navy/20">
            <p className="text-cream/40 text-[10px] tracking-[0.25em] uppercase font-semibold mb-3">You're sending</p>
            <p className="text-cream font-bold text-4xl tracking-tight">
              {symbol}{Number(amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </p>
            <p className="text-cream/50 text-[10px] tracking-[0.25em] uppercase font-semibold mt-1">{currency}</p>
          </div>

          <div className="bg-white border border-navy/10 rounded-2xl divide-y divide-navy/10">
            <div className="p-4 flex items-center gap-3">
              <div className="w-10 h-10 bg-gold/15 rounded-full flex items-center justify-center">
                <User className="w-4 h-4 text-gold" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-navy/50 text-[10px] tracking-[0.2em] uppercase font-semibold">To</p>
                <p className="text-navy font-semibold text-sm truncate">{recipientInfo.recipientName}</p>
                <p className="text-navy/60 font-mono text-xs mt-0.5">{recipientInfo.accountId}</p>
              </div>
            </div>

            {note && (
              <div className="p-4">
                <p className="text-navy/50 text-[10px] tracking-[0.2em] uppercase font-semibold">Note</p>
                <p className="text-navy text-sm mt-1">{note}</p>
              </div>
            )}
          </div>

          {error && (
            <div className="bg-red-50 border-l-2 border-red-500 px-4 py-3 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-red-800 text-xs">{error}</p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => { setStep(1); setError(''); }}
              disabled={loading}
              className="bg-white border border-navy/20 text-navy font-bold py-3.5 rounded-full text-xs tracking-[0.25em] uppercase hover:bg-navy/5 transition-all"
            >
              Back
            </button>
            <button
              onClick={handleConfirmSend}
              disabled={loading}
              className="bg-gold hover:bg-[#d4ae2f] text-navy font-bold py-3.5 rounded-full text-xs tracking-[0.25em] uppercase shadow-lg shadow-gold/20 transition-all flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Send className="w-3.5 h-3.5" /> Send</>}
            </button>
          </div>
        </motion.div>
      )}

      {/* ═══════ STEP 3: SUCCESS ═══════ */}
      {step === 3 && result && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white border border-gold/30 rounded-2xl p-8 text-center"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring' }}
            className="w-16 h-16 mx-auto bg-gold rounded-full flex items-center justify-center mb-4 shadow-lg shadow-gold/30"
          >
            <CheckCircle2 className="w-8 h-8 text-navy" strokeWidth={2.5} />
          </motion.div>

          <p className="text-navy font-bold text-xl mb-1">Transfer Complete</p>
          <p className="text-navy/60 text-sm mb-6">Your money is on its way</p>

          <div className="bg-cream/40 border border-navy/10 rounded-xl p-4 space-y-2 text-left">
            <div className="flex justify-between text-xs">
              <span className="text-navy/60">Sent</span>
              <span className="text-navy font-bold">{symbol}{Number(result.amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-navy/60">To</span>
              <span className="text-navy font-semibold truncate ml-2">{result.recipient.name}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-navy/60">Account</span>
              <span className="text-navy font-mono">{result.recipient.accountId}</span>
            </div>
            <div className="flex justify-between text-xs pt-2 border-t border-navy/10">
              <span className="text-navy/60">New balance</span>
              <span className="text-gold font-bold">{symbol}{Number(result.newBalance).toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 mt-6">
            <button
              onClick={reset}
              className="bg-white border border-navy/20 text-navy font-bold py-3 rounded-full text-xs tracking-[0.25em] uppercase hover:bg-navy/5"
            >
              New Transfer
            </button>
            <button
              onClick={() => navigate('/dashboard')}
              className="bg-gold hover:bg-[#d4ae2f] text-navy font-bold py-3 rounded-full text-xs tracking-[0.25em] uppercase shadow-lg shadow-gold/20"
            >
              Done
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
