import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Loader2, ShieldCheck, FileText, ChevronRight } from 'lucide-react';
import { admin } from '../../lib/api';

export default function AdminKyc() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    admin.kycQueue().then(({ items }) => setItems(items || [])).catch(() => {}).finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-cream text-2xl lg:text-3xl font-bold tracking-tight">KYC Queue</h1>
        <p className="text-cream/50 text-sm mt-1">{items.length} pending {items.length === 1 ? 'submission' : 'submissions'}</p>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Loader2 className="w-6 h-6 text-gold animate-spin" /></div>
      ) : items.length === 0 ? (
        <div className="text-center py-20">
          <ShieldCheck className="w-10 h-10 text-cream/20 mx-auto mb-3" />
          <p className="text-cream/40 text-sm">No pending KYC reviews</p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map(item => (
            <Link key={item.id} to={`/admin/users/${item.id}`}
              className="block bg-[#070d1c] border border-cream/10 hover:border-gold/30 rounded-lg p-4 transition-all"
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-amber-500/15 border border-amber-500/30 flex items-center justify-center font-bold text-xs text-amber-400 flex-shrink-0">
                  {(item.name || '?').split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-cream font-bold text-sm">{item.name}</p>
                  <p className="text-cream/50 text-xs truncate">{item.email}</p>
                  <div className="flex items-center gap-3 mt-1.5 text-[10px] text-cream/40 tracking-wider">
                    <span>{item.country}</span>
                    <span>·</span>
                    <span className="flex items-center gap-1"><FileText className="w-2.5 h-2.5" />{item.documents.length} docs</span>
                    <span>·</span>
                    <span>{item.submittedAt ? new Date(item.submittedAt).toLocaleDateString() : '—'}</span>
                  </div>
                </div>
                <span className="px-2 py-0.5 text-[9px] font-bold tracking-wider uppercase bg-amber-500/15 text-amber-400 border border-amber-500/30 rounded">
                  Pending
                </span>
                <ChevronRight className="w-4 h-4 text-cream/30" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
