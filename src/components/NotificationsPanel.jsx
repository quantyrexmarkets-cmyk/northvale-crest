import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X, Bell, Check, CheckCheck, ArrowUpRight, ArrowDownRight,
  ShieldCheck, AlertCircle, CreditCard, Building2, Wallet, Info
} from 'lucide-react';
import { notifications as notificationsApi } from '../lib/api';

const TYPE_ICONS = {
  deposit: { icon: ArrowDownRight, color: 'text-green-600', bg: 'bg-green-50' },
  withdrawal: { icon: ArrowUpRight, color: 'text-blue-600', bg: 'bg-blue-50' },
  transfer_in: { icon: ArrowDownRight, color: 'text-green-600', bg: 'bg-green-50' },
  transfer_out: { icon: ArrowUpRight, color: 'text-navy', bg: 'bg-navy/[0.04]' },
  kyc: { icon: ShieldCheck, color: 'text-gold', bg: 'bg-gold/10' },
  card: { icon: CreditCard, color: 'text-navy', bg: 'bg-navy/[0.04]' },
  bank: { icon: Building2, color: 'text-navy', bg: 'bg-navy/[0.04]' },
  crypto: { icon: Wallet, color: 'text-orange-600', bg: 'bg-orange-50' },
  security: { icon: AlertCircle, color: 'text-red-600', bg: 'bg-red-50' },
  info: { icon: Info, color: 'text-navy/60', bg: 'bg-navy/[0.04]' },
};

function timeAgo(date) {
  const d = new Date(date);
  const diff = Date.now() - d.getTime();
  const sec = Math.floor(diff / 1000);
  if (sec < 60) return 'just now';
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h ago`;
  const day = Math.floor(hr / 24);
  if (day < 7) return `${day}d ago`;
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export default function NotificationsPanel({ open, onClose, onUpdateCount }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    notificationsApi.list()
      .then(({ notifications }) => setItems(notifications || []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, [open]);

  const unreadCount = items.filter(n => !n.read).length;

  const handleMarkAll = async () => {
    await notificationsApi.markAllRead();
    setItems(prev => prev.map(n => ({ ...n, read: true })));
    onUpdateCount && onUpdateCount(0);
  };

  const handleClickItem = async (n) => {
    if (!n.read) {
      await notificationsApi.markRead(n.id);
      setItems(prev => prev.map(x => x.id === n.id ? { ...x, read: true } : x));
      onUpdateCount && onUpdateCount(Math.max(0, unreadCount - 1));
    }
    if (n.link) onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-navy/40 backdrop-blur-sm"
          />

          {/* Panel */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 280 }}
            className="fixed right-0 top-0 bottom-0 z-50 w-full sm:w-[420px] bg-cream shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="bg-navy text-cream px-6 py-5 flex items-center justify-between flex-shrink-0">
              <div>
                <div className="flex items-center gap-2.5">
                  <Bell className="w-4 h-4 text-gold" />
                  <h2 className="text-sm font-bold tracking-[0.2em] uppercase">Notifications</h2>
                </div>
                <p className="text-cream/40 text-[10px] tracking-wider mt-1">
                  {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'}
                </p>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-cream/10 rounded transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Action bar */}
            {items.length > 0 && unreadCount > 0 && (
              <div className="px-6 py-3 border-b border-navy/10 flex items-center justify-between">
                <p className="text-navy/50 text-[10px] tracking-[0.2em] uppercase font-semibold">
                  Recent
                </p>
                <button
                  onClick={handleMarkAll}
                  className="flex items-center gap-1.5 text-gold hover:text-gold/80 text-[10px] font-bold tracking-[0.15em] uppercase transition-colors"
                >
                  <CheckCheck className="w-3 h-3" />
                  Mark all read
                </button>
              </div>
            )}

            {/* Body */}
            <div className="flex-1 overflow-y-auto">
              {loading && (
                <div className="flex items-center justify-center py-20">
                  <div className="w-8 h-8 border-2 border-gold/30 border-t-gold rounded-full animate-spin" />
                </div>
              )}

              {!loading && items.length === 0 && (
                <div className="flex flex-col items-center justify-center py-20 px-6 text-center">
                  <div className="w-14 h-14 rounded-full bg-navy/[0.04] flex items-center justify-center mb-4">
                    <Bell className="w-6 h-6 text-navy/30" />
                  </div>
                  <p className="text-navy font-bold text-sm">No notifications yet</p>
                  <p className="text-navy/50 text-xs mt-2 leading-relaxed max-w-xs">
                    You'll see updates here about transfers, deposits, security alerts, and account changes.
                  </p>
                </div>
              )}

              {!loading && items.length > 0 && (
                <div className="divide-y divide-navy/5">
                  {items.map((n) => {
                    const meta = TYPE_ICONS[n.type] || TYPE_ICONS.info;
                    const Icon = meta.icon;
                    const Wrapper = n.link ? Link : 'div';
                    const wrapperProps = n.link ? { to: n.link } : {};

                    return (
                      <Wrapper
                        key={n.id}
                        {...wrapperProps}
                        onClick={() => handleClickItem(n)}
                        className={`block px-6 py-4 hover:bg-white transition-colors cursor-pointer ${
                          !n.read ? 'bg-white' : ''
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div className={`w-9 h-9 rounded-full ${meta.bg} flex items-center justify-center flex-shrink-0`}>
                            <Icon className={`w-4 h-4 ${meta.color}`} />
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <p className={`text-sm leading-snug ${!n.read ? 'text-navy font-bold' : 'text-navy/70 font-medium'}`}>
                                {n.title}
                              </p>
                              {!n.read && (
                                <span className="w-2 h-2 rounded-full bg-gold flex-shrink-0 mt-1.5" />
                              )}
                            </div>
                            {n.message && (
                              <p className="text-navy/50 text-xs mt-1 leading-relaxed line-clamp-2">
                                {n.message}
                              </p>
                            )}
                            <p className="text-navy/40 text-[10px] mt-1.5 tracking-wider uppercase font-semibold">
                              {timeAgo(n.createdAt)}
                            </p>
                          </div>
                        </div>
                      </Wrapper>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-navy/10 bg-white flex-shrink-0">
              <p className="text-navy/40 text-[10px] text-center tracking-wider">
                Notifications are kept for 90 days
              </p>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
