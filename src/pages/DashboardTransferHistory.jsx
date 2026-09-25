import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Globe2, Bitcoin, ArrowLeftRight, ChevronRight, Loader2,
  CheckCircle2, Clock, ShieldAlert, XCircle, X, History as HistoryIcon,
  ArrowDownLeft, ArrowUpRight, Wallet
} from 'lucide-react';
import { externalTransfers, cryptoCashout, transfers as p2p, transactions as txApi } from '../lib/api';

const fmt = (n) => Number(n || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const CURRENCY_SYMBOLS = {
  USD: '$', EUR: '€', GBP: '£', INR: '₹', JPY: '¥',
  CAD: 'C$', AUD: 'A$', NGN: '₦', ZAR: 'R', AED: 'د.إ',
};

function statusMeta(status, requirement) {
  if (requirement && requirement.status === 'pending') {
    return { label: 'Validation Required', color: 'amber', icon: ShieldAlert };
  }
  if (requirement && requirement.status === 'awaiting_verification') {
    return { label: 'Under Review', color: 'blue', icon: Clock };
  }
  switch (status) {
    case 'pending':
    case 'processing':
      return { label: 'Processing', color: 'amber', icon: Clock };
    case 'requires_validation':
      return { label: 'Validation Required', color: 'amber', icon: ShieldAlert };
    case 'validation_submitted':
      return { label: 'Validation Under Review', color: 'blue', icon: Clock };
    case 'completed':
    case 'approved':
      return { label: 'Completed', color: 'green', icon: CheckCircle2 };
    case 'rejected':
    case 'failed':
      return { label: 'Rejected', color: 'red', icon: XCircle };
    default:
      return { label: status || 'Completed', color: 'green', icon: CheckCircle2 };
  }
}

const colorClasses = {
  amber: 'bg-amber-100 text-amber-800 border-amber-200',
  blue: 'bg-blue-100 text-blue-800 border-blue-200',
  green: 'bg-green-100 text-green-800 border-green-200',
  red: 'bg-red-100 text-red-800 border-red-200',
  gray: 'bg-navy/5 text-navy/60 border-navy/10',
};

const iconBg = {
  purple: 'bg-purple-100 text-purple-700 border-purple-200',
  gold: 'bg-gold/15 text-gold border-gold/30',
  navy: 'bg-navy/10 text-navy border-navy/20',
  green: 'bg-green-100 text-green-700 border-green-200',
};

export default function DashboardTransferHistory() {
  const [tab, setTab] = useState('all');
  const [wires, setWires] = useState([]);
  const [cashouts, setCashouts] = useState([]);
  const [members, setMembers] = useState([]);
  const [generalTxs, setGeneralTxs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedItem, setSelectedItem] = useState(null);

  useEffect(() => {
    setLoading(true);
    Promise.allSettled([
      externalTransfers.list(),
      cryptoCashout.list(),
      p2p.myTransfers(),
      txApi.list({ limit: 100 }),
    ]).then(([w, c, m, t]) => {
      if (w.status === 'fulfilled') setWires(w.value?.transfers || []);
      if (c.status === 'fulfilled') setCashouts(c.value?.cashouts || []);
      if (m.status === 'fulfilled') setMembers(m.value?.transfers || []);
      if (t.status === 'fulfilled') setGeneralTxs(t.value?.transactions || t.value?.items || []);
    }).finally(() => setLoading(false));
  }, []);

  // Map wire transfers
  const wireItems = wires.map(w => ({
    kind: 'wire',
    id: 'wire_' + w.id,
    amount: w.amount,
    currency: w.currency || 'USD',
    status: w.status,
    requirement: w.requirement,
    createdAt: w.createdAt,
    title: w.bankDetails?.holderName || 'Bank Transfer',
    subtitle: w.bankDetails?.bankName || 'Wire Transfer',
    icon: Globe2,
    iconColor: 'purple',
    link: `/dashboard/wires/${w.id}`,
  }));

  // Map crypto cashouts
  const cryptoItems = cashouts.map(c => ({
    kind: 'crypto',
    id: 'crypto_' + c.id,
    amount: c.amount,
    currency: c.currency || 'USD',
    status: c.status,
    requirement: null,
    createdAt: c.createdAt,
    title: c.network ? c.network.replace('_', ' ') : 'Crypto Cashout',
    subtitle: c.walletAddress ? `${c.walletAddress.slice(0, 8)}…${c.walletAddress.slice(-6)}` : 'Crypto Wallet',
    icon: Bitcoin,
    iconColor: 'gold',
    link: null,
  }));

  // Map member transfers
  const memberItems = members.map(m => ({
    kind: 'member',
    id: 'member_' + m.id,
    amount: m.amount,
    currency: m.currency || 'USD',
    status: 'completed',
    requirement: null,
    createdAt: m.createdAt,
    title: m.recipientName || 'Member Transfer',
    subtitle: m.direction === 'sent' ? `Sent to ${m.accountId}` : `Received from ${m.accountId}`,
    icon: m.direction === 'sent' ? ArrowUpRight : ArrowDownLeft,
    iconColor: m.direction === 'sent' ? 'navy' : 'green',
    link: null,
  }));

  // Map general ledger transactions as fallbacks for any activity not covered above
  const wireIds = new Set(wires.map(w => w.id));
  const cryptoIds = new Set(cashouts.map(c => c.id));
  const memberIds = new Set(members.map(m => m.id));

  const fallbackItems = generalTxs
    .filter(t => {
      const idStr = t.id || t._id;
      if (t.externalTransferId && wireIds.has(t.externalTransferId.toString())) return false;
      if (t.cryptoCashoutId && cryptoIds.has(t.cryptoCashoutId.toString())) return false;
      if (t.transferId && memberIds.has(t.transferId.toString())) return false;
      return true;
    })
    .map(t => {
      const isWire = t.category === 'wire' || t.externalTransferId;
      const isCrypto = t.category === 'crypto' || t.cryptoCashoutId;
      const isCredit = t.type === 'credit';
      return {
        kind: isWire ? 'wire' : isCrypto ? 'crypto' : 'member',
        id: 'gtx_' + (t.id || t._id || Math.random()),
        amount: t.amount,
        currency: t.currency || 'USD',
        status: t.status || 'completed',
        requirement: null,
        createdAt: t.createdAt,
        title: t.merchant || (isCredit ? 'Account Deposit' : 'Account Transfer'),
        subtitle: t.note || (isCredit ? 'Funds Credited' : 'Funds Debited'),
        icon: isWire ? Globe2 : isCrypto ? Bitcoin : isCredit ? ArrowDownLeft : ArrowUpRight,
        iconColor: isWire ? 'purple' : isCrypto ? 'gold' : isCredit ? 'green' : 'navy',
        link: t.externalTransferId ? `/dashboard/wires/${t.externalTransferId}` : (isWire ? `/dashboard/wires/${t.id || t._id}` : null),
      };
    });

  const allItems = [...wireItems, ...cryptoItems, ...memberItems, ...fallbackItems].sort((a, b) => {
    const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
    const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
    return (isNaN(timeB) ? 0 : timeB) - (isNaN(timeA) ? 0 : timeA);
  });

  const items = tab === 'all' ? allItems
    : tab === 'wires' ? allItems.filter(i => i.kind === 'wire')
    : tab === 'crypto' ? allItems.filter(i => i.kind === 'crypto')
    : allItems.filter(i => i.kind === 'member');

  return (
    <div className="max-w-3xl mx-auto px-1 pb-12">
      <div className="flex items-center gap-3 mb-6">
        <HistoryIcon className="w-5 h-5 text-gold" />
        <h1 className="text-navy text-2xl sm:text-3xl font-semibold tracking-tight">History</h1>
      </div>

      <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
        {[
          { id: 'all', label: 'All' },
          { id: 'wires', label: 'Bank Wires' },
          { id: 'crypto', label: 'Crypto' },
          { id: 'members', label: 'Members' },
        ].map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 text-[10px] font-bold tracking-[0.2em] uppercase rounded-full transition-colors flex-shrink-0 ${
              tab === t.id ? 'bg-navy text-cream' : 'bg-navy/5 text-navy/60 hover:bg-navy/10'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="w-6 h-6 text-gold animate-spin" />
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-navy/15 rounded-xl">
          <HistoryIcon className="w-10 h-10 text-navy/20 mx-auto mb-3" />
          <p className="text-navy/50 text-sm">No {tab === 'all' ? '' : tab + ' '}transfers found</p>
        </div>
      ) : (
        <div className="space-y-2">
          {items.map(i => {
            const meta = statusMeta(i.status, i.requirement);
            const StatusIcon = meta.icon;
            const symbol = CURRENCY_SYMBOLS[i.currency] || i.currency + ' ';
            const Row = (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className="bg-white border border-navy/10 hover:border-navy/20 rounded-xl p-4 flex items-center gap-3 transition-colors"
              >
                <div className={`w-11 h-11 rounded-lg border flex items-center justify-center flex-shrink-0 ${iconBg[i.iconColor] || iconBg.navy}`}>
                  {(() => { const Icon = i.icon; return <Icon className="w-5 h-5" />; })()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-navy font-semibold text-sm truncate">{i.title}</p>
                  <p className="text-navy/50 text-[11px] truncate mt-0.5">{i.subtitle}</p>
                  <div className="mt-1.5 flex items-center gap-1.5">
                    <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 text-[9px] font-bold tracking-wider uppercase border rounded ${colorClasses[meta.color] || colorClasses.gray}`}>
                      <StatusIcon className="w-2.5 h-2.5" />
                      {meta.label}
                    </span>
                    <span className="text-navy/40 text-[10px]">
                      {i.createdAt ? new Date(i.createdAt).toLocaleDateString() : ''}
                    </span>
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-navy font-bold text-sm">{symbol}{fmt(i.amount)}</p>
                  <ChevronRight className="w-4 h-4 text-navy/30 ml-auto mt-1 group-hover:text-navy transition-colors" />
                </div>
              </motion.div>
            );
            return i.link
              ? <Link key={i.id} to={i.link} className="block group">{Row}</Link>
              : (
                <div
                  key={i.id}
                  onClick={() => setSelectedItem(i)}
                  className="cursor-pointer group"
                >
                  {Row}
                </div>
              );
          })}
        </div>
      )}

      {/* Transaction Detail Modal */}
      {selectedItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy/60 backdrop-blur-sm"
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="bg-white border border-navy/15 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-5 border-b border-navy/10 flex items-center justify-between bg-navy/5">
              <div className="flex items-center gap-2">
                <HistoryIcon className="w-5 h-5 text-gold" />
                <h3 className="font-semibold text-navy text-base">Transaction Detail</h3>
              </div>
              <button
                onClick={() => setSelectedItem(null)}
                className="p-1 rounded-lg text-navy/40 hover:text-navy hover:bg-navy/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-navy">
              <div className="text-center py-4 bg-navy/5 rounded-xl border border-navy/10">
                <p className="text-[11px] text-navy/50 font-bold tracking-wider uppercase mb-1">Amount</p>
                <p className="text-3xl font-extrabold font-mono text-navy">
                  {(CURRENCY_SYMBOLS[selectedItem.currency] || selectedItem.currency + ' ')}{fmt(selectedItem.amount)}
                </p>
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between items-center py-2 border-b border-navy/10">
                  <span className="text-navy/60">Title</span>
                  <span className="font-semibold text-navy">{selectedItem.title}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-navy/10">
                  <span className="text-navy/60">Details</span>
                  <span className="text-navy/80 text-xs">{selectedItem.subtitle}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-navy/10">
                  <span className="text-navy/60">Category</span>
                  <span className="font-semibold text-navy uppercase text-xs tracking-wider">{selectedItem.kind}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-navy/10">
                  <span className="text-navy/60">Date</span>
                  <span className="text-navy/80 text-xs font-mono">
                    {selectedItem.createdAt ? new Date(selectedItem.createdAt).toLocaleString() : 'N/A'}
                  </span>
                </div>
              </div>
            </div>

            <div className="p-4 bg-navy/5 border-t border-navy/10">
              <button
                onClick={() => setSelectedItem(null)}
                className="w-full py-2.5 bg-navy text-cream font-bold text-xs rounded-xl hover:bg-navy/90 transition-colors"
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
