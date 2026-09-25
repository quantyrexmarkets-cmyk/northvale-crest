import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Globe2, Bitcoin, ArrowLeftRight, ChevronRight, Loader2,
  CheckCircle2, Clock, ShieldAlert, XCircle, History as HistoryIcon,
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
      return { label: 'Completed', color: 'green', icon: CheckCircle2 };
    case 'rejected':
    case 'failed':
      return { label: 'Rejected', color: 'red', icon: XCircle };
    default:
      return { label: status || 'Unknown', color: 'gray', icon: Clock };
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
};

export default function DashboardTransferHistory() {
  const [tab, setTab] = useState('all');
  const [wires, setWires] = useState([]);
  const [cashouts, setCashouts] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.allSettled([
      externalTransfers.list(),
      cryptoCashout.list(),
      p2p.recent(),
    ]).then(([w, c, m]) => {
      if (w.status === 'fulfilled') setWires(w.value?.transfers || []);
      if (c.status === 'fulfilled') setCashouts(c.value?.cashouts || []);
      if (m.status === 'fulfilled') setMembers((m.value?.recipients || []).slice(0, 20));
    }).finally(() => setLoading(false));
  }, []);

  const allItems = [
    ...wires.map(w => ({
      kind: 'wire', id: w.id, amount: w.amount, currency: w.currency,
      status: w.status, requirement: w.requirement, createdAt: w.createdAt,
      title: w.bankDetails?.holderName || 'Recipient',
      subtitle: w.bankDetails?.bankName || 'Bank transfer',
      icon: Globe2, iconColor: 'purple',
      link: `/dashboard/wires/${w.id}`,
    })),
    ...cashouts.map(c => ({
      kind: 'crypto', id: c.id, amount: c.amount, currency: c.currency,
      status: c.status, requirement: null, createdAt: c.createdAt,
      title: c.network?.replace('_', ' ') || 'Crypto',
      subtitle: c.walletAddress ? `${c.walletAddress.slice(0, 8)}…${c.walletAddress.slice(-6)}` : '',
      icon: Bitcoin, iconColor: 'gold',
      link: null,
    })),
    ...members.map(m => ({
      kind: 'member', id: m.accountId || String(Math.random()), amount: m.lastAmount || m.amount || 0, currency: m.currency || 'USD',
      status: 'completed', requirement: null, createdAt: m.lastSentAt || m.lastAt || m.createdAt || null,
      title: m.recipientName || 'Member',
      subtitle: m.accountId,
      icon: ArrowLeftRight, iconColor: 'navy',
      link: null,
    })),
  ].sort((a, b) => (new Date(b.createdAt || 0).getTime() || 0) - (new Date(a.createdAt || 0).getTime() || 0));

  const items = tab === 'all' ? allItems
    : tab === 'wires' ? allItems.filter(i => i.kind === 'wire')
    : tab === 'crypto' ? allItems.filter(i => i.kind === 'crypto')
    : allItems.filter(i => i.kind === 'member');

  // Debug: log any bad items so console reveals the culprit
  if (typeof window !== 'undefined') {
    try {
      allItems.forEach((i, idx) => {
        if (!i.kind || i.amount === undefined) console.warn('[History] Bad item at', idx, i);
      });
    } catch (e) { console.error('[History] enumeration failed:', e); }
  }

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
          <p className="text-navy/50 text-sm">No {tab === 'all' ? '' : tab + ' '}transfers yet</p>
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
                <div className={`w-11 h-11 rounded-lg border flex items-center justify-center flex-shrink-0 ${iconBg[i.iconColor]}`}>
                  {(() => { const Icon = i.icon; return <Icon className="w-5 h-5" />; })()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-navy font-semibold text-sm truncate">{i.title}</p>
                  <p className="text-navy/50 text-[11px] truncate mt-0.5">{i.subtitle}</p>
                  <div className="mt-1.5 flex items-center gap-1.5">
                    <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 text-[9px] font-bold tracking-wider uppercase border rounded ${colorClasses[meta.color]}`}>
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
                  {i.link && <ChevronRight className="w-4 h-4 text-navy/30 ml-auto mt-1" />}
                </div>
              </motion.div>
            );
            return i.link
              ? <Link key={i.kind + '_' + i.id} to={i.link} className="block">{Row}</Link>
              : <div key={i.kind + '_' + i.id}>{Row}</div>;
          })}
        </div>
      )}
    </div>
  );
}
