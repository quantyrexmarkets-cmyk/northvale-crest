import React from 'react';
import { Bell, Grid3x3, Send, ArrowUpRight, ArrowDownLeft, FileText, HandCoins, MoreHorizontal, ChevronLeft, ChevronRight } from 'lucide-react';

function SignalIcon({ className }) {
  return (
    <svg viewBox="0 0 18 10" className={className} fill="currentColor">
      <rect x="0" y="7" width="3" height="3" rx="0.5" />
      <rect x="4.5" y="5" width="3" height="5" rx="0.5" />
      <rect x="9" y="2.5" width="3" height="7.5" rx="0.5" />
      <rect x="13.5" y="0" width="3" height="10" rx="0.5" />
    </svg>
  );
}
function WifiIcon({ className }) {
  return (
    <svg viewBox="0 0 16 12" className={className} fill="currentColor">
      <path d="M8 1 C3.5 1 0 4.5 0 4.5 L1.5 6 C1.5 6 4.5 3.5 8 3.5 C11.5 3.5 14.5 6 14.5 6 L16 4.5 C16 4.5 12.5 1 8 1 Z" />
      <path d="M8 4.5 C5 4.5 2.5 7 2.5 7 L4 8.5 C4 8.5 5.8 7 8 7 C10.2 7 12 8.5 12 8.5 L13.5 7 C13.5 7 11 4.5 8 4.5 Z" />
      <circle cx="8" cy="10" r="1.3" />
    </svg>
  );
}
function BatteryIcon({ className }) {
  return (
    <svg viewBox="0 0 26 12" className={className}>
      <rect x="0.5" y="0.5" width="22" height="11" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.5"/>
      <rect x="2" y="2" width="19" height="8" rx="1.5" fill="currentColor"/>
      <rect x="23.5" y="3.5" width="2" height="5" rx="1" fill="currentColor" opacity="0.5"/>
    </svg>
  );
}

/* === iPhone 16 Pro — clean titanium, no side buttons === */
function PhoneFrame({ children }) {
  return (
    <div className="relative">
      <div className="relative rounded-[2.8rem] p-[4px]"
           style={{
             background: 'linear-gradient(135deg, #6e7075 0%, #4a4c52 30%, #7a7d83 55%, #515459 80%, #65686d 100%)',
             boxShadow: '0 25px 50px -12px rgba(0,0,0,0.35), inset 0 1px 1px rgba(255,255,255,0.5), inset 0 -1px 1px rgba(0,0,0,0.15)'
           }}>
        <div className="relative bg-black rounded-[2.55rem] p-[3px]">
          <div className="relative bg-cream rounded-[2.4rem] overflow-hidden w-[280px] h-[580px]">
            <div className="absolute top-2 left-1/2 -translate-x-1/2 w-28 h-7 bg-black rounded-full z-30 flex items-center justify-end pr-2">
              <div className="w-2.5 h-2.5 rounded-full bg-[#0a0a14] relative">
                <div className="absolute inset-[1px] rounded-full bg-gradient-to-br from-[#1a2540] to-black">
                  <div className="absolute top-[1px] left-[1px] w-1 h-1 rounded-full bg-blue-400/30" />
                </div>
              </div>
            </div>

            <div className="flex justify-between items-center px-4 pt-3.5 pb-1 text-[11px] font-semibold text-navy relative z-20">
              <span>9:41</span>
              <div className="flex items-center gap-[3px]">
                <SignalIcon className="w-[14px] h-[10px]" />
                <WifiIcon className="w-[13px] h-[10px]" />
                <BatteryIcon className="w-[22px] h-[11px]" />
              </div>
            </div>

            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

function CBLogoMini() {
  return (
    <svg viewBox="0 0 100 100" className="w-7 h-7">
      <circle cx="50" cy="50" r="50" fill="#0a1226" />
      <text x="50" y="50" textAnchor="middle" dominantBaseline="central" fill="#faf8f3" fontFamily="Montserrat, sans-serif" fontWeight="800" fontSize="42" letterSpacing="-2">CB</text>
    </svg>
  );
}

export function DashboardPhone() {
  return (
    <PhoneFrame>
      <div className="px-4 pt-8 pb-4 h-full overflow-hidden">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <button className="w-9 h-9 rounded-full bg-white border border-navy/10 flex items-center justify-center">
              <Grid3x3 size={14} className="text-navy" />
            </button>
            <CBLogoMini />
          </div>
          <button className="w-9 h-9 rounded-full bg-white border border-navy/10 flex items-center justify-center">
            <Bell size={14} className="text-navy" />
          </button>
        </div>

        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="text-[10px] text-navy/60">Hi Alexandra</div>
            <div className="text-base font-bold text-navy">Welcome Back</div>
          </div>
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-gold to-gold-deep flex items-center justify-center text-cream font-bold text-xs">
            AW
          </div>
        </div>

        <div className="relative bg-gradient-to-br from-navy to-navy-soft rounded-2xl p-4 mb-3 overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-gold/10 blur-2xl rounded-full" />
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-gold/5 blur-2xl rounded-full" />
          <div className="relative">
            <div className="flex justify-between items-start mb-2">
              <span className="text-[9px] text-cream/60 uppercase tracking-wider">Account Balance</span>
              <span className="text-[9px] bg-gold/20 text-gold px-2 py-0.5 rounded-full font-semibold">USD $</span>
            </div>
            <div className="text-cream font-bold text-xl mb-3">$142,067<span className="text-gold">.50</span></div>
            <div className="flex items-end justify-between">
              <div>
                <div className="text-[9px] text-cream/50 uppercase">Account No.</div>
                <div className="text-[10px] text-cream font-mono">2050 8243 793</div>
              </div>
              <button className="bg-gold text-navy text-[10px] font-bold px-3 py-1.5 rounded-lg flex items-center gap-1">
                <Send size={10} /> Send
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 mb-4">
          <div className="bg-white rounded-xl p-2.5 border border-navy/5">
            <div className="flex items-center gap-1 mb-1">
              <ArrowDownLeft size={10} className="text-green-600" />
              <span className="text-[9px] text-navy/60">Income</span>
            </div>
            <div className="text-xs font-bold text-navy">$88,067</div>
          </div>
          <div className="bg-white rounded-xl p-2.5 border border-navy/5">
            <div className="flex items-center gap-1 mb-1">
              <ArrowUpRight size={10} className="text-rose-600" />
              <span className="text-[9px] text-navy/60">Expense</span>
            </div>
            <div className="text-xs font-bold text-navy">$68,067</div>
          </div>
        </div>

        <div className="mb-3">
          <div className="text-[10px] font-bold text-navy mb-2">Quick Actions</div>
          <div className="grid grid-cols-4 gap-2">
            {[
              { icon: Send, label: 'Transfer' },
              { icon: FileText, label: 'Pay Bills' },
              { icon: HandCoins, label: 'Get Loan' },
              { icon: MoreHorizontal, label: 'More' },
            ].map((a, i) => {
              const Icon = a.icon;
              return (
                <div key={i} className="flex flex-col items-center gap-1">
                  <div className="w-9 h-9 rounded-full bg-gold/10 flex items-center justify-center">
                    <Icon size={14} className="text-gold-deep" />
                  </div>
                  <span className="text-[8px] text-navy/70">{a.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex justify-between items-center mb-1.5">
          <span className="text-[10px] font-bold text-navy">Transactions</span>
          <span className="text-[9px] text-gold-deep font-semibold">View All</span>
        </div>
        <div className="space-y-1.5">
          {[
            { name: 'Monday Gilbert', type: 'Credit', amt: '+$267' },
            { name: 'Jenny Wilson', type: 'Debit', amt: '-$528' },
          ].map((t, i) => (
            <div key={i} className="flex items-center justify-between bg-white rounded-lg p-2 border border-navy/5">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-gold/20 flex items-center justify-center text-[9px] font-bold text-gold-deep">
                  {t.name.split(' ').map(n=>n[0]).join('')}
                </div>
                <div>
                  <div className="text-[10px] font-semibold text-navy">{t.name}</div>
                  <div className="text-[8px] text-navy/50">{t.type}</div>
                </div>
              </div>
              <span className={`text-[10px] font-bold ${t.amt.startsWith('+') ? 'text-green-600' : 'text-navy/80'}`}>{t.amt}</span>
            </div>
          ))}
        </div>
      </div>
    </PhoneFrame>
  );
}

export function TransactionsPhone() {
  const txs = [
    { name: 'Monday Gilbert', date: 'June 30, 2024', type: 'Credit', amt: '$267', color: 'bg-blue-100 text-blue-700' },
    { name: 'Jenny Wilson', date: 'May 23, 2024', type: 'Debit', amt: '$528', color: 'bg-yellow-100 text-yellow-700' },
    { name: 'Cameron Willson', date: 'Feb 14, 2024', type: 'Credit', amt: '$320', color: 'bg-emerald-100 text-emerald-700' },
    { name: 'Anderson James', date: 'Jan 19, 2024', type: 'Credit', amt: '$634', color: 'bg-purple-100 text-purple-700' },
    { name: 'Daniel Godfrey', date: 'Dec 18, 2023', type: 'Debit', amt: '$134', color: 'bg-rose-100 text-rose-700' },
  ];

  return (
    <PhoneFrame>
      <div className="px-4 pt-8 pb-4 h-full overflow-hidden">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <button className="w-9 h-9 rounded-full bg-white border border-navy/10 flex items-center justify-center">
              <Grid3x3 size={14} className="text-navy" />
            </button>
            <CBLogoMini />
          </div>
          <button className="w-9 h-9 rounded-full bg-white border border-navy/10 flex items-center justify-center">
            <Bell size={14} className="text-navy" />
          </button>
        </div>

        <div className="flex items-center gap-2 mb-4">
          <ChevronLeft size={16} className="text-navy" />
          <span className="text-base font-bold text-navy">Transaction History</span>
        </div>

        <div className="grid grid-cols-3 gap-2 mb-4">
          <button className="bg-gold text-navy text-[10px] font-bold py-1.5 rounded-lg">All</button>
          <button className="bg-white border border-navy/10 text-navy/60 text-[10px] font-semibold py-1.5 rounded-lg">Credit</button>
          <button className="bg-white border border-navy/10 text-navy/60 text-[10px] font-semibold py-1.5 rounded-lg">Debit</button>
        </div>

        <div className="space-y-2 mb-4">
          {txs.map((t, i) => (
            <div key={i} className="flex items-center gap-2 bg-white rounded-lg p-2 border border-navy/5">
              <div className={`w-8 h-8 rounded-full ${t.color} flex items-center justify-center text-[10px] font-bold flex-shrink-0`}>
                {t.name.split(' ').map(n=>n[0]).join('')}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[10px] font-semibold text-navy truncate">{t.name}</div>
                <div className="text-[8px] text-navy/50">{t.date}</div>
              </div>
              <div className="text-right">
                <div className={`text-[8px] font-semibold ${t.type === 'Credit' ? 'text-green-600' : 'text-rose-600'}`}>{t.type}</div>
                <div className="text-[10px] font-bold text-navy">{t.amt}</div>
              </div>
              <span className="text-[8px] text-gold-deep font-semibold">View</span>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-center gap-1.5">
          <button className="w-6 h-6 rounded-full bg-white border border-navy/10 flex items-center justify-center">
            <ChevronLeft size={10} className="text-navy" />
          </button>
          <button className="w-6 h-6 rounded-full bg-gold text-navy text-[10px] font-bold">1</button>
          <button className="w-6 h-6 rounded-full bg-white border border-navy/10 text-navy/60 text-[10px] font-bold">2</button>
          <button className="w-6 h-6 rounded-full bg-white border border-navy/10 text-navy/60 text-[10px]">···</button>
          <button className="w-6 h-6 rounded-full bg-white border border-navy/10 flex items-center justify-center">
            <ChevronRight size={10} className="text-navy" />
          </button>
        </div>
      </div>
    </PhoneFrame>
  );
}
