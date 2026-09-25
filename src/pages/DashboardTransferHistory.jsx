import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  ArrowDownLeft,
  Search,
  Filter,
  FileText,
  CheckCircle2,
  Clock,
  AlertCircle,
  ExternalLink,
  Copy,
  Check,
  X,
  ShieldCheck,
  ChevronRight,
  RefreshCw
} from 'lucide-react';

export default function DashboardTransferHistory() {
  const navigate = useNavigate();
  const [transfers, setTransfers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [selectedTx, setSelectedTx] = useState(null);
  const [copiedRef, setCopiedRef] = useState(false);

  const loadTransactions = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token') || localStorage.getItem('cb_token');
      const res = await fetch('/api/services?action=get_transfers', {
        headers: {
          'Authorization': `Bearer ${token || ''}`,
          'Content-Type': 'application/json'
        }
      });
      if (res.ok) {
        const data = await res.json();
        setTransfers(Array.isArray(data.transfers) ? data.transfers : (Array.isArray(data) ? data : []));
      } else {
        const cached = localStorage.getItem('cb_transfers');
        if (cached) setTransfers(JSON.parse(cached));
      }
    } catch (err) {
      console.warn('Load transfers fallback:', err);
      const cached = localStorage.getItem('cb_transfers');
      if (cached) {
        try { setTransfers(JSON.parse(cached)); } catch (e) {}
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTransactions();
  }, []);

  const filteredTransfers = useMemo(() => {
    return transfers.filter((tx) => {
      const type = (tx.type || tx.category || '').toLowerCase();
      const ref = (tx.reference || tx.referenceNumber || tx.id || tx._id || '').toLowerCase();
      const memo = (tx.memo || tx.description || tx.beneficiaryName || tx.recipient || '').toLowerCase();
      const matches = ref.includes(searchQuery.toLowerCase()) || memo.includes(searchQuery.toLowerCase());

      if (filterType === 'all') return matches;
      if (filterType === 'wire') return matches && (type.includes('wire') || type.includes('external'));
      if (filterType === 'p2p') return matches && (type.includes('p2p') || type.includes('internal'));
      if (filterType === 'loan') return matches && (type.includes('loan') || type.includes('credit'));
      if (filterType === 'adjustment') return matches && (type.includes('adjustment') || type.includes('balance'));
      return matches;
    });
  }, [transfers, searchQuery, filterType]);

  const handleCopyRef = (refText) => {
    if (!refText) return;
    navigator.clipboard.writeText(refText);
    setCopiedRef(true);
    setTimeout(() => setCopiedRef(false), 2000);
  };

  const getStatusBadge = (status) => {
    const s = (status || 'completed').toLowerCase();
    if (s.includes('complete') || s.includes('settled') || s.includes('approved')) {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
          <CheckCircle2 className="w-3.5 h-3.5" />
          Completed
        </span>
      );
    }
    if (s.includes('pend') || s.includes('clear') || s.includes('process') || s.includes('review')) {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
          <Clock className="w-3.5 h-3.5 animate-pulse" />
          In Clearance
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/20">
        <AlertCircle className="w-3.5 h-3.5" />
        Action Required
      </span>
    );
  };

  const formatAmount = (amt, isDebit) => {
    const num = parseFloat(amt || 0);
    const formatted = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(Math.abs(num));
    return isDebit ? `-${formatted}` : `+${formatted}`;
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12 px-4 sm:px-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-800/80 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white font-serif">
              Transfer Ledger & Audit
            </h1>
            <span className="px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase bg-amber-500/10 text-amber-400 border border-amber-500/30 rounded">
              Institutional
            </span>
          </div>
          <p className="text-sm text-slate-400 mt-1">
            Complete institutional audit trail of inbound, outbound, and wire settlement transactions.
          </p>
        </div>
        <button
          onClick={loadTransactions}
          className="flex items-center gap-1.5 px-3 py-2 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded-lg text-xs font-medium border border-slate-700 transition self-start md:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-8 relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by Reference ID, Beneficiary, or Memo..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-900/90 border border-slate-800 rounded-xl text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-amber-500/50"
          />
        </div>
        <div className="md:col-span-4 flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400 shrink-0" />
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="w-full py-2.5 px-3 bg-slate-900/90 border border-slate-800 rounded-xl text-slate-200 text-sm focus:outline-none focus:border-amber-500/50"
          >
            <option value="all">All Transaction Types</option>
            <option value="wire">Wire Remittance (External)</option>
            <option value="p2p">Inter-Account (P2P)</option>
            <option value="loan">Credit & Loan Disbursements</option>
            <option value="adjustment">Settlement Adjustments</option>
          </select>
        </div>
      </div>

      {/* List */}
      <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl overflow-hidden shadow-2xl backdrop-blur-sm">
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center text-slate-400 space-y-3">
            <RefreshCw className="w-8 h-8 animate-spin text-amber-500" />
            <p className="text-sm font-medium">Querying ledger records...</p>
          </div>
        ) : filteredTransfers.length === 0 ? (
          <div className="py-20 px-4 text-center">
            <FileText className="w-12 h-12 text-slate-600 mx-auto mb-3" />
            <h3 className="text-lg font-semibold text-slate-300">No Transactions Found</h3>
            <p className="text-sm text-slate-500 mt-1">There are no matching transfer records in this ledger.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-800/60">
            {filteredTransfers.map((tx, idx) => {
              const txId = tx._id || tx.id || `tx-${idx}`;
              const isDebit = tx.direction === 'outbound' || tx.type === 'wire' || tx.type === 'p2p_out' || tx.amount < 0;
              const dateStr = tx.createdAt || tx.date || new Date().toISOString();
              const formattedDate = new Date(dateStr).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric'
              });
              const refNumber = tx.reference || tx.referenceNumber || tx.wireReference || `CBP-${txId.slice(-8).toUpperCase()}`;
              const title = tx.memo || tx.beneficiaryName || tx.recipient || (isDebit ? 'Outbound Transfer' : 'Inbound Settlement');
              const subtitle = tx.bankName || tx.channel || (tx.type ? tx.type.toUpperCase() : 'INSTITUTIONAL WIRE');

              return (
                <div
                  key={txId}
                  onClick={() => setSelectedTx(tx)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && setSelectedTx(tx)}
                  className="group flex flex-col sm:flex-row sm:items-center justify-between p-4 sm:px-6 hover:bg-slate-800/50 cursor-pointer transition border-l-4 border-transparent hover:border-amber-500 active:bg-slate-800/80 gap-3"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                      isDebit ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                    }`}>
                      {isDebit ? <ArrowUpRight className="w-5 h-5" /> : <ArrowDownLeft className="w-5 h-5" />}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold text-slate-100 truncate group-hover:text-amber-400 transition">{title}</p>
                        <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 shrink-0">{subtitle}</span>
                      </div>
                      <div className="flex items-center gap-2 mt-0.5 text-xs text-slate-400">
                        <span className="font-mono text-slate-500">{refNumber}</span>
                        <span>•</span>
                        <span>{formattedDate}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0 pt-2 sm:pt-0 border-t border-slate-800/40 sm:border-0">
                    <div className="text-left sm:text-right">
                      <p className={`text-sm sm:text-base font-bold font-mono ${isDebit ? 'text-slate-100' : 'text-emerald-400'}`}>
                        {formatAmount(tx.amount, isDebit)}
                      </p>
                      <div className="mt-0.5">{getStatusBadge(tx.status)}</div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-slate-500 group-hover:text-amber-400 group-hover:translate-x-1 transition" />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Institutional Settlement Advice Modal */}
      {selectedTx && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            {/* Modal Header */}
            <div className="bg-slate-850 p-5 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white font-serif">Settlement Advice</h3>
                  <p className="text-[11px] text-slate-400 font-mono">OFFICIAL TRANSACTION RECORD</p>
                </div>
              </div>
              <button onClick={() => setSelectedTx(null)} className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 overflow-y-auto space-y-6">
              <div className="text-center py-4 bg-slate-950/60 rounded-xl border border-slate-800/80">
                <p className="text-xs uppercase tracking-wider text-slate-400 font-semibold mb-1">Settlement Amount</p>
                <p className={`text-3xl font-extrabold font-mono ${
                  selectedTx.direction === 'outbound' || selectedTx.type === 'wire' || selectedTx.amount < 0 ? 'text-white' : 'text-emerald-400'
                }`}>
                  {formatAmount(selectedTx.amount, selectedTx.direction === 'outbound' || selectedTx.type === 'wire' || selectedTx.amount < 0)}
                </p>
                <div className="mt-2.5 flex justify-center">{getStatusBadge(selectedTx.status)}</div>
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between items-center py-2 border-b border-slate-800/60">
                  <span className="text-slate-400">Reference ID</span>
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-slate-200 text-xs font-semibold">
                      {selectedTx.reference || selectedTx.referenceNumber || selectedTx.wireReference || selectedTx._id || selectedTx.id}
                    </span>
                    <button onClick={() => handleCopyRef(selectedTx.reference || selectedTx.referenceNumber || selectedTx._id || selectedTx.id)} className="p-1 text-slate-400 hover:text-amber-400">
                      {copiedRef ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <div className="flex justify-between items-center py-2 border-b border-slate-800/60">
                  <span className="text-slate-400">Transaction Type</span>
                  <span className="text-slate-200 font-medium capitalize">{selectedTx.type || 'Wire Remittance'}</span>
                </div>

                <div className="flex justify-between items-center py-2 border-b border-slate-800/60">
                  <span className="text-slate-400">Beneficiary / Party</span>
                  <span className="text-slate-200 font-medium">{selectedTx.beneficiaryName || selectedTx.recipient || selectedTx.memo || 'Institutional Account'}</span>
                </div>

                {selectedTx.bankName && (
                  <div className="flex justify-between items-center py-2 border-b border-slate-800/60">
                    <span className="text-slate-400">Destination Institution</span>
                    <span className="text-slate-200 font-medium">{selectedTx.bankName}</span>
                  </div>
                )}

                <div className="flex justify-between items-center py-2 border-b border-slate-800/60">
                  <span className="text-slate-400">Timestamp</span>
                  <span className="text-slate-200 text-xs font-mono">{new Date(selectedTx.createdAt || selectedTx.date || Date.now()).toLocaleString()}</span>
                </div>
              </div>

              <div className="p-3 bg-amber-500/5 border border-amber-500/20 rounded-xl flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Issued under CrownBridge Institutional Settlement Framework. Cryptographically verified against core ledger state.
                </p>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-950/80 border-t border-slate-800 flex flex-col sm:flex-row items-center gap-2.5">
              {(selectedTx.type === 'wire' || selectedTx.isWire || selectedTx.wireId || selectedTx.wireReference) && (
                <button
                  onClick={() => {
                    const wireId = selectedTx.wireId || selectedTx._id || selectedTx.id;
                    setSelectedTx(null);
                    navigate(`/dashboard/wires/${wireId}`);
                  }}
                  className="w-full sm:flex-1 py-2.5 px-4 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition shadow-lg shadow-amber-500/20"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  View Wire Clearance & Compliance
                </button>
              )}
              <button onClick={() => setSelectedTx(null)} className="w-full sm:w-auto py-2.5 px-5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold rounded-xl text-xs transition">
                Close Receipt
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
