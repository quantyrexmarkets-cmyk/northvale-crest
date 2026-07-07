import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2, Globe2, CheckCircle2, XCircle, X, ChevronDown, ChevronUp, ShieldAlert, ShieldCheck } from 'lucide-react';
import { admin } from '../../lib/api';
import { COMPLIANCE_FEES } from '../../lib/feeTypes';

const fmt = (n) => Number(n || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function AdminWires() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('pending');
  const [expanded, setExpanded] = useState(null);
  const [decisionModal, setDecisionModal] = useState(null);
  const [decisionType, setDecisionType] = useState('completed');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [reqModal, setReqModal] = useState(null); // transfer for adding requirement
  const [reqType, setReqType] = useState('high_value_validation');
  const [reqAmount, setReqAmount] = useState('');
  const [reqReason, setReqReason] = useState('');
  const [verifyModal, setVerifyModal] = useState(null); // transfer for verifying requirement payment
  const [verifyDecision, setVerifyDecision] = useState('approve');
  const [verifyNote, setVerifyNote] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const { items } = await admin.wires(status);
      setItems(items || []);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [status]);

  const decide = async () => {
    setBusy(true);
    try {
      await admin.wireDecide({ transferId: decisionModal.id, decision: decisionType, note });
      setDecisionModal(null); setNote('');
      load();
    } catch (e) { alert(e.message); } finally { setBusy(false); }
  };

  const addRequirement = async () => {
    setBusy(true);
    try {
      await admin.wireAddRequirement({
        transferId: reqModal.id,
        type: reqType,
        amount: Number(reqAmount),
        reason: reqReason,
      });
      setReqModal(null); setReqAmount(''); setReqReason('');
      load();
    } catch (e) { alert(e.message); } finally { setBusy(false); }
  };

  const verifyRequirement = async () => {
    setBusy(true);
    try {
      await admin.wireVerifyRequirement({
        transferId: verifyModal.id,
        decision: verifyDecision,
        note: verifyNote,
      });
      setVerifyModal(null); setVerifyNote('');
      load();
    } catch (e) { alert(e.message); } finally { setBusy(false); }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-cream text-2xl lg:text-3xl font-bold tracking-tight">Wire Transfers</h1>
        <p className="text-cream/50 text-sm mt-1">{items.length} {status}</p>
      </div>

      {/* Filter */}
      <div className="flex gap-2">
        {['pending', 'completed', 'rejected'].map(s => (
          <button key={s} onClick={() => setStatus(s)}
            className={`px-4 py-2 text-[10px] font-bold tracking-[0.2em] uppercase rounded transition-colors ${
              status === s ? 'bg-gold text-navy' : 'bg-cream/5 text-cream/50 hover:text-cream'
            }`}>
            {s}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Loader2 className="w-6 h-6 text-gold animate-spin" /></div>
      ) : items.length === 0 ? (
        <div className="text-center py-20">
          <Globe2 className="w-10 h-10 text-cream/20 mx-auto mb-3" />
          <p className="text-cream/40 text-sm">No {status} wires</p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map(t => {
            const isExpanded = expanded === t.id;
            return (
              <div key={t.id} className="bg-[#070d1c] border border-cream/10 rounded-lg overflow-hidden">
                <button onClick={() => setExpanded(isExpanded ? null : t.id)}
                  className="w-full p-4 flex items-center gap-4 text-left hover:bg-cream/[0.02] transition-colors">
                  <div className="w-10 h-10 rounded-lg bg-purple-500/15 border border-purple-500/30 flex items-center justify-center flex-shrink-0">
                    <Globe2 className="w-5 h-5 text-purple-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-cream font-bold text-sm">{t.userName}</p>
                    <p className="text-cream/50 text-xs truncate mt-0.5">→ {t.bankDetails?.holderName} · {t.bankDetails?.bankName}</p>
                    <p className="text-cream/40 text-[10px] mt-1">{new Date(t.createdAt).toLocaleString()}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-gold font-bold text-base">{t.currency} {fmt(t.amount)}</p>
                  </div>
                  {isExpanded ? <ChevronUp className="w-4 h-4 text-cream/30" /> : <ChevronDown className="w-4 h-4 text-cream/30" />}
                </button>

                <AnimatePresence>
                  {isExpanded && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden border-t border-cream/10">
                      <div className="p-5 bg-cream/[0.02] space-y-3 text-xs">
                        <Row label="User Email" value={t.userEmail} />
                        <Row label="Holder Name" value={t.bankDetails?.holderName} />
                        <Row label="Bank Name" value={t.bankDetails?.bankName} />
                        <Row label="Account Number" value={t.bankDetails?.accountNumber} mono />
                        {t.bankDetails?.bankCode && <Row label={t.bankDetails?.bankCodeType || 'Bank Code'} value={t.bankDetails.bankCode} mono />}
                        {t.bankDetails?.swift && <Row label="SWIFT" value={t.bankDetails.swift} mono />}
                        {t.bankDetails?.country && <Row label="Country" value={t.bankDetails.country} />}
                        {t.bankDetails?.branchName && <Row label="Branch" value={t.bankDetails.branchName} />}
                        {t.reason && <Row label="Reason" value={t.reason} />}

                        {t.requirement && (
                          <div className="pt-3 border-t border-cream/10 space-y-2">
                            <div className="flex items-center gap-2">
                              <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
                              <p className="text-amber-400 text-[10px] font-bold tracking-[0.2em] uppercase">
                                {t.requirement.status === 'pending' && 'Awaiting User Payment'}
                                {t.requirement.status === 'awaiting_verification' && 'Payment Submitted — Verify'}
                                {t.requirement.status === 'cleared' && 'Requirement Cleared'}
                              </p>
                            </div>
                            <div className="grid grid-cols-2 gap-2 text-[10px]">
                              <div>
                                <span className="text-cream/40 uppercase tracking-wider font-bold">Type</span>
                                <p className="text-cream mt-0.5">{COMPLIANCE_FEES[t.requirement.type]?.name || t.requirement.type}</p>
                              </div>
                              <div>
                                <span className="text-cream/40 uppercase tracking-wider font-bold">Amount</span>
                                <p className="text-gold font-bold mt-0.5">{t.requirement.currency} {fmt(t.requirement.amount)}</p>
                              </div>
                            </div>
                            {t.requirement.reason && (
                              <p className="text-cream/60 text-[10px] italic">Reason: {t.requirement.reason}</p>
                            )}
                            {t.requirement.status === 'awaiting_verification' && t.requirement.proof && (
                              <div className="bg-cream/[0.03] border border-cream/10 rounded p-2 text-[10px] space-y-1">
                                <p className="text-cream/60"><span className="text-cream/40 uppercase font-bold">Method:</span> {t.requirement.proof.method}</p>
                                {t.requirement.proof.txHash && <p className="text-cream/60 truncate"><span className="text-cream/40 uppercase font-bold">Tx:</span> <span className="font-mono">{t.requirement.proof.txHash}</span></p>}
                                {t.requirement.proof.wireRef && <p className="text-cream/60"><span className="text-cream/40 uppercase font-bold">Ref:</span> {t.requirement.proof.wireRef}</p>}
                                {t.requirement.proof.proofImageUrl && (
                                  <a href={t.requirement.proof.proofImageUrl} target="_blank" rel="noreferrer" className="text-gold hover:underline block">View proof screenshot →</a>
                                )}
                              </div>
                            )}
                          </div>
                        )}

                        {status === 'pending' && !t.requirement && (
                          <div className="flex gap-2 pt-3 border-t border-cream/10">
                            <button onClick={() => { setDecisionModal(t); setDecisionType('completed'); }}
                              className="flex-1 py-2.5 bg-green-500/20 hover:bg-green-500/30 text-green-400 border border-green-500/30 text-[10px] font-bold tracking-[0.2em] uppercase rounded flex items-center justify-center gap-1.5">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                            </button>
                            <button onClick={() => { setDecisionModal(t); setDecisionType('rejected'); }}
                              className="flex-1 py-2.5 bg-red-500/20 hover:bg-red-500/30 text-red-400 border border-red-500/30 text-[10px] font-bold tracking-[0.2em] uppercase rounded flex items-center justify-center gap-1.5">
                              <XCircle className="w-3.5 h-3.5" /> Reject
                            </button>
                            <button onClick={() => { setReqModal(t); setReqAmount(''); setReqType('high_value_validation'); setReqReason(''); }}
                              className="flex-1 py-2.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-400 border border-amber-500/30 text-[10px] font-bold tracking-[0.2em] uppercase rounded flex items-center justify-center gap-1.5">
                              <ShieldAlert className="w-3.5 h-3.5" /> Add Validation
                            </button>
                          </div>
                        )}

                        {t.requirement?.status === 'pending' && (
                          <div className="pt-3 border-t border-cream/10">
                            <p className="text-cream/50 text-[10px] italic text-center">Waiting for user to submit validation payment…</p>
                          </div>
                        )}

                        {t.requirement?.status === 'awaiting_verification' && (
                          <div className="flex gap-2 pt-3 border-t border-cream/10">
                            <button onClick={() => { setVerifyModal(t); setVerifyDecision('approve'); }}
                              className="flex-1 py-2.5 bg-green-500/20 hover:bg-green-500/30 text-green-400 border border-green-500/30 text-[10px] font-bold tracking-[0.2em] uppercase rounded flex items-center justify-center gap-1.5">
                              <ShieldCheck className="w-3.5 h-3.5" /> Verify Payment
                            </button>
                            <button onClick={() => { setVerifyModal(t); setVerifyDecision('reject'); }}
                              className="flex-1 py-2.5 bg-red-500/20 hover:bg-red-500/30 text-red-400 border border-red-500/30 text-[10px] font-bold tracking-[0.2em] uppercase rounded flex items-center justify-center gap-1.5">
                              <XCircle className="w-3.5 h-3.5" /> Reject Payment
                            </button>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      )}

      {/* Decision modal */}
      <AnimatePresence>
        {decisionModal && (
          <DecisionModal type={decisionType} note={note} setNote={setNote}
            onCancel={() => !busy && setDecisionModal(null)}
            onConfirm={decide} busy={busy}
            title={`${decisionType === 'completed' ? 'Approve' : 'Reject'} Wire`}
            summary={`${decisionModal.currency} ${fmt(decisionModal.amount)} to ${decisionModal.bankDetails?.holderName}`}
          />
        )}
      </AnimatePresence>

      {/* Add Requirement modal */}
      <AnimatePresence>
        {reqModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => !busy && setReqModal(null)}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-4">
            <motion.div initial={{ y: 40 }} animate={{ y: 0 }} onClick={(e) => e.stopPropagation()}
              className="bg-[#0a1226] border border-cream/10 rounded-xl max-w-md w-full overflow-hidden">
              <div className="px-5 py-4 border-b border-cream/10 flex items-center justify-between bg-amber-500/10">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-amber-400" />
                  <h3 className="text-cream font-bold text-sm">Add Validation Requirement</h3>
                </div>
                <button onClick={() => setReqModal(null)} className="p-1.5 text-cream/40 hover:text-cream"><X className="w-4 h-4" /></button>
              </div>
              <div className="p-5 space-y-4">
                <div>
                  <p className="text-cream/70 text-sm">{reqModal.currency} {fmt(reqModal.amount)} to {reqModal.bankDetails?.holderName}</p>
                  <p className="text-cream/40 text-[10px] mt-0.5">Attach a validation the user must complete before this transfer is released.</p>
                </div>
                <div>
                  <label className="text-cream/40 text-[10px] uppercase font-bold tracking-wider block mb-1.5">Requirement Type</label>
                  <select value={reqType} onChange={(e) => setReqType(e.target.value)}
                    className="w-full bg-cream/5 border border-cream/10 focus:border-gold/40 rounded p-3 text-cream text-sm focus:outline-none">
                    {Object.values(COMPLIANCE_FEES).map(f => (
                      <option key={f.key} value={f.key} className="bg-[#0a1226]">{f.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-cream/40 text-[10px] uppercase font-bold tracking-wider block mb-1.5">Amount ({reqModal.currency})</label>
                  <input type="number" value={reqAmount} onChange={(e) => setReqAmount(e.target.value)}
                    placeholder={COMPLIANCE_FEES[reqType]?.defaultAmount?.toString() || '0'}
                    className="w-full bg-cream/5 border border-cream/10 focus:border-gold/40 rounded p-3 text-cream text-sm focus:outline-none" />
                </div>
                <div>
                  <label className="text-cream/40 text-[10px] uppercase font-bold tracking-wider block mb-1.5">Reason (optional, shown to user)</label>
                  <textarea value={reqReason} onChange={(e) => setReqReason(e.target.value)} rows={2}
                    placeholder="e.g. Transfer exceeds standard thresholds"
                    className="w-full bg-cream/5 border border-cream/10 focus:border-gold/40 rounded p-3 text-cream text-sm focus:outline-none resize-none" />
                </div>
                <div className="flex gap-2">
                  <button onClick={() => setReqModal(null)} disabled={busy} className="flex-1 py-3 text-cream/60 text-xs font-bold tracking-[0.2em] uppercase">Cancel</button>
                  <button onClick={addRequirement} disabled={busy || !reqAmount}
                    className="flex-1 py-3 bg-amber-500 hover:bg-amber-600 text-navy text-xs font-bold tracking-[0.2em] uppercase rounded disabled:opacity-50">
                    {busy ? 'Adding…' : 'Attach Requirement'}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Verify Requirement modal */}
      <AnimatePresence>
        {verifyModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => !busy && setVerifyModal(null)}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-4">
            <motion.div initial={{ y: 40 }} animate={{ y: 0 }} onClick={(e) => e.stopPropagation()}
              className="bg-[#0a1226] border border-cream/10 rounded-xl max-w-md w-full overflow-hidden">
              <div className={`px-5 py-4 border-b border-cream/10 flex items-center justify-between ${verifyDecision === 'approve' ? 'bg-green-500/10' : 'bg-red-500/10'}`}>
                <h3 className="text-cream font-bold text-sm">{verifyDecision === 'approve' ? 'Approve Validation Payment' : 'Reject Validation Payment'}</h3>
                <button onClick={() => setVerifyModal(null)} className="p-1.5 text-cream/40 hover:text-cream"><X className="w-4 h-4" /></button>
              </div>
              <div className="p-5 space-y-4">
                <p className="text-cream/70 text-sm">
                  Transfer: {verifyModal.currency} {fmt(verifyModal.amount)} to {verifyModal.bankDetails?.holderName}
                </p>
                <p className="text-cream/50 text-xs">
                  {verifyDecision === 'approve'
                    ? 'Approving will clear the requirement and restore the transfer to pending for final decision.'
                    : 'Rejecting will send the user back to submit the payment again.'}
                </p>
                <textarea value={verifyNote} onChange={(e) => setVerifyNote(e.target.value)} rows={3}
                  placeholder={verifyDecision === 'reject' ? 'Reason (shown to user)' : 'Internal note (optional)'}
                  className="w-full bg-cream/5 border border-cream/10 focus:border-gold/40 rounded p-3 text-cream text-sm focus:outline-none resize-none" />
                <div className="flex gap-2">
                  <button onClick={() => setVerifyModal(null)} disabled={busy} className="flex-1 py-3 text-cream/60 text-xs font-bold tracking-[0.2em] uppercase">Cancel</button>
                  <button onClick={verifyRequirement} disabled={busy}
                    className={`flex-1 py-3 text-xs font-bold tracking-[0.2em] uppercase rounded ${verifyDecision === 'approve' ? 'bg-green-500 hover:bg-green-600 text-white' : 'bg-red-500 hover:bg-red-600 text-white'} disabled:opacity-50`}>
                    {busy ? 'Processing…' : verifyDecision === 'approve' ? 'Confirm Approval' : 'Confirm Rejection'}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Row({ label, value, mono }) {
  return (
    <div className="flex justify-between gap-3">
      <span className="text-cream/40 uppercase tracking-wider text-[10px] font-bold">{label}</span>
      <span className={`text-cream font-semibold text-right ${mono ? 'font-mono' : ''}`}>{value || '—'}</span>
    </div>
  );
}

function DecisionModal({ type, note, setNote, onCancel, onConfirm, busy, title, summary }) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      onClick={onCancel}
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-4">
      <motion.div initial={{ y: 40 }} animate={{ y: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-[#0a1226] border border-cream/10 rounded-xl max-w-md w-full overflow-hidden">
        <div className={`px-5 py-4 border-b border-cream/10 flex items-center justify-between ${
          type === 'completed' ? 'bg-green-500/10' : 'bg-red-500/10'
        }`}>
          <h3 className="text-cream font-bold text-sm">{title}</h3>
          <button onClick={onCancel} className="p-1.5 text-cream/40 hover:text-cream"><X className="w-4 h-4" /></button>
        </div>
        <div className="p-5 space-y-4">
          <p className="text-cream/70 text-sm">{summary}</p>
          <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3}
            placeholder={type === 'rejected' ? 'Reason (shown to user)' : 'Internal note (optional)'}
            className="w-full bg-cream/5 border border-cream/10 focus:border-gold/40 rounded p-3 text-cream text-sm focus:outline-none resize-none"
          />
          <div className="flex gap-2">
            <button onClick={onCancel} disabled={busy} className="flex-1 py-3 text-cream/60 text-xs font-bold tracking-[0.2em] uppercase">Cancel</button>
            <button onClick={onConfirm} disabled={busy}
              className={`flex-1 py-3 text-xs font-bold tracking-[0.2em] uppercase rounded ${
                type === 'completed' ? 'bg-green-500 hover:bg-green-600 text-white' : 'bg-red-500 hover:bg-red-600 text-white'
              } disabled:opacity-50`}>
              {busy ? 'Processing...' : type === 'completed' ? 'Confirm Approval' : 'Confirm Rejection'}
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
