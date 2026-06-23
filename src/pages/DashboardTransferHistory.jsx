import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate, useOutletContext } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChevronLeft, Send, Check, CheckCheck, Loader2, X, AlertCircle } from 'lucide-react';
import { transfers } from '../lib/api';

const CURRENCY_SYMBOLS = {
  USD: '$', EUR: '€', GBP: '£', INR: '₹', JPY: '¥',
  CAD: 'C$', AUD: 'A$', NGN: '₦', ZAR: 'R', AED: 'د.إ',
};

function formatAmount(n) {
  return Number(n || 0).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function dayLabel(date) {
  const d = new Date(date);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  if (d.toDateString() === today.toDateString()) return 'Today';
  if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: d.getFullYear() !== today.getFullYear() ? 'numeric' : undefined });
}

function timeLabel(date) {
  return new Date(date).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
}

function getInitials(name) {
  if (!name) return 'CB';
  return name.split(' ').filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
}

export default function DashboardTransferHistory() {
  const { accountId } = useParams();
  const navigate = useNavigate();
  const { profile } = useOutletContext();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const scrollRef = useRef(null);

  // Send sheet state
  const [sendOpen, setSendOpen] = useState(false);
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState('');

  const balance = profile?.balance || 0;

  const handleSend = async () => {
    setSendError('');
    const amt = Number(amount);
    if (!amt || amt <= 0) return setSendError('Enter a valid amount');
    if (amt > balance) return setSendError('Insufficient balance');
    setSending(true);
    try {
      await transfers.send(user.accountId, amt, note);
      // Refresh history
      const fresh = await transfers.history(accountId);
      setData(fresh);
      setSendOpen(false);
      setAmount('');
      setNote('');
      setTimeout(() => {
        if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
      }, 100);
    } catch (err) {
      setSendError(err.message || 'Transfer failed');
    } finally {
      setSending(false);
    }
  };

  const currency = profile?.currency || 'USD';
  const symbol = CURRENCY_SYMBOLS[currency] || currency;

  useEffect(() => {
    transfers.history(accountId)
      .then(setData)
      .catch(() => setData({ user: null, history: [], totals: {} }))
      .finally(() => setLoading(false));
  }, [accountId]);

  useEffect(() => {
    // Scroll to bottom when data loads
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [data]);

  if (loading) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center">
        <Loader2 className="w-6 h-6 text-gold animate-spin" />
      </div>
    );
  }

  const { user, history = [], totals = {} } = data || {};

  // Group history by day
  const grouped = [];
  let lastDay = null;
  history.forEach(t => {
    const day = dayLabel(t.createdAt);
    if (day !== lastDay) {
      grouped.push({ type: 'day', label: day });
      lastDay = day;
    }
    grouped.push({ type: 'tx', ...t });
  });

  return (
    <div className="fixed inset-x-0 lg:left-64 top-[73px] bottom-0 bg-cream flex flex-col z-10">

      {/* ─────── HEADER (sticky) ─────── */}
      <header className="bg-navy text-cream sticky top-0 z-20 shadow-lg shadow-navy/20">
        <div className="px-4 py-3 flex items-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="p-2 -ml-2 hover:bg-cream/10 rounded transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="w-10 h-10 rounded-full bg-gold/20 border border-gold/30 flex items-center justify-center font-bold text-sm text-gold flex-shrink-0 overflow-hidden">
            {user?.avatarUrl ? (
              <img src={user.avatarUrl} alt="" className="w-full h-full object-cover" />
            ) : (
              getInitials(user?.name)
            )}
          </div>

          <div className="flex-1 min-w-0">
            <p className="text-cream font-bold text-sm truncate">{user?.name || 'Member'}</p>
            <p className="text-cream/40 text-[10px] font-mono tracking-wider truncate">{user?.accountId}</p>
          </div>
        </div>

        {/* Totals strip */}
        {history.length > 0 && (
          <div className="px-4 py-3 bg-cream/[0.04] border-t border-cream/10 grid grid-cols-3 gap-3">
            <div>
              <p className="text-cream/40 text-[9px] tracking-[0.2em] uppercase font-bold">Sent</p>
              <p className="text-cream font-bold text-sm mt-0.5">{symbol}{formatAmount(totals.sent)}</p>
            </div>
            <div>
              <p className="text-cream/40 text-[9px] tracking-[0.2em] uppercase font-bold">Received</p>
              <p className="text-cream font-bold text-sm mt-0.5">{symbol}{formatAmount(totals.received)}</p>
            </div>
            <div>
              <p className="text-cream/40 text-[9px] tracking-[0.2em] uppercase font-bold">Transfers</p>
              <p className="text-cream font-bold text-sm mt-0.5">{totals.count || 0}</p>
            </div>
          </div>
        )}
      </header>

      {/* ─────── CHAT AREA ─────── */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-4 py-6"
      >
        {history.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center px-8">
            <div className="w-16 h-16 rounded-full bg-navy/[0.04] flex items-center justify-center mb-4">
              <Send className="w-6 h-6 text-navy/30" />
            </div>
            <p className="text-navy font-bold text-sm">No transfers yet</p>
            <p className="text-navy/50 text-xs mt-2 max-w-xs">
              Send your first transfer to {user?.name?.split(' ')[0] || 'this member'} to start your transfer history.
            </p>
          </div>
        ) : (
          <div className="space-y-3 max-w-xl mx-auto">
            {grouped.map((item, i) => {
              if (item.type === 'day') {
                return (
                  <div key={`day-${i}`} className="flex items-center gap-3 my-4">
                    <div className="h-px flex-1 bg-navy/10" />
                    <p className="text-navy/40 text-[10px] tracking-[0.25em] uppercase font-bold">{item.label}</p>
                    <div className="h-px flex-1 bg-navy/10" />
                  </div>
                );
              }

              const isSent = item.direction === 'sent';
              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }}
                  className={`flex ${isSent ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-[75%] ${isSent ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
                    <div
                      className={`px-4 py-3 rounded-2xl ${
                        isSent
                          ? 'bg-navy text-cream rounded-tr-sm'
                          : 'bg-white border border-navy/10 text-navy rounded-tl-sm'
                      }`}
                      style={{
                        boxShadow: isSent
                          ? '0 4px 12px -4px rgba(10, 18, 38, 0.3)'
                          : '0 2px 8px -2px rgba(10, 18, 38, 0.08)',
                      }}
                    >
                      <p className={`text-lg font-bold tracking-tight ${isSent ? 'text-gold' : 'text-navy'}`}>
                        {isSent ? '−' : '+'}{symbol}{formatAmount(item.amount)}
                      </p>
                      {item.note && (
                        <p className={`text-xs mt-1.5 ${isSent ? 'text-cream/70' : 'text-navy/60'} border-t ${isSent ? 'border-cream/15' : 'border-navy/10'} pt-1.5`}>
                          {item.note}
                        </p>
                      )}
                    </div>
                    <div className={`flex items-center gap-1.5 px-1 ${isSent ? 'flex-row-reverse' : ''}`}>
                      <p className="text-navy/40 text-[10px] font-medium tracking-wider">{timeLabel(item.createdAt)}</p>
                      {isSent && (
                        item.status === 'completed' ? (
                          <CheckCheck className="w-3 h-3 text-gold" />
                        ) : (
                          <Check className="w-3 h-3 text-navy/40" />
                        )
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* ─────── BOTTOM SEND SHEET ─────── */}
      <div className="flex-shrink-0 bg-white border-t border-navy/10 pb-safe">
        {!sendOpen ? (
          /* Collapsed: just a button */
          <div className="px-4 py-4">
            <button
              onClick={() => setSendOpen(true)}
              className="w-full bg-gold hover:bg-gold/90 text-navy font-bold text-sm tracking-[0.15em] uppercase py-4 rounded-xl flex items-center justify-center gap-2 transition-colors shadow-lg shadow-gold/20"
            >
              <Send className="w-4 h-4" />
              Send Money to {user?.name?.split(' ')[0] || 'Member'}
            </button>
          </div>
        ) : (
          /* Expanded: inline send form */
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ type: 'spring', damping: 25, stiffness: 280 }}
            className="px-4 pt-3 pb-3 space-y-2.5"
          >
            {/* Balance pill */}
            <div className="flex items-center justify-between">
              <div className="inline-flex items-center gap-1.5 text-[10px]">
                <span className="text-navy/40 tracking-[0.15em] uppercase font-bold">Balance:</span>
                <span className="text-navy font-bold">{symbol}{formatAmount(balance)}</span>
              </div>
              <button
                onClick={() => { setSendOpen(false); setSendError(''); setAmount(''); setNote(''); }}
                className="p-1.5 text-navy/40 hover:text-navy hover:bg-navy/5 rounded transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Amount + send row */}
            <div className="flex items-center gap-2">
              <div className="flex-1 relative bg-cream border border-navy/15 rounded-xl px-4 py-2.5 flex items-center gap-2 min-w-0">
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={amount}
                  onChange={(e) => { setAmount(e.target.value); setSendError(''); }}
                  placeholder="0.00"
                  autoFocus
                  className="flex-1 min-w-0 bg-transparent border-0 focus:outline-none text-navy text-xl font-bold tracking-tight placeholder-navy/30"
                />
                <span className="text-navy/50 text-xs font-bold tracking-wide flex-shrink-0">{currency}</span>
              </div>
              <button
                onClick={handleSend}
                disabled={sending || !amount || Number(amount) <= 0}
                className="w-11 h-11 bg-gold hover:bg-gold/90 disabled:bg-navy/10 disabled:cursor-not-allowed text-navy disabled:text-navy/30 rounded-xl flex items-center justify-center transition-colors flex-shrink-0"
              >
                {sending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
              </button>
            </div>

            {/* Note */}
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Add a note (optional)"
              className="w-full bg-cream border border-navy/15 rounded-xl px-4 py-2.5 text-navy text-sm focus:outline-none focus:border-gold/60 placeholder-navy/40"
            />

            {/* Error */}
            {sendError && (
              <motion.div
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-2 text-red-600 text-xs"
              >
                <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                <span>{sendError}</span>
              </motion.div>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
}
