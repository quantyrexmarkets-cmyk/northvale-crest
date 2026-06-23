import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Users, ShieldCheck, Globe2, Bitcoin, Wallet, HandCoins,
  TrendingUp, Activity, ArrowRight, Loader2
} from 'lucide-react';
import { admin } from '../../lib/api';

const StatCard = ({ label, value, icon: Icon, color = 'gold', sublabel, link }) => {
  const colorMap = {
    gold:  'from-gold/20 to-gold/5 border-gold/20 text-gold',
    green: 'from-green-500/15 to-green-500/5 border-green-500/20 text-green-400',
    red:   'from-red-500/15 to-red-500/5 border-red-500/20 text-red-400',
    blue:  'from-blue-500/15 to-blue-500/5 border-blue-500/20 text-blue-400',
    purple:'from-purple-500/15 to-purple-500/5 border-purple-500/20 text-purple-400',
  };
  const Wrapper = link ? Link : 'div';
  const props = link ? { to: link } : {};
  return (
    <Wrapper {...props}
      className={`block bg-gradient-to-br ${colorMap[color]} border rounded-xl p-5 transition-all ${link ? 'hover:scale-[1.02] cursor-pointer' : ''}`}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-cream/40 text-[10px] tracking-[0.25em] uppercase font-bold">{label}</p>
          <p className="text-cream text-2xl font-bold mt-2 tracking-tight">{value}</p>
          {sublabel && <p className="text-cream/40 text-[11px] mt-1">{sublabel}</p>}
        </div>
        <div className={`w-9 h-9 rounded-lg bg-cream/5 ${colorMap[color].split(' ').pop()} flex items-center justify-center flex-shrink-0`}>
          <Icon className="w-4 h-4" />
        </div>
      </div>
      {link && (
        <div className="flex items-center gap-1 mt-3 text-cream/40 text-[10px] tracking-wider uppercase font-bold">
          View <ArrowRight className="w-3 h-3" />
        </div>
      )}
    </Wrapper>
  );
};

export default function AdminOverview() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    admin.stats().then(setStats).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="w-6 h-6 text-gold animate-spin" />
      </div>
    );
  }

  if (!stats) return null;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-cream text-2xl lg:text-3xl font-bold tracking-tight">Admin Overview</h1>
        <p className="text-cream/50 text-sm mt-1">Real-time view of platform activity</p>
      </div>

      {/* USER STATS */}
      <div>
        <div className="flex items-center gap-3 mb-4">
          <div className="h-px w-8 bg-gold" />
          <p className="text-gold text-[10px] tracking-[0.3em] uppercase font-bold">Users</p>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          <StatCard label="Total Users" value={stats.users.total} icon={Users} color="gold" link="/admin/users" />
          <StatCard label="KYC Pending" value={stats.users.kycPending} icon={ShieldCheck} color="red" sublabel="Requires review" link="/admin/kyc" />
          <StatCard label="KYC Approved" value={stats.users.kycApproved} icon={ShieldCheck} color="green" />
        </div>
      </div>

      {/* QUEUES */}
      <div>
        <div className="flex items-center gap-3 mb-4">
          <div className="h-px w-8 bg-gold" />
          <p className="text-gold text-[10px] tracking-[0.3em] uppercase font-bold">Pending Approvals</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard label="Wires" value={stats.queues.wires} icon={Globe2} color="purple" sublabel="Awaiting review" link="/admin/wires" />
          <StatCard label="Cashouts" value={stats.queues.cashouts} icon={Bitcoin} color="blue" sublabel="Crypto withdrawals" link="/admin/cashouts" />
          <StatCard label="Deposits" value={stats.queues.deposits} icon={Wallet} color="green" sublabel="Awaiting confirmation" link="/admin/deposits" />
        </div>
      </div>

      {/* ACTIVITY */}
      <div>
        <div className="flex items-center gap-3 mb-4">
          <div className="h-px w-8 bg-gold" />
          <p className="text-gold text-[10px] tracking-[0.3em] uppercase font-bold">Activity</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard label="Active Loans" value={stats.loans.active} icon={HandCoins} color="gold" />
          <StatCard label="Confirmed Deposits" value={stats.activity.deposits} icon={TrendingUp} color="green" />
          <StatCard label="Total Transactions" value={stats.activity.transactions} icon={Activity} color="blue" />
        </div>
      </div>
    </div>
  );
}
