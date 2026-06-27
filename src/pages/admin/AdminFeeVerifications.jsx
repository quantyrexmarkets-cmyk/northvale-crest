import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShieldCheck, Loader2, AlertCircle, CheckCircle2, X, ExternalLink,
  Bitcoin, Building2, Clock, User
} from 'lucide-react';
import { admin } from '../../lib/api';

export default function AdminFeeVerifications() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(null);
  const [decisionLoading, setDecisionLoading] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [confirmReject, setConfirmReject] = useState(false);

  useEffect(() => { load(); }, []);

  const load = async () => {
    setLoading(true);
    try {
      const { items: list } = await admin.feeVerifications();
      setItems(list || []);
    } catch (e) {
      setError(e?.message || 'Could not load queue');
    } finally {
      setLoading(false);
    }
  };

  const decide = async (decision) => {
    if (!selected) return;
    if (decision === 'reject' && !confirmReject) {
      setConfirmReject(true);
      return;
    }
    setDecisionLoading(true);
    try {
      await admin.feePaymentDecide({
        userId: selected.userId,
        feeType: selected.feeType,
        decision,
        reason: decision === 'reject' ? rejectReason : undefined,
      });
      setSelected(null);
      setConfirmReject(false);
      setRejectReason('');
      await load();
    } catch (e) {
      setError(e?.message || 'Decision failed');
    } finally {
      setDecisionLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-cream text-xl font-bold tracking-tight">Fee Verifications</h1>
        <p className="text-cream/50 text-xs mt-1">Review and approve compliance fee payments submitted by users</p>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-2.5 rounded text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4" /> {error}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="w-6 h-6 text-gold animate-spin" />
        </div>
      ) : items.length === 0 ? (
        <div className="bg-[#070d1c] border border-cream/10 rounded-lg p-12 text-center">
          <CheckCircle2 className="w-10 h-10 text-cream/20 mx-auto mb-3" />
          <p className="text-cream font-bold text-sm">All caught up</p>
          <p className="text-cream/50 text-xs mt-1">No pending fee verifications</p>
        </div>
      ) : (
        <div className="bg-[#070d1c] border border-cream/10 rounded-lg overflow-hidden">
          <div className="px-5 py-3 border-b border-cream/10 flex items-center justify-between">
            <p className="text-cream/60 text-[10px] tracking-[0.2em] uppercase font-bold">
              {items.length} Pending Review
            </p>
          </div>
          <div className="divide-y divide-cream/5">
            {items.map((item, i) => (
              <button
                key={`${item.userId}-${item.feeType}-${i}`}
                onClick={() => setSelected(item)}
                className="w-full px-5 py-4 flex items-center gap-3 hover:bg-cream/[0.02] transition text-left"
              >
                <div className="w-9 h-9 rounded-lg bg-amber-500/15 border border-amber-500/30 flex items-center justify-center flex-shrink-0">
                  {item.proof?.method === 'crypto' ? (
                    <Bitcoin className="w-4 h-4 text-amber-400" />
                  ) : (
                    <Building2 className="w-4 h-4 text-amber-400" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-cream font-bold text-sm truncate">{item.userName || item.userEmail}</p>
                    <span className="text-[9px] font-bold tracking-wider uppercase bg-amber-500/15 text-amber-400 border border-amber-500/30 px-1.5 py-0.5 rounded">
                      {item.proof?.method === 'crypto' ? 'Crypto' : 'Wire'}
                    </span>
                  </div>
                  <p className="text-cream/50 text-[11px] mt-0.5 truncate">
                    {item.feeType.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())} · ${Number(item.amount).toLocaleString()}
                  </p>
                </div>
                <Clock className="w-3.5 h-3.5 text-cream/30 flex-shrink-0" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Detail modal */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => !decisionLoading && setSelected(null)}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          >
            <motion.div
              initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-[#070d1c] border border-cream/10 rounded-t-2xl sm:rounded-xl max-w-md w-full overflow-hidden max-h-[92vh] flex flex-col"
            >
              <div className="px-5 py-4 border-b border-cream/10 flex items-center justify-between flex-shrink-0">
                <div className="flex items-center gap-3 min-w-0">
                  <ShieldCheck className="w-4 h-4 text-gold flex-shrink-0" />
                  <div className="min-w-0">
                    <p className="text-cream font-bold text-sm truncate">Verify Fee Payment</p>
                    <p className="text-cream/50 text-[10px] tracking-wider uppercase">
                      {selected.proof?.method === 'crypto' ? 'Cryptocurrency' : 'Bank Wire'}
                    </p>
                  </div>
                </div>
                <button onClick={() => setSelected(null)} disabled={decisionLoading} className="p-1.5 text-cream/60 hover:text-cream hover:bg-cream/10 rounded">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="px-5 py-5 overflow-y-auto flex-1 space-y-4">
                <DetailRow icon={User} label="User" value={selected.userName || '—'} sub={selected.userEmail} />
                <DetailRow label="Fee Type" value={selected.feeType.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())} />
                <DetailRow label="Amount" value={`${selected.currency || 'USD'} ${Number(selected.amount).toLocaleString()}`} accent />
                <DetailRow label="Submitted" value={selected.submittedAt ? new Date(selected.submittedAt).toLocaleString() : '—'} />

                <div className="h-px bg-cream/10 my-2" />

                <p className="text-cream/50 text-[10px] tracking-[0.2em] uppercase font-bold">Payment Proof</p>

                {selected.proof?.method === 'crypto' && (
                  <>
                    <DetailRow label="Network" value={selected.proof.networkId} mono />
                    <DetailRow label="Transaction Hash" value={selected.proof.txHash} mono breakAll />
                  </>
                )}
                {selected.proof?.method === 'wire' && (
                  <>
                    <DetailRow label="Wire Reference" value={selected.proof.wireRef} mono />
                    {selected.proof.notes && <DetailRow label="Notes" value={selected.proof.notes} />}
                  </>
                )}

                {selected.proof?.proofImageUrl && (
                  <div>
                    <p className="text-cream/50 text-[10px] tracking-[0.2em] uppercase font-bold mb-2">Payment Screenshot</p>
                    <a
                      href={selected.proof.proofImageUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block bg-[#040814] border border-cream/15 rounded-lg overflow-hidden hover:border-gold/50 transition"
                    >
                      <img
                        src={selected.proof.proofImageUrl}
                        alt="Payment proof"
                        className="w-full max-h-80 object-contain"
                      />
                      <div className="px-3 py-2 border-t border-cream/10 flex items-center justify-between">
                        <p className="text-cream/60 text-[10px]">Tap to open full size</p>
                        <ExternalLink className="w-3 h-3 text-cream/40" />
                      </div>
                    </a>
                  </div>
                )}

                {confirmReject && (
                  <div className="space-y-2 pt-2">
                    <label className="block text-[10px] tracking-[0.2em] uppercase font-bold text-cream/60">Rejection Reason</label>
                    <textarea
                      value={rejectReason}
                      onChange={(e) => setRejectReason(e.target.value)}
                      rows={3}
                      placeholder="Why is this payment being rejected?"
                      className="w-full px-3 py-2 bg-[#040814] border border-cream/15 rounded text-cream text-xs focus:outline-none focus:border-red-400/50"
                    />
                  </div>
                )}
              </div>

              <div className="px-5 py-4 border-t border-cream/10 flex items-center gap-3 flex-shrink-0">
                <button
                  onClick={() => decide('reject')}
                  disabled={decisionLoading || (confirmReject && !rejectReason.trim())}
                  className="px-4 py-2.5 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 text-xs font-bold tracking-[0.2em] uppercase rounded disabled:opacity-40"
                >
                  {confirmReject ? 'Confirm Reject' : 'Reject'}
                </button>
                <button
                  onClick={() => decide('approve')}
                  disabled={decisionLoading || confirmReject}
                  className="flex-1 py-2.5 bg-gold hover:bg-gold/90 disabled:opacity-50 text-navy text-xs font-bold tracking-[0.2em] uppercase rounded flex items-center justify-center gap-2"
                >
                  {decisionLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Approve Payment'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function DetailRow({ icon: Icon, label, value, sub, accent, mono, breakAll }) {
  return (
    <div className="flex items-start gap-3">
      {Icon && <div className="w-7 h-7 rounded bg-cream/5 flex items-center justify-center flex-shrink-0 mt-0.5"><Icon className="w-3.5 h-3.5 text-cream/60" /></div>}
      <div className="flex-1 min-w-0">
        <p className="text-cream/50 text-[10px] tracking-[0.2em] uppercase font-bold">{label}</p>
        <p className={`text-cream text-xs mt-0.5 ${mono ? 'font-mono' : 'font-semibold'} ${accent ? 'text-gold font-bold text-sm' : ''} ${breakAll ? 'break-all' : ''}`}>
          {value || '—'}
        </p>
        {sub && <p className="text-cream/40 text-[10px] mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}
