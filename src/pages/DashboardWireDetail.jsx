import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft, Loader2, PauseCircle, CheckCircle2, XCircle, Clock, Circle,
  ChevronRight, Globe2, AlertTriangle } from 'lucide-react';
import { externalTransfers, transferValidation } from '../lib/api';
import { COMPLIANCE_FEES } from '../lib/feeTypes';
import { PaymentSubmitPanel } from '../components/PaymentSubmitPanel';

const fmt = (n) => Number(n || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const CURRENCY_SYMBOLS = {
  USD: '$', EUR: '€', GBP: '£', INR: '₹', JPY: '¥',
  CAD: 'C$', AUD: 'A$',
};

// ── Status ribbon config ──
function statusRibbon(status, requirement) {
  if (requirement?.status === 'pending') {
    return { label: 'On Hold', sub: 'Awaiting Compliance', color: 'amber', icon: PauseCircle };
  }
  if (requirement?.status === 'awaiting_verification') {
    return { label: 'Under Review', sub: 'Compliance Verifying Payment', color: 'blue', icon: Clock };
  }
  switch (status) {
    case 'pending':
    case 'processing':
      return { label: 'Processing', sub: 'Under Review by Bank', color: 'blue', icon: Clock };
    case 'requires_validation':
      return { label: 'On Hold', sub: 'Awaiting Compliance', color: 'amber', icon: PauseCircle };
    case 'validation_submitted':
      return { label: 'Under Review', sub: 'Compliance Verifying Payment', color: 'blue', icon: Clock };
    case 'completed':
      return { label: 'Completed', sub: 'Funds Released', color: 'green', icon: CheckCircle2 };
    case 'rejected':
    case 'failed':
      return { label: 'Rejected', sub: 'Transfer Cancelled', color: 'red', icon: XCircle };
    default:
      return { label: status || 'Unknown', sub: '', color: 'gray', icon: Clock };
  }
}

const ribbonColors = {
  amber: { bg: 'bg-amber-500', text: 'text-amber-950', sub: 'text-amber-900/70' },
  blue: { bg: 'bg-blue-500', text: 'text-white', sub: 'text-blue-50/80' },
  green: { bg: 'bg-emerald-600', text: 'text-white', sub: 'text-emerald-50/80' },
  red: { bg: 'bg-red-600', text: 'text-white', sub: 'text-red-50/80' },
  gray: { bg: 'bg-navy/20', text: 'text-navy', sub: 'text-navy/60' },
};

// ── Timeline ──
function buildTimeline(tr) {
  const req = tr.requirement;
  const steps = [
    { key: 'submitted', label: 'Transfer Submitted', at: tr.createdAt },
  ];

  if (req && req.status === 'pending') {
    steps.push({ key: 'hold', label: 'Placed On Hold', at: req.addedAt, current: true });
    steps.push({ key: 'review', label: 'Compliance Review', at: null });
    steps.push({ key: 'release', label: 'Released for Settlement', at: null });
    steps.push({ key: 'settled', label: 'Settlement Complete', at: null });
  } else if (req && req.status === 'awaiting_verification') {
    steps.push({ key: 'hold', label: 'Placed On Hold', at: req.addedAt });
    steps.push({ key: 'review', label: 'Compliance Reviewing Payment', at: req.submittedAt, current: true });
    steps.push({ key: 'release', label: 'Released for Settlement', at: null });
    steps.push({ key: 'settled', label: 'Settlement Complete', at: null });
  } else if (tr.status === 'completed') {
    if (req) steps.push({ key: 'hold', label: 'Placed On Hold', at: req.addedAt });
    if (req) steps.push({ key: 'review', label: 'Compliance Cleared', at: req.verifiedAt });
    steps.push({ key: 'release', label: 'Released for Settlement', at: tr.decidedAt });
    steps.push({ key: 'settled', label: 'Settlement Complete', at: tr.decidedAt, current: true });
  } else if (tr.status === 'rejected') {
    steps.push({ key: 'rejected', label: 'Transfer Rejected', at: tr.decidedAt, current: true, error: true });
  } else {
    steps.push({ key: 'processing', label: 'Under Review', at: null, current: true });
    steps.push({ key: 'release', label: 'Released for Settlement', at: null });
    steps.push({ key: 'settled', label: 'Settlement Complete', at: null });
  }

  return steps;
}

const formatDate = (d) => d ? new Date(d).toLocaleString(undefined, {
  month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true,
}) : '—';

export default function DashboardWireDetail() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showPayModal, setShowPayModal] = useState(false);

  const MOCK_WIRES = {
    'tx-6': {
      id: 'tx-6',
      amount: 830000,
      currency: 'INR',
      status: 'processing',
      createdAt: '2026-09-22T09:00:00.000Z',
      bankDetails: {
        bankName: 'HDFC Bank',
        holderName: 'Marisamy',
        accountNumber: '9115',
        routingNumber: 'HDFCO000123'
      },
      note: 'Personal withdrawal'
    }
  };

  const MOCK_WIRES = {
    'tx-6': {
      id: 'tx-6',
      amount: 830000,
      currency: 'INR',
      status: 'processing',
      createdAt: '2026-09-22T09:00:00.000Z',
      bankDetails: {
        bankName: 'HDFC Bank',
        holderName: 'Marisamy',
        accountNumber: '9115',
        routingNumber: 'HDFCO000123'
      },
      note: 'Personal withdrawal'
    }
  };

  const load = () => {
    setLoading(true);
    setError('');
    externalTransfers.detail(id)
      .then(res => {
        if (res?.transfer) {
          setData(res);
        } else if (MOCK_WIRES[id]) {
          setData({ transfer: MOCK_WIRES[id] });
        } else {
          setError('Transfer not found');
        }
      })
      .catch(err => {
        // Only use mock if exact ID matches
        if (MOCK_WIRES[id]) {
          setData({ transfer: MOCK_WIRES[id] });
        } else {
          setError(err?.message || 'Failed to load transfer details');
        }
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [id]);

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="w-6 h-6 text-gold animate-spin" /></div>;
  if (error || !data) {
    return (
      <div className="max-w-xl mx-auto px-1 pb-12">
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
  const ribbon = statusRibbon(tr.status, req);
  const RibbonIcon = ribbon.icon;
  const c = ribbonColors[ribbon.color];
  const timeline = buildTimeline(tr);
  const caseRef = `TX-${new Date(tr.createdAt).getFullYear()}-${String(tr.id).slice(-4).toUpperCase()}`;

  return (
    <div className="max-w-xl mx-auto px-1 pb-12">
      <Link to="/dashboard/transfer-history" className="inline-flex items-center gap-1 text-navy/60 hover:text-navy text-xs mb-4">
        <ChevronLeft className="w-4 h-4" /> Back to History
      </Link>

      {/* ═════════ RECEIPT CARD ═════════ */}
      <motion.div
        initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl overflow-hidden shadow-xl shadow-navy/10 border border-navy/10"
      >
        {/* Status ribbon */}
        <div className={`${c.bg} px-5 py-3 flex items-center gap-2.5 relative overflow-hidden`}>
          {/* Shimmer sweep — only for active statuses */}
          {(ribbon.color === 'amber' || ribbon.color === 'blue') && (
            <motion.div
              className="absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/25 to-transparent pointer-events-none"
              initial={{ x: '-100%' }}
              animate={{ x: '400%' }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut', repeatDelay: 1.5 }}
            />
          )}
          {/* Live pulse dot */}
          {(ribbon.color === 'amber' || ribbon.color === 'blue') && (
            <span className="relative flex h-2 w-2 flex-shrink-0">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${c.text.replace('text-', 'bg-')}`}></span>
              <span className={`relative inline-flex rounded-full h-2 w-2 ${c.text.replace('text-', 'bg-')}`}></span>
            </span>
          )}
          <RibbonIcon className={`w-4 h-4 ${c.text} relative z-10`} />
          <p className={`${c.text} text-[11px] tracking-[0.3em] uppercase font-bold relative z-10`}>{ribbon.label}</p>
          <span className={`${c.sub} text-[10px] relative z-10`}>·</span>
          <p className={`${c.sub} text-[10px] tracking-wider uppercase relative z-10`}>{ribbon.sub}</p>
        </div>

        {/* Alert banner — shows for active holds/reviews */}
        {req && req.status === 'pending' && (
          <div className="bg-amber-50 border-b border-amber-200 px-6 py-5">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-700 flex-shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <p className="text-amber-950 font-bold text-sm leading-tight mb-1">This transfer is not being processed</p>
                <p className="text-amber-900/75 text-xs leading-relaxed mb-3">
                  Additional compliance verification is required before the funds can be released to the beneficiary institution.
                </p>
                <Link
                  to={`/dashboard/wires/${tr.id}/compliance`}
                  className="inline-flex items-center gap-1.5 bg-amber-700 hover:bg-amber-800 text-white text-[10px] font-bold tracking-[0.2em] uppercase px-4 py-2 rounded transition-colors"
                >
                  View Compliance Notice
                  <ChevronRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          </div>
        )}

        {req && req.status === 'awaiting_verification' && (
          <div className="bg-blue-50 border-b border-blue-200 px-6 py-5">
            <div className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-blue-700 flex-shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <p className="text-blue-950 font-bold text-sm leading-tight mb-1">Validation payment under review</p>
                <p className="text-blue-900/75 text-xs leading-relaxed">
                  Your validation payment has been received and is being verified by our compliance team. This typically takes 1–3 business days. You will be notified once verification is complete.
                </p>
              </div>
            </div>
          </div>
        )}

        {tr.status === 'rejected' && (
          <div className="bg-red-50 border-b border-red-200 px-6 py-5">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-red-700 flex-shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <p className="text-red-950 font-bold text-sm leading-tight mb-1">Transfer rejected</p>
                <p className="text-red-900/75 text-xs leading-relaxed">
                  {tr.decisionNote || 'This transfer was not approved for processing. The funds have been returned to your account.'}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Perforation */}
        <div className="relative h-3 bg-navy/[0.02]">
          <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 border-t border-dashed border-navy/20"></div>
          <div className="absolute -left-1.5 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-cream"></div>
          <div className="absolute -right-1.5 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-cream"></div>
        </div>

        {/* Header */}
        <div className="px-6 pt-6 pb-4 text-center">
          <p className="text-navy/40 text-[10px] tracking-[0.3em] uppercase font-bold mb-4">Bank Wire Transfer</p>
          <p className="text-navy font-bold text-4xl sm:text-5xl tracking-tight leading-none">
            {symbol}{fmt(tr.amount)}
          </p>
          <p className="text-navy/50 text-[10px] tracking-[0.25em] uppercase font-semibold mt-2">{tr.currency}</p>
        </div>

        {/* Meta */}
        <div className="px-6 pb-5 grid grid-cols-2 gap-3 text-center">
          <div>
            <p className="text-navy/40 text-[9px] tracking-[0.2em] uppercase font-bold mb-0.5">Reference</p>
            <p className="text-navy font-mono text-xs">{caseRef}</p>
          </div>
          <div>
            <p className="text-navy/40 text-[9px] tracking-[0.2em] uppercase font-bold mb-0.5">Initiated</p>
            <p className="text-navy text-xs">{formatDate(tr.createdAt)}</p>
          </div>
        </div>

        <div className="mx-6 border-t border-dashed border-navy/15"></div>

        {/* From / To */}
        <div className="px-6 py-5 space-y-4">
          <div>
            <p className="text-navy/40 text-[9px] tracking-[0.25em] uppercase font-bold mb-1">From</p>
            <p className="text-navy font-semibold text-sm">Your Account</p>
          </div>
          <div>
            <p className="text-navy/40 text-[9px] tracking-[0.25em] uppercase font-bold mb-1">To</p>
            <p className="text-navy font-semibold text-sm leading-tight">{tr.bankDetails?.holderName || '—'}</p>
            <p className="text-navy/60 text-xs mt-0.5">{tr.bankDetails?.bankName}{tr.bankDetails?.country ? ` · ${tr.bankDetails.country}` : ''}</p>
            {tr.bankDetails?.accountNumber && (
              <p className="text-navy/50 text-[11px] font-mono mt-1">
                Acct •••{String(tr.bankDetails.accountNumber).slice(-4)}
                {tr.bankDetails?.bankCode && ` · ${tr.bankDetails.bankCodeType || 'Rtn'} ${String(tr.bankDetails.bankCode).slice(0, 6)}…`}
              </p>
            )}
            {tr.reason && (
              <p className="text-navy/50 text-[11px] italic mt-1">"{tr.reason}"</p>
            )}
          </div>
        </div>

        <div className="mx-6 border-t border-dashed border-navy/15"></div>

        {/* Timeline */}
        <div className="px-6 py-5">
          <p className="text-navy/40 text-[9px] tracking-[0.25em] uppercase font-bold mb-4">Status Timeline</p>
          <div className="space-y-3">
            {timeline.map((step, idx) => {
              const isDone = step.at && !step.current;
              const isCurrent = step.current;
              const isError = step.error;
              return (
                <div key={step.key} className="flex items-start gap-3">
                  <div className="flex flex-col items-center pt-0.5">
                    {isError ? (
                      <XCircle className="w-4 h-4 text-red-600" />
                    ) : isCurrent ? (
                      <div className={`w-4 h-4 rounded-full ${c.bg} flex items-center justify-center`}>
                        <div className="w-1.5 h-1.5 rounded-full bg-white" />
                      </div>
                    ) : isDone ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <Circle className="w-4 h-4 text-navy/20" />
                    )}
                    {idx < timeline.length - 1 && (
                      <div className={`w-px h-6 mt-1 ${isDone || isCurrent ? 'bg-navy/20' : 'bg-navy/10'}`} />
                    )}
                  </div>
                  <div className="flex-1 pb-1">
                    <p className={`text-xs ${isCurrent ? 'text-navy font-semibold' : isDone ? 'text-navy/80' : 'text-navy/40'}`}>
                      {step.label}
                    </p>
                    {step.at && (
                      <p className="text-navy/40 text-[10px] mt-0.5">{formatDate(step.at)}</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Action */}
        

        

        

        {/* Footer */}
        <div className="px-6 py-4 bg-navy/[0.02] border-t border-navy/5">
          <p className="text-navy/40 text-[10px] text-center leading-relaxed">
            This document is generated electronically and does not require a signature.<br/>
            <span className="text-navy/30">CrownBridgePro · Institutional Banking</span>
          </p>
        </div>
      </motion.div>

      {/* Payment modal (only used if user clicks Complete Validation somewhere) */}
      <AnimatePresence>
        {showPayModal && req && (
          <PaymentSubmitPanel
            fee={{ type: req.type, amount: req.amount, currency: req.currency }}
            onClose={() => setShowPayModal(false)}
            onSubmit={async (payload) => { await transferValidation.pay({ transferId: tr.id, ...payload }); }}
            onSubmitted={() => { setShowPayModal(false); load(); }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
