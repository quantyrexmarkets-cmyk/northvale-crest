import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft, Loader2, Globe2, ShieldAlert, Clock, CheckCircle2, XCircle, Wallet, Info, Scale, PauseCircle, ChevronDown } from 'lucide-react';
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
  const [showReason, setShowReason] = useState(false);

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

      {req && req.status === 'pending' && (() => {
        const caseRef = `TX-${new Date(tr.createdAt).getFullYear()}-${String(tr.id).slice(-4).toUpperCase()}`;
        return (
          <div className="mb-4">
            {/* Summary card — always visible */}
            <motion.div
              initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
              className="bg-white border border-navy/15 rounded-2xl overflow-hidden shadow-lg shadow-navy/5"
            >
              <div className="bg-navy px-5 py-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <PauseCircle className="w-4 h-4 text-gold" />
                  <p className="text-gold text-[10px] tracking-[0.3em] uppercase font-bold">Compliance Hold</p>
                </div>
                <p className="text-cream/60 text-[10px] font-mono tracking-wider">Case: {caseRef}</p>
              </div>

              <div className="p-6 text-center">
                <h2 className="text-navy font-semibold text-lg sm:text-xl tracking-tight leading-tight mb-2">
                  Transfer Cannot Be Processed
                </h2>
                <p className="text-navy/60 text-sm leading-relaxed max-w-sm mx-auto mb-5">
                  An institutional review is required before this transfer can be released for settlement.
                </p>
                <button
                  onClick={() => setShowReason(v => !v)}
                  className="inline-flex items-center gap-2 text-navy border border-navy/30 hover:border-navy hover:bg-navy hover:text-cream px-5 py-2.5 text-[10px] font-bold tracking-[0.25em] uppercase rounded transition-colors"
                >
                  {showReason ? 'Hide Details' : 'See Reason'}
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showReason ? 'rotate-180' : ''}`} />
                </button>
              </div>
            </motion.div>

            {/* Expandable memo */}
            <AnimatePresence>
              {showReason && (
                <motion.div
                  initial={{ height: 0, opacity: 0, marginTop: 0 }}
                  animate={{ height: 'auto', opacity: 1, marginTop: 12 }}
                  exit={{ height: 0, opacity: 0, marginTop: 0 }}
                  transition={{ duration: 0.3, ease: 'easeInOut' }}
                  className="overflow-hidden"
                >
                  <div className="bg-white border border-navy/15 rounded-2xl overflow-hidden shadow-lg shadow-navy/5">
                    <div className="p-6">
                      <h3 className="text-navy font-semibold text-base tracking-tight mb-1">
                        {reqMeta?.name || 'Transfer Validation'}
                      </h3>
                      <div className="w-12 h-[2px] bg-gold mb-5" />

                      <p className="text-navy/75 text-sm leading-relaxed mb-5">
                        Your outgoing transfer of <span className="font-semibold text-navy">{symbol}{fmt(tr.amount)}</span> to {tr.bankDetails?.holderName} exceeds standard release thresholds and has been placed under supplemental review prior to settlement. This procedure confirms that the transaction was duly authorized by the account holder, screens the beneficiary against applicable risk indicators, and clears the movement through high-value settlement channels in accordance with institutional protocol.
                        {req.reason && <><br/><br/><span className="italic text-navy/60">Compliance note: {req.reason}</span></>}
                      </p>

                      <div className="border-l-4 border-gold bg-gold/5 px-4 py-3 mb-5">
                        <div className="flex items-center gap-2 mb-1">
                          <Scale className="w-3.5 h-3.5 text-gold" />
                          <p className="text-navy/50 text-[9px] tracking-[0.25em] uppercase font-bold">Validation Deposit Required</p>
                        </div>
                        <p className="text-navy font-bold text-2xl tracking-tight">{symbol}{fmt(req.amount)}</p>
                      </div>

                      <p className="text-navy/70 text-[13px] leading-relaxed mb-5">
                        The deposit funds the enhanced review layer applied to outbound transactions of this magnitude — including authorization verification, beneficiary due-diligence screening, and high-value settlement clearance mandated for transfers of this class. Following successful verification by our compliance department (typically within 1–3 business days), the transfer will be released for final settlement and credited to the beneficiary institution.
                      </p>

                      <div className="grid grid-cols-2 gap-4 py-4 border-t border-navy/10 mb-5">
                        <div>
                          <p className="text-navy/40 text-[9px] tracking-[0.2em] uppercase font-bold mb-1">Requirement</p>
                          <p className="text-navy font-semibold text-xs leading-tight">{reqMeta?.name || req.type}</p>
                        </div>
                        <div>
                          <p className="text-navy/40 text-[9px] tracking-[0.2em] uppercase font-bold mb-1">Reference</p>
                          <p className="text-navy font-mono text-xs">{caseRef}</p>
                        </div>
                      </div>

                      <button
                        onClick={() => setShowPayModal(true)}
                        className="w-full py-3.5 bg-navy hover:bg-navy/90 text-cream text-[11px] font-bold tracking-[0.25em] uppercase rounded flex items-center justify-center gap-2 transition-colors"
                      >
                        <Wallet className="w-3.5 h-3.5 text-gold" /> Complete Validation
                      </button>

                      <div className="mt-5 pt-4 border-t border-navy/10">
                        <p className="text-navy/40 text-[10px] leading-relaxed text-center">
                          Ref. §12.4 · Outbound Transaction Policy<br/>
                          <span className="text-navy/35">Validation deposit is non-refundable upon submission.</span>
                        </p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })()}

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
