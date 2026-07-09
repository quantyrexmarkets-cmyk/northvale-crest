import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft, Loader2, PauseCircle, Scale, Wallet,
} from 'lucide-react';
import { externalTransfers, transferValidation } from '../lib/api';
import { COMPLIANCE_FEES } from '../lib/feeTypes';
import { PaymentSubmitPanel } from '../components/PaymentSubmitPanel';

const fmt = (n) => Number(n || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const CURRENCY_SYMBOLS = {
  USD: '$', EUR: '€', GBP: '£', INR: '₹', JPY: '¥',
  CAD: 'C$', AUD: 'A$',
};

export default function DashboardWireCompliance() {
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

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="w-6 h-6 text-gold animate-spin" /></div>;
  if (error || !data) {
    return (
      <div className="max-w-2xl mx-auto px-1 pb-12">
        <Link to={`/dashboard/wires/${id}`} className="inline-flex items-center gap-1 text-navy/60 hover:text-navy text-xs mb-4">
          <ChevronLeft className="w-4 h-4" /> Back to Transfer
        </Link>
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl text-sm">{error || 'Not found'}</div>
      </div>
    );
  }

  const tr = data.transfer;
  const symbol = CURRENCY_SYMBOLS[tr.currency] || tr.currency + ' ';
  const req = tr.requirement;
  const reqMeta = req ? COMPLIANCE_FEES[req.type] : null;

  if (!req || req.status !== 'pending') {
    return (
      <div className="max-w-2xl mx-auto px-1 pb-12">
        <Link to={`/dashboard/wires/${id}`} className="inline-flex items-center gap-1 text-navy/60 hover:text-navy text-xs mb-4">
          <ChevronLeft className="w-4 h-4" /> Back to Transfer
        </Link>
        <div className="bg-navy/5 border border-navy/10 text-navy/70 p-6 rounded-xl text-sm text-center">
          No active compliance notice on this transfer.
        </div>
      </div>
    );
  }

  const caseRef = `TX-${new Date(tr.createdAt).getFullYear()}-${String(tr.id).slice(-4).toUpperCase()}`;

  return (
    <div className="max-w-2xl mx-auto px-1 pb-12">
      <Link to={`/dashboard/wires/${id}`} className="inline-flex items-center gap-1 text-navy/60 hover:text-navy text-xs mb-4">
        <ChevronLeft className="w-4 h-4" /> Back to Transfer
      </Link>

      <motion.div
        initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
        className="bg-white border border-navy/15 rounded-2xl overflow-hidden shadow-lg shadow-navy/5"
      >
        <div className="bg-navy px-5 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Scale className="w-4 h-4 text-gold" />
            <p className="text-gold text-[10px] tracking-[0.3em] uppercase font-bold">Compliance Notice</p>
          </div>
          <p className="text-cream/60 text-[10px] font-mono tracking-wider">Case: {caseRef}</p>
        </div>

        <div className="p-6 sm:p-8">
          <h1 className="text-navy font-semibold text-xl sm:text-2xl tracking-tight leading-tight mb-2">
            {reqMeta?.name || 'Transfer Validation'}
          </h1>
          <div className="w-12 h-[2px] bg-gold mb-6" />

          <p className="text-navy/75 text-sm leading-relaxed mb-6">
            Your outgoing transfer of <span className="font-semibold text-navy">{symbol}{fmt(tr.amount)}</span> to {tr.bankDetails?.holderName} exceeds standard release thresholds and has been placed under supplemental review prior to settlement. This procedure confirms that the transaction was duly authorized by the account holder, screens the beneficiary against applicable risk indicators, and clears the movement through high-value settlement channels in accordance with institutional protocol.
            {req.reason && <><br/><br/><span className="italic text-navy/60">Compliance note: {req.reason}</span></>}
          </p>

          <div className="border-l-4 border-gold bg-gold/5 px-4 py-3 mb-6">
            <div className="flex items-center gap-2 mb-1">
              <Scale className="w-3.5 h-3.5 text-gold" />
              <p className="text-navy/50 text-[9px] tracking-[0.25em] uppercase font-bold">Validation Deposit Required</p>
            </div>
            <p className="text-navy font-bold text-2xl tracking-tight">{symbol}{fmt(req.amount)}</p>
          </div>

          <p className="text-navy/70 text-[13px] leading-relaxed mb-6">
            The deposit funds the enhanced review layer applied to outbound transactions of this magnitude — including authorization verification, beneficiary due-diligence screening, and high-value settlement clearance mandated for transfers of this class. Following successful verification by our compliance department (typically within 1–3 business days), the transfer will be released for final settlement and credited to the beneficiary institution.
          </p>

          <div className="grid grid-cols-2 gap-4 py-4 border-t border-navy/10 mb-6">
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

          <div className="mt-6 pt-5 border-t border-navy/10">
            <p className="text-navy/40 text-[10px] leading-relaxed text-center">
              Ref. §12.4 · Outbound Transaction Policy<br/>
              <span className="text-navy/35">Validation deposit is non-refundable upon submission.</span>
            </p>
          </div>
        </div>
      </motion.div>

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
