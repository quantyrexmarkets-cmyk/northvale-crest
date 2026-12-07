import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation, Outlet } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard, ArrowLeftRight, Wallet, Banknote,
  CreditCard, FileText, User, Bell, Search, LogOut,
  Menu, X, ChevronDown, Copy, Check, Building2, Globe2, Bitcoin, Receipt, HandCoins, History } from 'lucide-react';
import { auth, notifications } from '../lib/api';
import NotificationsPanel from '../components/NotificationsPanel';

const NAV_ITEMS = [
  { path: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { path: '/dashboard/transfers', label: 'Transfers', icon: ArrowLeftRight },
  { path: '/dashboard/send-to-bank', label: 'Send to Bank', icon: Globe2 },
  { path: '/dashboard/transfer-history', label: 'History', icon: History },
  { path: '/dashboard/banks', label: 'Bank Accounts', icon: Building2 },
  { path: '/dashboard/deposits', label: 'Deposits', icon: Wallet },
  { path: '/dashboard/crypto-cashout', label: 'Crypto Cashout', icon: Bitcoin },
  { path: '/dashboard/cards', label: 'Cards', icon: CreditCard },
  { path: '/dashboard/bills', label: 'Pay Bills', icon: Receipt },
  { path: '/dashboard/loans', label: 'Loans', icon: HandCoins },
  { path: '/dashboard/statements', label: 'Statements', icon: FileText },
  { path: '/dashboard/profile', label: 'Profile', icon: User },
];

export default function DashboardLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifOpen, setNotifOpen] = useState(false);

  // Auth guard + load profile
  useEffect(() => {
    const init = async () => {
      if (!auth.isLoggedIn()) {
        navigate('/signin');
        return;
      }

      try {
        const data = await auth.me();
        if (data?.user) {
          // Map backend field names to frontend expectations
          setProfile({
            id: data.user.id,
            first_name: data.user.firstName,
            last_name: data.user.lastName,
            email: data.user.email,
            phone: data.user.phone,
            country: data.user.country,
            role: data.user.role,
            kyc_status: data.user.kycStatus,
            kycStatus: data.user.kycStatus,
            twoFactorEnabled: data.user.twoFactorEnabled === true,
            emailNotifications: data.user.emailNotifications !== false,
            createdAt: data.user.createdAt,
            account_id: data.account?.accountId,
            balance: data.account?.balance ?? 0,
            avatar_url: data.user.avatarUrl || null,
            currency: data.account?.currency,
          });
        }

        const { count } = await notifications.unreadCount();
        setUnreadCount(count || 0);
      } catch (err) {
        console.error('Dashboard init error:', err);
        auth.logout();
        navigate('/signin');
        return;
      }

      setLoading(false);
    };

    init();
  }, [navigate]);

  const handleSignOut = async () => {
    auth.logout();
    navigate('/signin');
  };

  const getInitials = () => {
    if (!profile) return 'NC';
    return ((profile.first_name?.[0] || '') + (profile.last_name?.[0] || '')).toUpperCase() || 'NC';
  };

  const copyAccountId = async () => {
    if (!profile?.account_id) return;
    try {
      await navigator.clipboard.writeText(profile.account_id);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Copy failed:', err);
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 mx-auto bg-gradient-to-br from-gold to-[#a68420] rounded-full flex items-center justify-center animate-pulse">
            <span className="text-navy font-black text-sm">NC</span>
          </div>
          <p className="text-navy/50 text-xs tracking-[0.3em] uppercase font-semibold">Loading your account</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream flex">

      {/* ═══════════ SIDEBAR (desktop) ═══════════ */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 bg-navy text-cream fixed inset-y-0 left-0 z-30">

        {/* Logo */}
        <div className="px-6 py-7 border-b border-cream/10">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-gradient-to-br from-gold to-[#a68420] rounded-full flex items-center justify-center shadow-md shadow-gold/20">
              <span className="text-navy font-black text-xs tracking-tight">NC</span>
            </div>
            <div>
              <p className="text-cream font-bold text-sm leading-none tracking-tight">Northvale Crest<span className="text-gold">Pro</span></p>
              <p className="text-cream/40 text-[8px] tracking-[0.25em] uppercase mt-1 font-semibold">Private Banking</p>
            </div>
          </Link>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-4 py-6 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            const itemClass = isActive
              ? 'flex items-center gap-3 px-4 py-3 text-cream bg-gold/15 border-l-2 border-gold text-sm font-semibold transition-all'
              : 'flex items-center gap-3 px-4 py-3 text-cream/60 hover:text-cream hover:bg-cream/5 border-l-2 border-transparent text-sm font-medium transition-all';
            return (
              <Link key={item.path} to={item.path} className={itemClass}>
                <Icon className="w-4 h-4" />
                <span className="tracking-wide">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Account ID + sign out */}
        <div className="px-4 py-4 border-t border-cream/10 space-y-3">
          <div className="px-4 py-2.5 bg-cream/5 border-l-2 border-gold/40">
            <p className="text-gold text-[9px] tracking-[0.25em] uppercase font-semibold">Account ID</p>
            <p className="text-cream font-mono text-xs font-semibold mt-1 tracking-wider">{profile?.account_id || '—'}</p>
          </div>
          <button
            onClick={handleSignOut}
            className="w-full flex items-center gap-3 px-4 py-2.5 text-cream/60 hover:text-gold text-xs font-semibold tracking-[0.2em] uppercase transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* ═══════════ MAIN CONTENT ═══════════ */}
      <div className="flex-1 lg:ml-64 flex flex-col min-h-screen w-full max-w-full min-w-0 overflow-x-hidden">

        {/* ═══════════ TOP BAR ═══════════ */}
        <header className="bg-white border-b border-navy/10 sticky top-0 z-20 w-full max-w-full min-w-0 overflow-x-hidden">
          <div className="flex items-center justify-between px-4 lg:px-8 py-4">

            {/* Left: mobile menu + greeting */}
            <div className="flex items-center gap-4">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden p-2 text-navy hover:bg-navy/5 rounded transition-colors"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>

              <div className="hidden sm:block">
                <p className="text-navy/50 text-[10px] tracking-[0.25em] uppercase font-semibold">
                  {getGreeting()}
                </p>
                <p className="text-navy font-bold text-sm">
                  {profile?.first_name || 'Welcome'} {profile?.last_name || ''}
                </p>
              </div>
            </div>

            {/* Right: search + bell + profile */}
            <div className="flex items-center gap-3">

              {/* Search (desktop) */}
              <div className="hidden md:flex items-center gap-2 px-4 py-2 bg-navy/[0.03] border border-navy/10 rounded text-navy/50 text-xs w-64">
                <Search className="w-3.5 h-3.5" />
                <input
                  type="text"
                  placeholder="Search transactions..."
                  className="flex-1 bg-transparent border-0 focus:outline-none text-navy placeholder-navy/40"
                />
              </div>

              {/* Notifications */}
              <button onClick={() => setNotifOpen(true)} className="relative p-2.5 text-navy/70 hover:text-gold hover:bg-navy/5 rounded transition-colors">
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-gold text-navy text-[9px] font-bold rounded-full flex items-center justify-center">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {/* Profile dropdown */}
              <div className="relative">
                <button
                  onClick={() => setProfileMenuOpen(!profileMenuOpen)}
                  className="flex items-center gap-2 px-2 py-1.5 hover:bg-navy/5 rounded transition-colors"
                >
                  <div className="w-8 h-8 rounded-full overflow-hidden flex items-center justify-center bg-gradient-to-br from-navy to-[#0d1830] flex-shrink-0">
                    {profile?.avatar_url ? (
                      <img src={profile.avatar_url} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-cream font-bold text-[10px] tracking-wide">{getInitials()}</span>
                    )}
                  </div>
                  <ChevronDown className="w-3 h-3 text-navy/50" />
                </button>

                {profileMenuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-64 bg-white border border-navy/10 shadow-xl py-2 z-30">
                    <div className="px-4 py-3 border-b border-navy/10">
                      <p className="text-navy font-bold text-sm">{profile?.first_name} {profile?.last_name}</p>
                      <p className="text-navy/50 text-xs mt-0.5">{profile?.email}</p>
                      <p className="text-gold font-mono text-[10px] mt-2 tracking-wider font-semibold">{profile?.account_id}</p>
                    </div>
                    <Link to="/dashboard/profile" className="block px-4 py-2.5 text-navy/70 hover:bg-navy/5 hover:text-navy text-xs font-semibold tracking-wide transition-colors">
                      Account Settings
                    </Link>
                    <button
                      onClick={handleSignOut}
                      className="w-full text-left px-4 py-2.5 text-red-600 hover:bg-red-50 text-xs font-semibold tracking-wide transition-colors flex items-center gap-2"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Notifications panel */}
        <NotificationsPanel
          open={notifOpen}
          onClose={() => setNotifOpen(false)}
          onUpdateCount={setUnreadCount}
        />

        {/* Mobile slide-in menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden fixed inset-0 z-40 bg-navy/50" onClick={() => setMobileMenuOpen(false)}>
            <motion.div
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              className="w-72 h-full bg-navy text-cream flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-6 py-7 border-b border-cream/10 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 bg-gradient-to-br from-gold to-[#a68420] rounded-full flex items-center justify-center">
                    <span className="text-navy font-black text-xs">NC</span>
                  </div>
                  <div>
                    <p className="text-cream font-bold text-sm">Northvale Crest<span className="text-gold">Pro</span></p>
                    <p className="text-cream/40 text-[8px] tracking-[0.25em] uppercase mt-1 font-semibold">Private Banking</p>
                  </div>
                </div>
                <button onClick={() => setMobileMenuOpen(false)} className="text-cream/60 p-1">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const isActive = location.pathname === item.path;
                  const itemClass = isActive
                    ? 'flex items-center gap-3 px-4 py-3 text-cream bg-gold/15 border-l-2 border-gold text-sm font-semibold'
                    : 'flex items-center gap-3 px-4 py-3 text-cream/60 hover:text-cream hover:bg-cream/5 border-l-2 border-transparent text-sm font-medium';
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => setMobileMenuOpen(false)}
                      className={itemClass}
                    >
                      <Icon className="w-4 h-4" />
                      <span className="tracking-wide">{item.label}</span>
                    </Link>
                  );
                })}
              </nav>
              <div className="px-4 py-4 border-t border-cream/10">
                <div className="px-4 py-2.5 bg-cream/5 border-l-2 border-gold/40 mb-3">
                  <p className="text-gold text-[9px] tracking-[0.25em] uppercase font-semibold">Account ID</p>
                  <p className="text-cream font-mono text-xs font-semibold mt-1 tracking-wider">{profile?.account_id || '—'}</p>
                </div>
                <button
                  onClick={handleSignOut}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-cream/60 hover:text-gold text-xs font-semibold tracking-[0.2em] uppercase transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign Out
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {/* Page content */}
        <main className="flex-1 w-full max-w-full min-w-0 overflow-x-hidden px-3 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8">
          <Outlet context={{ profile, setProfile }} />
        </main>
      </div>
    </div>
  );
}
