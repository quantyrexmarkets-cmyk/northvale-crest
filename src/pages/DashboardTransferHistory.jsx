import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  ArrowDownLeft,
  Globe,
  Search,
  CheckCircle2,
  Clock,
  AlertCircle,
  X,
  Copy,
  Check,
  ExternalLink,
  ShieldCheck,
  RefreshCw
} from 'lucide-react';

const INITIAL_TRANSFERS = [
  {
    "id": "tx-1",
    "_id": "tx-1",
    "title": "Jio",
    "memo": "airtime · Jio · 9787747767",
    "amount": -579,
    "currencySymbol": "₹",
    "status": "completed",
    "createdAt": "2026-09-23T10:00:00.000Z",
    "date": "2026-09-23",
    "type": "airtime",
    "reference": "JIO-9787747767"
  },
  {
    "id": "tx-2",
    "_id": "tx-2",
    "title": "CrownBridge Loans",
    "memo": "Loan repayment",
    "amount": -39523.33,
    "currencySymbol": "₹",
    "status": "completed",
    "createdAt": "2026-09-22T14:30:00.000Z",
    "date": "2026-09-22",
    "type": "loan",
    "reference": "CBL-REPAY-0922"
  },
  {
    "id": "tx-3",
    "_id": "tx-3",
    "title": "CrownBridge Loans",
    "memo": "Loan repayment",
    "amount": -39523.33,
    "currencySymbol": "₹",
    "status": "completed",
    "createdAt": "2026-09-22T14:00:00.000Z",
    "date": "2026-09-22",
    "type": "loan",
    "reference": "CBL-REPAY-0922-2"
  },
  {
    "id": "tx-4",
    "_id": "tx-4",
    "title": "CrownBridge Loans",
    "memo": "Loan disbursed (business) — Requirement verified",
    "amount": 976950,
    "currencySymbol": "₹",
    "status": "completed",
    "createdAt": "2026-09-22T12:00:00.000Z",
    "date": "2026-09-22",
    "type": "loan",
    "reference": "CBL-BUS-976950"
  },
  {
    "id": "tx-5",
    "_id": "tx-5",
    "title": "CrownBridge Loans",
    "memo": "Loan disbursed (quick-cash) — Requirement verified",
    "amount": 4900,
    "currencySymbol": "₹",
    "status": "completed",
    "createdAt": "2026-09-22T11:15:00.000Z",
    "date": "2026-09-22",
    "type": "loan",
    "reference": "CBL-QC-4900"
  },
  {
    "id": "tx-6",
    "_id": "tx-6",
    "title": "HDFC",
    "memo": "Wire to Marisamy · HDFC",
    "bankName": "HDFC Bank",
    "beneficiaryName": "Marisamy",
    "amount": -830000,
    "currencySymbol": "₹",
    "status": "processing",
    "createdAt": "2026-09-22T09:00:00.000Z",
    "date": "2026-09-22",
    "type": "wire",
    "wireId": "hdfc-wire-830k",
    "reference": "HDFC-WIRE-830000"
  },
  {
    "id": "tx-7",
    "_id": "tx-7",
    "title": "QuantyRex Market Trading",
    "memo": "Admin credit adjustment",
    "amount": 500000,
    "currencySymbol": "₹",
    "status": "completed",
    "createdAt": "2026-09-22T08:00:00.000Z",
    "date": "2026-09-22",
    "type": "adjustment",
    "reference": "QRX-ADJ-500K"
  },
  {
    "id": "tx-8",
    "_id": "tx-8",
    "title": "Local bank pending transfer",
    "memo": "Admin credit adjustment",
    "amount": 330000,
    "currencySymbol": "₹",
    "status": "completed",
    "createdAt": "2026-09-19T10:00:00.000Z",
    "date": "2026-09-19",
    "type": "adjustment",
    "reference": "LCL-ADJ-330K"
  }
];

export default function DashboardTransferHistory() {
  const navigate = useNavigate();
  const [transfers, setTransfers] = useState(INITIAL_TRANSFERS);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [selectedTx, setSelectedTx] = useState(null);
  const [copied, setCopied] = useState(false);

  const loadTransactions = async () => {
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
        const serverList = Array.isArray(data.transfers) ? data.transfers : (Array.isArray(data) ? data : []);
        if (serverList.length > 0) {
          // Merge server data with initial data to ensure no loss
          const mergedMap = new Map();
          serverList.forEach(item => mergedMap.set(item.id || item._id || item.reference, item));
          INITIAL_TRANSFERS.forEach(item => {
            if (!mergedMap.has(item.id)) {
              mergedMap.set(item.id, item);
            }
          });
          setTransfers(Array.from(mergedMap.values()));
        }
      }
    } catch (err) {
      console.warn('API sync warning:', err);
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
      const title = (tx.title || '').toLowerCase();
      const matches = ref.includes(searchQuery.toLowerCase()) || memo.includes(searchQuery.toLowerCase()) || title.includes(searchQuery.toLowerCase());

      if (filterType === 'all') return matches;
      if (filterType === 'wire') return matches && (type.includes('wire') || type.includes('external'));
      if (filterType === 'p2p') return matches && (type.includes('p2p') || type.includes('internal'));
      if (filterType === 'loan') return matches && (type.includes('loan') || type.includes('credit'));
      if (filterType === 'adjustment') return matches && (type.includes('adjustment') || type.includes('balance'));
      return matches;
    });
  }, [transfers, searchQuery, filterType]);

  const handleCopy = (text) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const formatAmount = (tx) => {
    const amt = parseFloat(tx.amount || 0);
    const currencySymbol = tx.currencySymbol || '₹';
    const formatted = new Intl.NumberFormat('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(Math.abs(amt));
    return `${currencySymbol}${formatted}`;
  };

  const getStatusBadge = (status, dateStr) => {
    const s = (status || 'completed').toLowerCase();
    const formattedDate = dateStr ? new Date(dateStr).toLocaleDateString('en-US', {
      month: 'numeric',
      day: 'numeric',
      year: 'numeric'
    }) : '';

    if (s.includes('complete') || s.includes('settled') || s.includes('approved')) {
      return (
        <div className="flex items-center gap-2 mt-1.5">
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200/60">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
            COMPLETED
          </span>
          {formattedDate && <span className="text-xs text-slate-400 font-medium">{formattedDate}</span>}
        </div>
      );
    }

    if (s.includes('pend') || s.includes('process') || s.includes('clear') || s.includes('review')) {
      return (
        <div className="flex items-center gap-2 mt-1.5">
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-amber-100 text-amber-900 border border-amber-200/60">
            <Clock className="w-3 h-3 text-amber-700 animate-pulse" />
            PROCESSING
          </span>
          {formattedDate && <span className="text-xs text-slate-400 font-medium">{formattedDate}</span>}
        </div>
      );
    }

    return (
      <div className="flex items-center gap-2 mt-1.5">
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
          <AlertCircle className="w-3 h-3 text-slate-500" />
          {status ? status.toUpperCase() : 'RECORDED'}
        </span>
        {formattedDate && <span className="text-xs text-slate-400 font-medium">{formattedDate}</span>}
      </div>
    );
  };

  const getTxIcon = (tx) => {
    const type = (tx.type || tx.category || '').toLowerCase();
    const isDebit = tx.direction === 'outbound' || type.includes('repayment') || tx.amount < 0;

    if (type.includes('wire') || tx.bankName) {
      return (
        <div className="w-12 h-12 rounded-2xl bg-purple-100/80 border border-purple-200/50 flex items-center justify-center text-purple-700 shrink-0">
          <Globe className="w-6 h-6" />
        </div>
      );
    }

    if (isDebit) {
      return (
        <div className="w-12 h-12 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-800 shrink-0">
          <ArrowUpRight className="w-6 h-6" />
        </div>
      );
    }

    return (
      <div className="w-12 h-12 rounded-2xl bg-emerald-100/80 border border-emerald-200/50 flex items-center justify-center text-emerald-700 shrink-0">
        <ArrowDownLeft className="w-6 h-6" />
      </div>
    );
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-4 font-sans text-slate-900">
      {/* Header Controls */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search transactions..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
          />
        </div>
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          className="py-2.5 px-3 bg-white border border-slate-200 rounded-xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
        >
          <option value="all">All Transactions</option>
          <option value="loan">Loans & Repayments</option>
          <option value="wire">Wires & External</option>
          <option value="p2p">Inter-Account</option>
          <option value="adjustment">Adjustments</option>
        </select>
      </div>

      {/* Transaction List Cards */}
      {loading ? (
        <div className="py-16 text-center text-slate-400">
          <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-2 text-slate-500" />
          <p className="text-sm font-medium">Loading ledger items...</p>
        </div>
      ) : filteredTransfers.length === 0 ? (
        <div className="py-16 text-center bg-white border border-slate-200 rounded-2xl p-8 shadow-sm">
          <p className="text-slate-500 font-medium">No Transactions Found</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredTransfers.map((tx, idx) => {
            const txId = tx._id || tx.id || `tx-${idx}`;
            const title = tx.title || tx.beneficiaryName || tx.bankName || (tx.type === 'loan' ? 'CrownBridge Loans' : tx.memo || 'Transaction');
            const subtitle = tx.memo || tx.description || tx.channel || 'Account Transfer';

            return (
              <div
                key={txId}
                onClick={() => setSelectedTx(tx)}
                className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 shadow-sm hover:shadow-md transition cursor-pointer active:scale-[0.99] flex items-center justify-between gap-3"
              >
                {/* Left: Icon & Text */}
                <div className="flex items-center gap-3.5 min-w-0">
                  {getTxIcon(tx)}
                  <div className="min-w-0">
                    <h3 className="text-base sm:text-lg font-bold text-slate-900 truncate tracking-tight">
                      {title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-500 truncate mt-0.5 font-medium">
                      {subtitle}
                    </p>
                    {getStatusBadge(tx.status, tx.createdAt || tx.date)}
                  </div>
                </div>

                {/* Right: Amount */}
                <div className="text-right shrink-0">
                  <span className="text-base sm:text-xl font-extrabold text-slate-900 font-mono tracking-tight">
                    {formatAmount(tx)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Receipt Modal */}
      {selectedTx && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white border border-slate-200 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden flex flex-col">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-slate-700" />
                <h3 className="font-bold text-slate-900 text-base">Transaction Advice</h3>
              </div>
              <button
                onClick={() => setSelectedTx(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div className="text-center py-4 bg-slate-50 rounded-xl border border-slate-200/60">
                <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider mb-1">Total Amount</p>
                <p className="text-3xl font-extrabold text-slate-900 font-mono">{formatAmount(selectedTx)}</p>
                <div className="flex justify-center mt-2">
                  {getStatusBadge(selectedTx.status, selectedTx.createdAt || selectedTx.date)}
                </div>
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between items-center py-2 border-b border-slate-100">
                  <span className="text-slate-500">Reference Number</span>
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-slate-900 font-bold text-xs">
                      {selectedTx.reference || selectedTx.referenceNumber || selectedTx._id || selectedTx.id}
                    </span>
                    <button onClick={() => handleCopy(selectedTx.reference || selectedTx._id || selectedTx.id)} className="text-slate-400 hover:text-slate-700">
                      {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <div className="flex justify-between items-center py-2 border-b border-slate-100">
                  <span className="text-slate-500">Transaction Type</span>
                  <span className="text-slate-900 font-semibold capitalize">{selectedTx.type || 'Transfer'}</span>
                </div>

                <div className="flex justify-between items-center py-2 border-b border-slate-100">
                  <span className="text-slate-500">Description / Party</span>
                  <span className="text-slate-900 font-semibold">{selectedTx.memo || selectedTx.beneficiaryName || 'CrownBridge Institutional'}</span>
                </div>

                {selectedTx.bankName && (
                  <div className="flex justify-between items-center py-2 border-b border-slate-100">
                    <span className="text-slate-500">Bank Institution</span>
                    <span className="text-slate-900 font-semibold">{selectedTx.bankName}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-100 flex gap-2">
              {(selectedTx.type === 'wire' || selectedTx.isWire || selectedTx.wireId) && (
                <button
                  onClick={() => {
                    const id = selectedTx.wireId || selectedTx._id || selectedTx.id;
                    setSelectedTx(null);
                    navigate(`/dashboard/wires/${id}`);
                  }}
                  className="flex-1 py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  View Wire Clearance
                </button>
              )}
              <button
                onClick={() => setSelectedTx(null)}
                className="w-full py-2.5 px-4 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-xs rounded-xl transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
