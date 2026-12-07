import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, Outlet } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard, Users, ShieldCheck, Globe2, Bitcoin, Wallet,
  Megaphone, LogOut, Menu, X, UserCheck, ShieldAlert, Settings, MailWarning } from 'lucide-react';
import { auth, admin as adminApi } from '../../lib/api';

const NAV = [
  { path: '/admin', label: 'Overview', icon: LayoutDashboard },
  { path: '/admin/users', label: 'Users', icon: Users },
  { path: '/admin/kyc', label: 'KYC Queue', icon: ShieldCheck },
  { path: '/admin/pending-approvals', label: 'Pending Approvals', icon: UserCheck },
  { path: '/admin/unverified', label: 'Unverified Users', icon: MailWarning },
  { path: '/admin/wires', label: 'Wires', icon: Globe2 },
  { path: '/admin/cashouts', label: 'Cashouts', icon: Bitcoin },
  { path: '/admin/deposits', label: 'Deposits', icon: Wallet },
  { path: '/admin/broadcast', label: 'Broadcast', icon: Megaphone },
  { path: '/admin/fee-verifications', label: 'Fee Verifications', icon: ShieldAlert },
  { path: '/admin/payment-settings', label: 'Payment Settings', icon: Settings },
];

export default function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [authorized, setAuthorized] = useState(false);
  const [checking, setChecking] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!auth.isLoggedIn()) {
      navigate('/admin/signin');
      return;
    }
    adminApi.stats()
      .then(() => setAuthorized(true))
      .catch((err) => {
        // Not admin → kick to admin sign-in (not user dashboard)
        if (/admin access required/i.test(err?.message || '')) {
          auth.logout(); // clear stale non-admin token
        }
        navigate('/admin/signin');
      })
      .finally(() => setChecking(false));
  }, [navigate]);

  if (checking) {
    return (
      <div className="min-h-screen bg-[#0a1226] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 mx-auto bg-gradient-to-br from-gold to-[#a68420] rounded-full flex items-center justify-center animate-pulse mb-3">
            <span className="text-navy font-black text-sm">NC</span>
          </div>
          <p className="text-cream/40 text-xs tracking-[0.3em] uppercase font-semibold">Verifying access</p>
        </div>
      </div>
    );
  }

  if (!authorized) return null;

  const handleLogout = () => {
    auth.logout();
    navigate('/admin/signin');
  };

  return (
    <div className="min-h-screen bg-[#0a1226] text-cream flex">

      {/* DESKTOP SIDEBAR */}
      <aside className="hidden lg:flex lg:flex-col lg:w-60 bg-[#070d1c] border-r border-cream/5 fixed inset-y-0 left-0 z-30">
        <div className="px-6 py-6 border-b border-cream/5">
          <Link to="/admin" className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-gradient-to-br from-gold to-[#a68420] rounded-full flex items-center justify-center shadow-md shadow-gold/20">
              <span className="text-navy font-black text-xs">NC</span>
            </div>
            <div>
              <p className="text-cream font-bold text-sm leading-none">Northvale Crest</p>
              <p className="text-gold text-[8px] tracking-[0.3em] uppercase mt-1 font-bold">Admin Console</p>
            </div>
          </Link>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          {NAV.map(item => {
            const Icon = item.icon;
            const active = item.path === '/admin'
              ? location.pathname === '/admin'
              : location.pathname.startsWith(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-3 py-2.5 rounded text-xs font-semibold tracking-wide transition-all ${
                  active
                    ? 'bg-gold/15 text-gold border-l-2 border-gold'
                    : 'text-cream/50 hover:text-cream hover:bg-cream/5'
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="px-3 py-4 border-t border-cream/5 space-y-1">
          <Link
            to="/dashboard"
            className="flex items-center gap-3 px-3 py-2.5 rounded text-xs font-semibold tracking-wide text-cream/50 hover:text-cream hover:bg-cream/5 transition-all"
          >
            <LayoutDashboard className="w-4 h-4" />
            User Dashboard
          </Link>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded text-xs font-semibold tracking-wide text-cream/50 hover:text-red-400 hover:bg-red-500/10 transition-all"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* MAIN */}
      <div className="flex-1 lg:ml-60 flex flex-col min-h-screen">
        <header className="bg-[#070d1c] border-b border-cream/5 sticky top-0 z-20">
          <div className="px-4 lg:px-8 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMobileOpen(!mobileOpen)}
                className="lg:hidden p-2 text-cream/60 hover:text-cream hover:bg-cream/5 rounded transition-colors"
              >
                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
              <div>
                <p className="text-cream/40 text-[9px] tracking-[0.3em] uppercase font-bold">Admin Console</p>
                <p className="text-cream font-bold text-sm">
                  {NAV.find(n => n.path === '/admin' ? location.pathname === '/admin' : location.pathname.startsWith(n.path))?.label || 'Admin'}
                </p>
              </div>
            </div>
            <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 bg-green-500/10 border border-green-500/30 text-green-400 text-[10px] font-bold tracking-[0.15em] uppercase rounded">
              <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
              Live
            </span>
          </div>
        </header>

        {mobileOpen && (
          <div className="lg:hidden fixed inset-0 z-40 bg-black/60" onClick={() => setMobileOpen(false)}>
            <motion.div
              initial={{ x: -240 }} animate={{ x: 0 }} exit={{ x: -240 }}
              className="w-64 h-full bg-[#070d1c] border-r border-cream/5 flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-6 py-6 border-b border-cream/5 flex items-center justify-between">
                <Link to="/admin" onClick={() => setMobileOpen(false)} className="flex items-center gap-2.5">
                  <div className="w-9 h-9 bg-gradient-to-br from-gold to-[#a68420] rounded-full flex items-center justify-center">
                    <span className="text-navy font-black text-xs">NC</span>
                  </div>
                  <div>
                    <p className="text-cream font-bold text-sm">Northvale Crest</p>
                    <p className="text-gold text-[8px] tracking-[0.3em] uppercase mt-1 font-bold">Admin</p>
                  </div>
                </Link>
                <button onClick={() => setMobileOpen(false)} className="text-cream/60 p-1">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="flex-1 px-3 py-4 space-y-1">
                {NAV.map(item => {
                  const Icon = item.icon;
                  const active = item.path === '/admin'
                    ? location.pathname === '/admin'
                    : location.pathname.startsWith(item.path);
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded text-xs font-semibold tracking-wide ${
                        active
                          ? 'bg-gold/15 text-gold border-l-2 border-gold'
                          : 'text-cream/50 hover:text-cream hover:bg-cream/5'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
              <div className="px-3 py-4 border-t border-cream/5 space-y-1">
                <Link to="/dashboard" onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-3 px-3 py-2.5 rounded text-xs font-semibold tracking-wide text-cream/50 hover:text-cream hover:bg-cream/5">
                  <LayoutDashboard className="w-4 h-4" /> User Dashboard
                </Link>
                <button onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded text-xs font-semibold tracking-wide text-cream/50 hover:text-red-400 hover:bg-red-500/10">
                  <LogOut className="w-4 h-4" /> Sign Out
                </button>
              </div>
            </motion.div>
          </div>
        )}

        <main className="flex-1 px-4 lg:px-8 py-6 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
