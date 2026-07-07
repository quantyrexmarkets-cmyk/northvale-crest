import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft, Loader2, Globe2, ShieldAlert, Clock, CheckCircle2, XCircle, Wallet,
} from 'lucide-react';
import { externalTransfers, transferValidation } from '../lib/api';
import { COMPLIANCE_FEES } from '../lib/feeTypes';
import { PaymentSubmitPanel } from '../components/PaymentSubmitPanel';

const fmt = (n) => Number(n || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const CURRENCY_SYMBOLS = {
  USD: '$', EUR: '€', GBP: '£', INR: '₹', JPY: '¥',
  CAD: 'C$', AUD: 'A$',
};

export default function DashboardWireDetail() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showPayModal, setShowPayModal] = useState(false);

  const load = () => {
    setLoading(true);
    externalTransfers.detail(id)
      .then(setData)
      .catch(err => setError(err?.message || 'Failed to load transfer'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [id]);

  if (loading) {
    return <div className="flex justify-center py-20"><Loader2 className="w-6 h-6 text-gold animate-spin" /></div>;
  }
  if (error || !data) {
    return (
      <div className="max-w-2xl mx-auto px-1 pb-12">
        <Link to="/dashboard/transfer-history" className="inline-flex items-center gap-1 text-navy/60 hover:text-navy text-xs mb-4">
          <ChevronLeft className="w-4 h-4" /> Back to History
        </Link>
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl text-sm">{error || 'Not found'}</div>
      </div>
    );
  }

  const tr = data.transfer;
  const symbol = CURRENCY_SYMBOLS[tr.currency] || tr.currency + ' ';
  const req = tr.requirement;
  const reqMeta = req ? COMPLIANCE_FEES[req.type] : null;

  return (
    <div className="max-w-2xl mx-auto px-1 pb-12">
      <Link to="/dashboard/transfer-history" className="inline-flex items-center gap-1 text-navy/60 hover:text-navy text-xs mb-4">
        <ChevronLeft className="w-4 h-4" /> Back to History
      </Link>

      <div className="bg-white border border-navy/10 rounded-2xl p-6 mb-4">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-purple-100 text-purple-700 border border-purple-200 flex items-center justify-center flex-shrink-0">
            <Globe2 className="w-6 h-6" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-navy/40 text-[9px] tracking-[0.25em] uppercase font-bold">Bank Wire Transfer</p>
            <h1 className="text-navy font-semibold text-xl sm:text-2xl tracking-tight leading-tight mt-0.5">
              {tr.bankDetails?.holderName || '—'}
            </h1>
            <p className="text-navy/50 text-xs mt-0.5">{tr.bankDetails?.bankName}</p>
          </div>
        </div>
        <div className="mt-5 pt-5 border-t border-navy/10 flex items-end justify-between">
          <div>
            <p className="text-navy/40 text-[9px] tracking-[0.25em] uppercase font-bold">Amount</p>
            <p className="text-gold text-3xl font-bold tracking-tight mt-1">{symbol}{fmt(tr.amount)}</p>
          </div>
          <p className="text-navy/40 text-[10px]">{new Date(tr.createdAt).toLocaleString()}</p>
        </div>
      </div>

      {req && req.status === 'pending' && (
        <motion.div
          initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
          className="bg-amber-50 border border-amber-200 rounded-2xl p-6 mb-4"
        >
          <div className="flex items-center gap-2 mb-3">
            <ShieldAlert className="w-5 h-5 text-amber-700" />
            <h2 className="text-amber-900 font-bold text-base">{reqMeta?.name || 'Validation'} Required</h2>
          </div>
          <p className="text-amber-900/80 text-sm leading-relaxed mb-4">
            Your transfer of <span className="font-semibold">{symbol}{fmt(tr.amount)}</span> to {tr.bankDetails?.holderName} has been placed on hold pending additional validation.
            {req.reason && <> Reason: <span className="italic">{req.reason}</span></>}
          </p>
          <div className="grid grid-cols-2 gap-4 mb-5">
            <div>
              <p className="text-amber-900/60 text-[9px] tracking-[0.2em] uppercase font-bold mb-1">Requirement</p>
              <p className="text-amber-900 font-semibold text-sm">{reqMeta?.name || req.type}</p>
            </div>
            <div>
              <p className="text-amber-900/60 text-[9px] tracking-[0.2em] uppercase font-bold mb-1">Amount</p>
              <p className="text-amber-900 font-bold text-lg">{symbol}{fmt(req.amount)}</p>
            </div>
          </div>
          <button
            onClick={() => setShowPayModal(true)}
            className="w-full py-3 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold tracking-[0.2em] uppercase rounded-lg flex items-center justify-center gap-2"
          >
            <Wallet className="w-3.5 h-3.5" /> Complete Validation
          </button>
        </motion.div>
      )}

      {req && req.status === 'awaiting_verification' && (
        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-6 mb-4">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="w-5 h-5 text-blue-700" />
            <h2 className="text-blue-900 font-bold text-base">Validation Under Review</h2>
          </div>
          <p className="text-blue-900/80 text-sm leading-relaxed">
            Your validation payment has been received and is currently being reviewed by our compliance team. Verification typically completes within 1–3 business days. You'll be notified as soon as it's approved.
          </p>
        </div>
      )}

      {tr.status === 'completed' && (
        <div className="bg-green-50 border border-green-200 rounded-2xl p-6 mb-4">
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle2 className="w-5 h-5 text-green-700" />
            <h2 className="text-green-900 font-bold text-base">Transfer Completed</h2>
          </div>
          <p className="text-green-900/80 text-sm">Funds have been successfully released to the recipient.</p>
        </div>
      )}

      {tr.status === 'rejected' && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-6 mb-4">
          <div className="flex items-center gap-2 mb-2">
            <XCircle className="w-5 h-5 text-red-700" />
            <h2 className="text-red-900 font-bold text-base">Transfer Rejected</h2>
          </div>
          {tr.decisionNote && <p className="text-red-900/80 text-sm">Reason: {tr.decisionNote}</p>}
        </div>
      )}

      <div className="bg-white border border-navy/10 rounded-2xl p-6 mb-4">
        <p className="text-navy/40 text-[9px] tracking-[0.25em] uppercase font-bold mb-3">Beneficiary Details</p>
        <div className="space-y-2 text-sm">
          <Row label="Holder Name" value={tr.bankDetails?.holderName} />
          <Row label="Bank Name" value={tr.bankDetails?.bankName} />
          <Row label="Account Number" value={tr.bankDetails?.accountNumber} mono />
          {tr.bankDetails?.bankCode && <Row label={tr.bankDetails?.bankCodeType || 'Bank Code'} value={tr.bankDetails.bankCode} mono />}
          {tr.bankDetails?.swift && <Row label="SWIFT" value={tr.bankDetails.swift} mono />}
          {tr.bankDetails?.country && <Row label="Country" value={tr.bankDetails.country} />}
          {tr.reason && <Row label="Reason" value={tr.reason} />}
        </div>
      </div>

      <AnimatePresence>
        {showPayModal && req && (
          <PaymentSubmitPanel
            fee={{
              type: req.type,
              amount: req.amount,
              currency: req.currency,
            }}
            onClose={() => setShowPayModal(false)}
            onSubmit={async (payload) => {
              await transferValidation.pay({ transferId: tr.id, ...payload });
            }}
            onSubmitted={() => { setShowPayModal(false); load(); }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function Row({ label, value, mono }) {
  return (
    <div className="flex justify-between gap-3">
      <span className="text-navy/40 uppercase tracking-wider text-[10px] font-bold">{label}</span>
      <span className={`text-navy font-semibold text-right ${mono ? 'font-mono' : ''}`}>{value || '—'}</span>
    </div>
  );
}
