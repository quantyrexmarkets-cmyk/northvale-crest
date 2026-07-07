import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Loader2, ChevronRight, AlertCircle } from 'lucide-react';
import { admin } from '../../lib/api';

const fmt = (n) => Number(n || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const KYC_BADGE = {
  approved: 'bg-green-500/15 text-green-400 border-green-500/30',
  pending: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  submitted: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  rejected: 'bg-red-500/15 text-red-400 border-red-500/30',
  not_submitted: 'bg-cream/5 text-cream/40 border-cream/10',
};

const KYC_LABEL = {
  approved: 'Approved',
  pending: 'Under Review',
  submitted: 'Under Review',
  rejected: 'Rejected',
  not_submitted: 'Not Submitted',
};

const STATUS_BADGE = {
  active: 'bg-green-500/15 text-green-400 border-green-500/30',
  pending_approval: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  unverified: 'bg-orange-500/15 text-orange-400 border-orange-500/30',
  suspended: 'bg-red-500/15 text-red-400 border-red-500/30',
  rejected: 'bg-red-700/20 text-red-500 border-red-700/40',
};

const STATUS_LABEL = {
  active: 'Active',
  pending_approval: 'Pending Approval',
  unverified: 'Unverified',
  suspended: 'Suspended',
  rejected: 'Rejected',
};

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => {
      setLoading(true);
      admin.users(q).then(({ users }) => setUsers(users || [])).catch(() => {}).finally(() => setLoading(false));
    }, 250);
    return () => clearTimeout(t);
  }, [q]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-cream text-2xl lg:text-3xl font-bold tracking-tight">Users</h1>
        <p className="text-cream/50 text-sm mt-1">{users.length} {users.length === 1 ? 'member' : 'members'} on the platform</p>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-cream/30" />
        <input
          type="text"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search by name or email..."
          className="w-full bg-[#070d1c] border border-cream/10 focus:border-gold/40 rounded-lg pl-11 pr-4 py-3 text-cream text-sm placeholder-cream/30 focus:outline-none transition-colors"
        />
      </div>

      {/* Table */}
      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-6 h-6 text-gold animate-spin" />
        </div>
      ) : users.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-cream/40 text-sm">No users found</p>
        </div>
      ) : (
        <div className="space-y-2">
          {users.map((u) => (
            <Link
              key={u.id}
              to={`/admin/users/${u.id}`}
              className="block bg-[#070d1c] border border-cream/5 hover:border-gold/30 rounded-lg p-4 transition-all"
            >
              <div className="flex items-center gap-4">
                {/* Avatar */}
                <div className="w-10 h-10 rounded-full bg-gold/15 border border-gold/30 flex items-center justify-center font-bold text-xs text-gold flex-shrink-0">
                  {((u.firstName || '?')[0] + (u.lastName || '')[0]).toUpperCase()}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-cream font-bold text-sm truncate">
                      {u.firstName} {u.lastName}
                    </p>
                    {u.role === 'admin' && (
                      <span className="px-1.5 py-0.5 text-[9px] font-bold tracking-wider uppercase bg-gold/20 text-gold rounded">Admin</span>
                    )}
                    {u.pendingFees > 0 && (
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[9px] font-bold tracking-wider uppercase bg-red-500/15 text-red-400 rounded">
                        <AlertCircle className="w-2.5 h-2.5" />
                        {u.pendingFees}
                      </span>
                    )}
                  </div>
                  <p className="text-cream/50 text-xs truncate mt-0.5">{u.email}</p>
                  <div className="flex items-center gap-3 mt-1.5 flex-wrap">
                    <span className="text-cream/40 text-[10px] font-mono tracking-wider">{u.accountId || '—'}</span>
                    <span className="text-cream/30">·</span>
                    <span className="text-cream/40 text-[10px] uppercase tracking-wider">{u.country || '—'}</span>
                    <span className="text-cream/30">·</span>
                    <span className={`px-1.5 py-0.5 text-[9px] font-bold tracking-wider uppercase border rounded ${STATUS_BADGE[u.accountStatus] || STATUS_BADGE.active}`}>
                      {STATUS_LABEL[u.accountStatus] || 'Active'}
                    </span>
                    <span className="text-cream/30">·</span>
                    <span className={`px-1.5 py-0.5 text-[9px] font-bold tracking-wider uppercase border rounded ${KYC_BADGE[u.kycStatus] || KYC_BADGE.not_submitted}`}>
                      KYC: {KYC_LABEL[u.kycStatus] || 'Not Submitted'}
                    </span>
                  </div>
                </div>

                {/* Balance */}
                <div className="hidden sm:block text-right flex-shrink-0">
                  <p className="text-cream/40 text-[9px] uppercase tracking-wider font-bold">Balance</p>
                  <p className="text-gold font-bold text-sm mt-0.5">{u.currency} {fmt(u.balance)}</p>
                </div>

                <ChevronRight className="w-4 h-4 text-cream/30 flex-shrink-0" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
