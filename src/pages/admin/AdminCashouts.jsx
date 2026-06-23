import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2, Bitcoin, CheckCircle2, XCircle, X, ChevronDown, ChevronUp, Copy, Check } from 'lucide-react';
import { admin } from '../../lib/api';

const fmt = (n) => Number(n || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function AdminCashouts() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('pending');
  const [expanded, setExpanded] = useState(null);
  const [decisionModal, setDecisionModal] = useState(null);
  const [decisionType, setDecisionType] = useState('completed');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const { items } = await admin.cashouts(status);
      setItems(items || []);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [status]);

  const decide = async () => {
    setBusy(true);
    try {
      await admin.cashoutDecide({ cashoutId: decisionModal.id, decision: decisionType, note });
      setDecisionModal(null); setNote('');
      load();
    } catch (e) { alert(e.message); } finally { setBusy(false); }
  };

  const copy = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-cream text-2xl lg:text-3xl font-bold tracking-tight">Crypto Cashouts</h1>
        <p className="text-cream/50 text-sm mt-1">{items.length} {status}</p>
      </div>

      <div className="flex gap-2">
        {['pending', 'completed', 'rejected'].map(s => (
          <button key={s} onClick={() => setStatus(s)}
            className={`px-4 py-2 text-[10px] font-bold tracking-[0.2em] uppercase rounded transition-colors ${
              status === s ? 'bg-gold text-navy' : 'bg-cream/5 text-cream/50 hover:text-cream'
            }`}>{s}</button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Loader2 className="w-6 h-6 text-gold animate-spin" /></div>
      ) : items.length === 0 ? (
        <div className="text-center py-20">
          <Bitcoin className="w-10 h-10 text-cream/20 mx-auto mb-3" />
          <p className="text-cream/40 text-sm">No {status} cashouts</p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map(c => {
            const isExpanded = expanded === c.id;
            return (
              <div key={c.id} className="bg-[#070d1c] border border-cream/10 rounded-lg overflow-hidden">
                <button onClick={() => setExpanded(isExpanded ? null : c.id)}
                  className="w-full p-4 flex items-center gap-4 text-left hover:bg-cream/[0.02] transition-colors">
                  <div className="w-10 h-10 rounded-lg bg-blue-500/15 border border-blue-500/30 flex items-center justify-center flex-shrink-0">
                    <Bitcoin className="w-5 h-5 text-blue-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-cream font-bold text-sm">{c.userName}</p>
                    <p className="text-cream/50 text-xs truncate mt-0.5">{c.network?.replace('_', ' ')}</p>
                    <p className="text-cream/40 text-[10px] mt-1">{new Date(c.createdAt).toLocaleString()}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-gold font-bold text-base">{c.currency} {fmt(c.amount)}</p>
                    {c.cryptoAmount && <p className="text-cream/40 text-[10px] mt-0.5">≈ {c.cryptoAmount}</p>}
                  </div>
                  {isExpanded ? <ChevronUp className="w-4 h-4 text-cream/30" /> : <ChevronDown className="w-4 h-4 text-cream/30" />}
                </button>

                <AnimatePresence>
                  {isExpanded && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden border-t border-cream/10">
                      <div className="p-5 bg-cream/[0.02] space-y-3 text-xs">
                        <div className="flex justify-between gap-3">
                          <span className="text-cream/40 uppercase tracking-wider text-[10px] font-bold">User Email</span>
                          <span className="text-cream font-semibold text-right">{c.userEmail}</span>
                        </div>
                        <div className="flex justify-between gap-3">
                          <span className="text-cream/40 uppercase tracking-wider text-[10px] font-bold">Network</span>
                          <span className="text-cream font-semibold text-right">{c.network?.replace('_', ' ')}</span>
                        </div>
                        <div>
                          <p className="text-cream/40 uppercase tracking-wider text-[10px] font-bold mb-1">Wallet Address</p>
                          <div className="bg-cream/5 border border-cream/10 rounded p-2 flex items-center gap-2">
                            <p className="text-cream font-mono text-[10px] flex-1 break-all">{c.walletAddress}</p>
                            <button onClick={() => copy(c.walletAddress, c.id)} className="flex-shrink-0 p-1.5 hover:bg-cream/10 rounded">
                              {copied === c.id ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5 text-cream/40" />}
                            </button>
                          </div>
                        </div>

                        {status === 'pending' && (
                          <div className="flex gap-2 pt-3 border-t border-cream/10">
                            <button onClick={() => { setDecisionModal(c); setDecisionType('completed'); }}
                              className="flex-1 py-2.5 bg-green-500/20 hover:bg-green-500/30 text-green-400 border border-green-500/30 text-[10px] font-bold tracking-[0.2em] uppercase rounded flex items-center justify-center gap-1.5">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Mark Sent
                            </button>
                            <button onClick={() => { setDecisionModal(c); setDecisionType('rejected'); }}
                              className="flex-1 py-2.5 bg-red-500/20 hover:bg-red-500/30 text-red-400 border border-red-500/30 text-[10px] font-bold tracking-[0.2em] uppercase rounded flex items-center justify-center gap-1.5">
                              <XCircle className="w-3.5 h-3.5" /> Reject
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

      <AnimatePresence>
        {decisionModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => !busy && setDecisionModal(null)}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-4">
            <motion.div initial={{ y: 40 }} animate={{ y: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-[#0a1226] border border-cream/10 rounded-xl max-w-md w-full overflow-hidden">
              <div className={`px-5 py-4 border-b border-cream/10 flex items-center justify-between ${
                decisionType === 'completed' ? 'bg-green-500/10' : 'bg-red-500/10'
              }`}>
                <h3 className="text-cream font-bold text-sm">{decisionType === 'completed' ? 'Mark Cashout Sent' : 'Reject Cashout'}</h3>
                <button onClick={() => setDecisionModal(null)} className="p-1.5 text-cream/40 hover:text-cream"><X className="w-4 h-4" /></button>
              </div>
              <div className="p-5 space-y-4">
                <p className="text-cream/70 text-sm">{decisionModal.currency} {fmt(decisionModal.amount)} → {decisionModal.network?.replace('_', ' ')}</p>
                <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3}
                  placeholder={decisionType === 'rejected' ? 'Reason (shown to user)' : 'Tx hash or note (optional)'}
                  className="w-full bg-cream/5 border border-cream/10 focus:border-gold/40 rounded p-3 text-cream text-sm focus:outline-none resize-none"
                />
                <div className="flex gap-2">
                  <button onClick={() => setDecisionModal(null)} disabled={busy} className="flex-1 py-3 text-cream/60 text-xs font-bold tracking-[0.2em] uppercase">Cancel</button>
                  <button onClick={decide} disabled={busy}
                    className={`flex-1 py-3 text-xs font-bold tracking-[0.2em] uppercase rounded text-white ${
                      decisionType === 'completed' ? 'bg-green-500 hover:bg-green-600' : 'bg-red-500 hover:bg-red-600'
                    } disabled:opacity-50`}>
                    {busy ? 'Processing...' : 'Confirm'}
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
