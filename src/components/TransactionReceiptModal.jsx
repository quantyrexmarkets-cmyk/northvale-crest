import { motion, AnimatePresence } from 'framer-motion';
import {
  X, ArrowUpRight, ArrowDownRight, CheckCircle2, Clock, AlertCircle,
  Copy, Check, Download, Share2
} from 'lucide-react';
import { useState } from 'react';

const CURRENCY_SYMBOLS = {
  USD: '$', EUR: '€', GBP: '£', INR: '₹', JPY: '¥',
  CAD: 'C$', AUD: 'A$', NGN: '₦', ZAR: 'R', AED: 'د.إ',
};

export default function TransactionReceiptModal({ tx, currency = 'USD', onClose }) {
  const [copied, setCopied] = useState(false);

  if (!tx) return null;

  const symbol = CURRENCY_SYMBOLS[currency] || currency + ' ';
  const isCredit = tx.type === 'credit' || tx.type === 'deposit';
  const amount = Number(tx.amount || 0).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const status = tx.status || 'completed';
  const StatusIcon = status === 'pending' ? Clock : status === 'failed' ? AlertCircle : CheckCircle2;
  const statusColor = status === 'pending' ? 'text-amber-600 bg-amber-50' : status === 'failed' ? 'text-red-600 bg-red-50' : 'text-green-600 bg-green-50';

  const txDate = tx.createdAt ? new Date(tx.createdAt) : new Date();
  const txRef = tx.id ? tx.id.toString().slice(-12).toUpperCase() : 'N/A';
  const name = tx.merchant || tx.note || 'Transaction';

  const copyRef = () => {
    navigator.clipboard.writeText(txRef);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-[60] bg-navy/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-4"
      >
        <motion.div
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 40, opacity: 0 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl max-h-[90vh] overflow-y-auto"
        >
          {/* HEADER — Navy with amount */}
          <div className="relative bg-gradient-to-br from-navy via-[#101d3a] to-navy px-6 py-7 text-center overflow-hidden">
            <div className="absolute top-0 right-0 w-40 h-40 bg-gold/15 rounded-full blur-3xl pointer-events-none" />

            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-2 text-white/60 hover:text-white hover:bg-white/10 rounded transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div className={`relative w-14 h-14 mx-auto rounded-full flex items-center justify-center mb-4 ${isCredit ? 'bg-green-500/20' : 'bg-white/10'}`}>
              {isCredit ? (
                <ArrowDownRight className="w-6 h-6 text-green-300" />
              ) : (
                <ArrowUpRight className="w-6 h-6 text-white/80" />
              )}
            </div>

            <p className="text-white/50 text-[10px] tracking-[0.3em] uppercase font-bold">
              {isCredit ? 'Received' : 'Sent'}
            </p>

            <p className="text-white text-3xl font-bold mt-2 tracking-tight">
              {isCredit ? '+' : '−'}{symbol}{amount}
            </p>

            <p className="text-white/60 text-xs mt-3">
              {txDate.toLocaleString(undefined, {
                weekday: 'short', month: 'short', day: 'numeric',
                hour: '2-digit', minute: '2-digit'
              })}
            </p>
          </div>

          {/* STATUS BANNER */}
          <div className={`px-6 py-3 flex items-center justify-center gap-2 ${statusColor}`}>
            <StatusIcon className="w-4 h-4" />
            <span className="text-xs font-bold tracking-[0.2em] uppercase">{status}</span>
          </div>

          {/* DETAILS */}
          <div className="px-6 py-5 space-y-1 divide-y divide-navy/5">
            <DetailRow label={isCredit ? 'From' : 'To'} value={name} />
            {tx.category && <DetailRow label="Category" value={tx.category} className="capitalize" />}
            {tx.note && <DetailRow label="Note" value={tx.note} />}
            <DetailRow label="Reference" value={txRef} mono action={
              <button onClick={copyRef} className="p-1 hover:bg-navy/5 rounded transition-colors">
                {copied ? <Check className="w-3.5 h-3.5 text-green-600" /> : <Copy className="w-3.5 h-3.5 text-navy/40" />}
              </button>
            } />
            <DetailRow label="Type" value={isCredit ? 'Credit' : 'Debit'} />
            <DetailRow label="Date" value={txDate.toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })} />
            <DetailRow label="Time" value={txDate.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit' })} />
          </div>

          {/* FOOTER */}
          <div className="px-6 py-4 bg-navy/[0.02] border-t border-navy/5">
            <p className="text-navy/40 text-[10px] text-center tracking-wider">
              This receipt is securely stored in your account
            </p>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

function DetailRow({ label, value, mono, action, className = '' }) {
  return (
    <div className="flex items-center justify-between gap-3 py-3">
      <span className="text-navy/50 text-[10px] tracking-[0.2em] uppercase font-semibold">{label}</span>
      <div className="flex items-center gap-2">
        <span className={`text-navy text-sm font-semibold text-right ${mono ? 'font-mono tracking-wider' : ''} ${className}`}>
          {value}
        </span>
        {action}
      </div>
    </div>
  );
}
