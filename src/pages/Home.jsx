import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Lock, Star, TrendingUp, Globe2, Wallet, Sparkles, Zap, Smartphone, HeadphonesIcon, Diamond, Coins } from 'lucide-react';

export default function Home() {
  return (
    <div className="overflow-hidden">
      {/* ============ HERO ============ */}
      <section className="relative pt-12 pb-24 px-4 sm:px-6 lg:px-8">
        <div className="mesh-bg" />
        <div className="max-w-7xl mx-auto relative">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-full shadow-sm border border-navy/5 mb-6">
                <span className="text-gold text-xs">👑</span>
                <span className="text-[10px] font-bold tracking-[0.2em] text-navy">PRIVATE BANKING</span>
              </div>
              <h1 className="font-serif text-5xl sm:text-6xl lg:text-7xl text-navy leading-[1.05] mb-6">
                Online Banking<br/>
                <span className="gold-text">Elevated.</span>
              </h1>
              <p className="text-lg text-navy/70 mb-8 leading-relaxed max-w-lg">
                Experience effortless access to your finances anytime, anywhere, with complete visibility, security, and control over your assets.
              </p>
              <div className="flex flex-wrap gap-4 mb-10">
                <Link to="/signup" className="bg-navy text-cream px-7 py-4 rounded-xl font-semibold flex items-center gap-2 hover:bg-navy-soft transition-all shadow-xl shadow-navy/20 hover:shadow-2xl hover:-translate-y-0.5">
                  Open Your Account <ArrowRight size={18} />
                </Link>
                <Link to="/signin" className="bg-white text-navy px-7 py-4 rounded-xl font-semibold border border-navy/10 hover:border-navy/30 transition-all">
                  Sign In
                </Link>
              </div>
              <div className="flex flex-wrap gap-6 pt-6 border-t border-navy/10">
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="w-5 h-5 text-gold" />
                  <div>
                    <div className="text-xs font-bold text-navy">FDIC-Style</div>
                    <div className="text-[10px] text-navy/60">Insured</div>
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <Lock className="w-5 h-5 text-gold" />
                  <div>
                    <div className="text-xs font-bold text-navy">Bank-Grade</div>
                    <div className="text-[10px] text-navy/60">Security</div>
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <Star className="w-5 h-5 text-gold fill-gold" />
                  <div>
                    <div className="text-xs font-bold text-navy">4.8+ Rated</div>
                    <div className="text-[10px] text-navy/60">10,000+ clients</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Floating dashboard preview — desktop only */}
            <div className="relative h-[500px] hidden lg:block">
              <div className="absolute top-8 left-0 w-[340px] glass-dark rounded-2xl p-6 float-slow z-20">
                <div className="text-gold/70 text-xs font-semibold tracking-wider mb-2">TOTAL WEALTH</div>
                <div className="text-cream font-serif text-4xl mb-4">£2,847,392<span className="text-gold text-2xl">.50</span></div>
                <div className="flex items-center gap-2 text-gold text-sm">
                  <TrendingUp size={16} />
                  <span>+12.4% this quarter</span>
                </div>
                <div className="mt-6 pt-6 border-t border-gold/20 flex justify-between">
                  <div><div className="text-cream/50 text-[10px] uppercase tracking-wider">Current</div><div className="text-cream font-semibold">£142K</div></div>
                  <div><div className="text-cream/50 text-[10px] uppercase tracking-wider">Savings</div><div className="text-cream font-semibold">£890K</div></div>
                  <div><div className="text-cream/50 text-[10px] uppercase tracking-wider">Wealth</div><div className="text-gold font-semibold">£1.8M</div></div>
                </div>
              </div>
              <div className="absolute top-0 right-0 w-[220px] glass rounded-2xl p-5 float-med z-10">
                <div className="flex items-center gap-2 mb-3">
                  <Globe2 size={16} className="text-gold-deep" />
                  <span className="text-xs font-bold text-navy">LIVE FX</span>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between"><span className="text-navy/60">GBP/USD</span><span className="font-semibold text-navy">1.2734</span></div>
                  <div className="flex justify-between"><span className="text-navy/60">EUR/USD</span><span className="font-semibold text-navy">1.0892</span></div>
                  <div className="flex justify-between"><span className="text-navy/60">USD/CHF</span><span className="font-semibold text-navy">0.8841</span></div>
                </div>
              </div>
              <div className="absolute bottom-4 right-8 w-[300px] glass rounded-2xl p-5 float-slow z-10">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold text-navy">RECENT ACTIVITY</span>
                  <Wallet size={16} className="text-gold-deep" />
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div><div className="text-sm font-semibold text-navy">Wire to Geneva</div><div className="text-[10px] text-navy/50">2h ago</div></div>
                    <span className="text-navy/80 text-sm font-semibold">−£12,400</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div><div className="text-sm font-semibold text-navy">Dividend payout</div><div className="text-[10px] text-navy/50">Yesterday</div></div>
                    <span className="text-gold-deep text-sm font-semibold">+£8,920</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============ STATS BAR ============ */}
      <section className="bg-navy text-cream py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
          <div>
            <div className="font-serif text-4xl lg:text-5xl text-gold mb-2">$4.2B</div>
            <div className="text-cream/60 text-xs uppercase tracking-widest">Assets Managed</div>
          </div>
          <div>
            <div className="font-serif text-4xl lg:text-5xl text-gold mb-2">10K+</div>
            <div className="text-cream/60 text-xs uppercase tracking-widest">Elite Clients</div>
          </div>
          <div>
            <div className="font-serif text-4xl lg:text-5xl text-gold mb-2">16</div>
            <div className="text-cream/60 text-xs uppercase tracking-widest">Currencies</div>
          </div>
          <div>
            <div className="font-serif text-4xl lg:text-5xl text-gold mb-2">24/7</div>
            <div className="text-cream/60 text-xs uppercase tracking-widest">Concierge</div>
          </div>
        </div>
      </section>

      {/* ============ FEATURES ============ */}
      <section className="py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <div className="inline-flex items-center gap-2 text-gold-deep text-xs font-bold tracking-[0.25em] mb-4">
              <Sparkles size={14} /> WHAT WE OFFER
            </div>
            <h2 className="font-serif text-4xl sm:text-5xl text-navy mb-4">
              Built for the <span className="gold-text">discerning</span>
            </h2>
            <p className="text-navy/60 text-lg">
              Every feature engineered to a higher standard, because your time and wealth deserve nothing less.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: Globe2, title: 'Multi-Currency Accounts', desc: 'Hold and transact in 16 major currencies with institutional FX rates and zero hidden spreads.' },
              { icon: Diamond, title: 'Wealth Management', desc: 'Bespoke portfolio construction backed by our team of senior strategists and CFA-charterholders.' },
              { icon: Zap, title: 'Instant Transfers', desc: 'Move funds globally in seconds via SWIFT, SEPA, FPS, and our private settlement network.' },
              { icon: ShieldCheck, title: 'Fortress-Grade Security', desc: 'Biometric authentication, hardware-backed keys, and 24/7 fraud monitoring on every account.' },
              { icon: Smartphone, title: 'Premium Mobile App', desc: 'Manage millions from your pocket with a beautifully crafted, lightning-fast experience.' },
              { icon: Coins, title: 'Elite Yields', desc: 'Earn up to 4.5% APY on Wealth accounts — among the highest in private banking globally.' },
            ].map((f, i) => (
              <div key={i} className="bg-white rounded-2xl p-7 border border-navy/5 hover:border-gold/30 hover:shadow-xl hover:shadow-navy/5 transition-all group">
                <div className="w-12 h-12 bg-navy rounded-xl flex items-center justify-center mb-5 group-hover:bg-gold transition-colors">
                  <f.icon className="w-6 h-6 text-gold group-hover:text-navy transition-colors" />
                </div>
                <h3 className="font-serif text-xl text-navy mb-2">{f.title}</h3>
                <p className="text-navy/60 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
