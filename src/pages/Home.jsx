import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Lock, Star, TrendingUp, Globe2, Wallet, Zap, Smartphone, Diamond, Coins, Quote, Apple, PlayCircle, Crown, Timer, Briefcase, Fingerprint, Headset, Banknote, MapPin, Users, Award, Trophy, Medal } from 'lucide-react';
import { DashboardPhone, TransactionsPhone } from '../components/PhoneMockup';
import { motion } from 'framer-motion';

// Reusable animation variants
const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: 'easeOut' } },
};

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.18, delayChildren: 0.1 } },
};

const fadeUpCard = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.25, 0.1, 0.25, 1] } },
};

// Animated counter — counts up when scrolled into view
function Counter({ end, duration = 2000, prefix = '', suffix = '', decimals = 0 }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          // Restart from 0 every time it scrolls into view
          setCount(0);
          const startTime = Date.now();
          const tick = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setCount(end * eased);
            if (progress < 1) requestAnimationFrame(tick);
            else setCount(end);
          };
          requestAnimationFrame(tick);
        }
      },
      { threshold: 0.3 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [end, duration]);

  const display = decimals > 0
    ? count.toFixed(decimals)
    : Math.floor(count).toLocaleString();

  return <span ref={ref}>{prefix}{display}{suffix}</span>;
}

export default function Home() {
  return (
    <div className="overflow-hidden">
      {/* ============ HERO ============ */}
      <section className="relative pt-12 pb-12 px-4 sm:px-6 lg:px-8">
        <div className="mesh-bg" />
        <div className="max-w-7xl mx-auto relative">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl text-navy leading-[1.1] mb-6">
                Online Banking<br/>
                <span className="gold-text">Elevated</span>
              </h1>
              <p className="text-base sm:text-lg text-navy/70 mb-12 leading-relaxed max-w-md">
                Experience effortless access to your finances anytime, anywhere, with complete visibility, security, and control over your assets.
              </p>
              <div className="flex flex-wrap gap-4 mb-8">
                <Link to="/signup" className="bg-navy text-cream px-5 py-3 rounded-lg font-semibold text-sm flex items-center gap-2 hover:bg-navy-soft transition-all shadow-lg shadow-navy/20 hover:shadow-xl hover:-translate-y-0.5">
                  Open Your Account <ArrowRight size={16} />
                </Link>
                <Link to="/signin" className="bg-white text-navy px-5 py-3 rounded-lg font-semibold text-sm border border-navy/10 hover:border-navy/30 transition-all">
                  Sign In
                </Link>
              </div>
              {/* Phones — directly under buttons */}
              <div className="lg:hidden w-full flex justify-center" style={{ overflow: 'visible' }}>
                <div className="flex items-start gap-6" style={{ height: '380px', overflow: 'visible' }}>
                  <div style={{ width: '174px', height: '360px', position: 'relative', overflow: 'visible' }}>
                    <div style={{ transform: 'scale(0.62)', transformOrigin: 'top left', position: 'absolute', top: 0, left: 0, overflow: 'visible' }}>
                      <DashboardPhone />
                    </div>
                  </div>
                  <div style={{ width: '174px', height: '360px', position: 'relative', marginTop: '28px', overflow: 'visible' }}>
                    <div style={{ transform: 'scale(0.62)', transformOrigin: 'top left', position: 'absolute', top: 0, left: 0, overflow: 'visible' }}>
                      <TransactionsPhone />
                    </div>
                  </div>
                </div>
              </div>

              {/* Trust badges — Northvale Crest positioning */}
              <div className="flex flex-wrap gap-6 justify-center lg:justify-start pt-8 mt-12 border-t border-navy/10">
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="w-5 h-5 text-gold" />
                  <div>
                    <div className="text-xs font-bold text-navy">Institutional Security</div>
                    <div className="text-[10px] text-navy/60">Advanced Encryption</div>
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <Globe2 className="w-5 h-5 text-gold" />
                  <div>
                    <div className="text-xs font-bold text-navy">Global Connectivity</div>
                    <div className="text-[10px] text-navy/60">200+ Banking Partners</div>
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <Crown className="w-5 h-5 text-gold fill-gold" />
                  <div>
                    <div className="text-xs font-bold text-navy">Trusted by Clients</div>
                    <div className="text-[10px] text-navy/60">10,000+ Accounts Worldwide</div>
                  </div>
                </div>
              </div>
            </div>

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

      {/* ============ WHY CHOOSE US ============ */}
      <section className="relative py-14 px-4 sm:px-6 lg:px-8 bg-cream">
        {/* Decorative gradient divider */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-px bg-gradient-to-r from-transparent via-gold/40 to-transparent" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-2 h-2 -mt-1 rounded-full bg-gold" />
        <div className="max-w-5xl mx-auto">
          {/* Section header */}
          <motion.div className="mb-14" initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-80px" }} variants={fadeUp}>
            <div className="text-gold-deep text-xs font-bold tracking-[0.3em] mb-4">WHY CHOOSE US</div>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-navy mb-5 leading-tight">
              Discover Banking <span className="gold-text">Made Simple</span>
            </h2>
            <p className="text-navy/65 text-base sm:text-lg leading-relaxed max-w-2xl">
              Discover the unique features that set us apart and make managing your finances simpler, faster, and more secure.
            </p>
          </motion.div>

          {/* Feature cards — stacked, large */}
          <motion.div className="space-y-5" initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-80px" }} variants={stagger}>
            {[
              {
                icon: Lock,
                title: 'Secure Access',
                desc: 'Your data and actions are protected with institutional-grade encryption, biometric authentication, and 24/7 fraud monitoring.',
                iconBg: 'bg-gold/15',
                iconClass: 'text-gold-deep',
                lineClass: 'bg-gold-deep',
              },
              {
                icon: Globe2,
                title: 'Global Access',
                desc: 'Connect 200+ banking partners across 47 jurisdictions. Move funds, hold currencies, and manage accounts from anywhere in the world.',
                iconBg: 'bg-emerald-500/10',
                iconClass: 'text-emerald-600',
                lineClass: 'bg-emerald-500',
              },
              {
                icon: Timer,
                title: 'Instant Operations',
                desc: 'Execute transfers, FX conversions, and portfolio actions in real-time. No delays, no friction — just seamless private banking.',
                iconBg: 'bg-blue-500/10',
                iconClass: 'text-blue-600',
                lineClass: 'bg-blue-500',
              },
              {
                icon: Briefcase,
                title: 'Private Concierge',
                desc: 'Dedicated relationship managers available around the clock. Every request handled with the discretion you deserve.',
                iconBg: 'bg-violet-500/10',
                iconClass: 'text-violet-600',
                lineClass: 'bg-violet-500',
              },
            ].map((f, i) => {
              const Icon = f.icon;
              return (
                <motion.div
                  key={i}
                  variants={fadeUpCard}
                  className="bg-white rounded-2xl p-6 sm:p-8 border border-navy/5 hover:border-gold/20 hover:shadow-xl hover:shadow-navy/5 transition-all group"
                >
                  <div className="flex items-start gap-5 mb-4">
                    <div
                      className={`w-12 h-12 sm:w-14 sm:h-14 rounded-xl flex items-center justify-center flex-shrink-0 transition-all duration-300 group-hover:scale-105 ${f.iconBg}`}
                    >
                      <Icon className={`w-6 h-6 sm:w-7 sm:h-7 ${f.iconClass}`} />
                    </div>
                  </div>
                  <h3 className="font-serif text-xl sm:text-2xl text-navy mb-2">{f.title}</h3>
                  <p className="text-navy/65 text-sm sm:text-base leading-relaxed">{f.desc}</p>
                  <div className={`mt-5 h-0.5 w-10 rounded-full ${f.lineClass}`} />
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* Elegant divider — small CB monogram between sections */}
      <div className="bg-cream flex items-center justify-center gap-3 py-2">
        <div className="w-16 h-px bg-gradient-to-r from-transparent to-gold/40" />
        <svg viewBox="0 0 100 100" className="w-5 h-5">
          <circle cx="50" cy="50" r="50" fill="#c9a227" />
          <text x="50" y="50" textAnchor="middle" dominantBaseline="central" fill="#0a1226" fontFamily="Montserrat, sans-serif" fontWeight="800" fontSize="42" letterSpacing="-2">NC</text>
        </svg>
        <div className="w-16 h-px bg-gradient-to-l from-transparent to-gold/40" />
      </div>

      {/* ============ OUR PROMISE ============ */}
      <section className="pt-4 pb-10 px-4 sm:px-6 lg:px-8 bg-cream">
        <div className="max-w-5xl mx-auto">
          {/* Image — slightly rounded, clean */}
          <img
            src="/images/bank-beyond-boundaries.jpg"
            alt="Northvale Crest — Bank Beyond Boundaries"
            className="w-full h-auto block rounded-xl mb-8"
          />

          {/* Copy below image */}
          <motion.div className="max-w-3xl" initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-80px" }} variants={fadeUp}>
            <div className="text-gold-deep text-xs font-bold tracking-[0.3em] mb-4">
              YOUR WEALTH, OUR PRIORITY
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-navy mb-6 leading-tight">
              Empowering Your Wealth with <span className="gold-text">Private Banking Solutions</span>
            </h2>
            <p className="text-navy/70 text-base sm:text-lg leading-relaxed mb-4">
              At Northvale Crest, we understand that managing significant wealth requires more than software — it requires a partner. That's why we've built the world's most discreet private banking layer, connecting your accounts across 200+ institutions into one unified, intelligent platform.
            </p>
            <p className="text-navy/70 text-base sm:text-lg leading-relaxed">
              Whether you're consolidating multi-jurisdictional holdings, executing complex transfers, or simply seeking peace of mind, our institutional-grade security and 24/7 concierge ensure your wealth is always protected — and always within reach.
            </p>
          </motion.div>
        </div>
      </section>

      {/* ============ FEATURES ============ */}
      <section className="relative pt-24 pb-12 px-4 sm:px-6 lg:px-8 bg-navy overflow-hidden">
        {/* Subtle radial glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-gold/5 blur-[120px] rounded-full pointer-events-none" />

        <div className="max-w-6xl mx-auto relative">

          {/* Section header — left-aligned, editorial */}
          <motion.div className="mb-16 max-w-3xl" initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-80px" }} variants={fadeUp}>
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-px bg-gold" />
              <div className="text-gold text-xs font-bold tracking-[0.3em]">
                WHAT WE OFFER
              </div>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-cream mb-5 leading-[1.15]">
              A full suite of <span className="text-gold">private banking</span> services.
            </h2>
            <p className="text-cream/60 text-base sm:text-lg leading-relaxed">
              Comprehensive private banking solutions, delivered with institutional precision.
            </p>
          </motion.div>

          {/* Editorial grid — numbered, no boxy cards */}
          <motion.div className="grid md:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-12" initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-80px" }} variants={stagger}>
            {[
              { num: '01', icon: Globe2, title: 'Multi-Currency Accounts', desc: 'Hold and transact in 16 major currencies with institutional FX rates and zero hidden spreads.' },
              { num: '02', icon: Diamond, title: 'Wealth Management', desc: 'Bespoke portfolio construction backed by our team of senior strategists and CFA-charterholders.' },
              { num: '03', icon: Zap, title: 'Instant Transfers', desc: 'Move funds globally in seconds via SWIFT, SEPA, FPS, and our private settlement network.' },
              { num: '04', icon: ShieldCheck, title: 'Fortress-Grade Security', desc: 'Biometric authentication, hardware-backed keys, and 24/7 fraud monitoring on every account.' },
              { num: '05', icon: Smartphone, title: 'Premium Mobile App', desc: 'Manage millions from your pocket with a beautifully crafted, lightning-fast experience.' },
              { num: '06', icon: Coins, title: 'Elite Yields', desc: 'Earn up to 4.5% APY on Wealth accounts — among the highest in private banking globally.' },
            ].map((f, i) => {
              const Icon = f.icon;
              return (
                <motion.div key={i} variants={fadeUpCard} className="group relative pl-0 pt-6 border-t border-cream/10 hover:border-gold/40 transition-colors duration-300">

                  {/* Top row — number + icon */}
                  <div className="flex items-start justify-between mb-5">
                    <span className="font-serif text-5xl text-gold/30 group-hover:text-gold/70 transition-colors duration-300 leading-none">
                      {f.num}
                    </span>
                    <Icon className="w-5 h-5 text-cream/40 group-hover:text-gold transition-colors duration-300 mt-2" />
                  </div>

                  <h3 className="font-serif text-xl sm:text-2xl text-cream mb-3 leading-tight">
                    {f.title}
                  </h3>
                  <p className="text-cream/55 text-sm leading-relaxed">
                    {f.desc}
                  </p>
                </motion.div>
              );
            })}
          </motion.div>

          {/* Bottom CTA strip */}
          <div className="mt-12 pt-8 border-t border-cream/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div>
              <div className="text-cream font-serif text-xl sm:text-2xl mb-1">
                Ready to elevate your banking?
              </div>
              <div className="text-cream/50 text-sm">
                Open an account in under 5 minutes.
              </div>
            </div>
            <Link
              to="/signup"
              className="bg-gold text-navy px-6 py-3 rounded-lg font-semibold text-sm flex items-center gap-2 hover:bg-gold-deep transition-all shadow-lg shadow-gold/20"
            >
              Get Started <ArrowRight size={16} />
            </Link>
          </div>

        </div>
      </section>

      {/* ── Elegant dark→light transition divider ── */}
      <div className="relative bg-navy">
        <div className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-b from-navy to-cream pointer-events-none" />
        <div className="relative flex items-center justify-center gap-4 py-5">
          <div className="w-20 sm:w-32 h-px bg-gradient-to-r from-transparent to-gold/50" />
          <svg viewBox="0 0 100 100" className="w-7 h-7 drop-shadow-lg">
            <circle cx="50" cy="50" r="48" fill="#c9a227" stroke="#e0b94a" strokeWidth="2" />
            <text x="50" y="50" textAnchor="middle" dominantBaseline="central" fill="#0a1226" fontFamily="Montserrat, sans-serif" fontWeight="800" fontSize="40" letterSpacing="-2">NC</text>
          </svg>
          <div className="w-20 sm:w-32 h-px bg-gradient-to-l from-transparent to-gold/50" />
        </div>
      </div>

      {/* ============ ANYTIME ANYWHERE ============ */}
      <section className="relative pt-8 pb-10 sm:pt-12 sm:pb-14 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-cream to-white overflow-hidden">
        {/* Soft gold glow background */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-gold/5 blur-[140px] rounded-full pointer-events-none" />

        <div className="max-w-7xl mx-auto relative">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">

            {/* ── LEFT — copy ── */}
            <div className="text-center lg:text-left order-2 lg:order-1">
              <div className="flex items-center gap-3 mb-5 justify-center lg:justify-start">
                <div className="w-10 h-px bg-gold-deep" />
                <div className="text-gold-deep text-xs font-bold tracking-[0.3em]">
                  ANYTIME, ANYWHERE
                </div>
              </div>

              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-navy mb-5 leading-[1.15]">
                Your private bank, <span className="gold-text">always within reach.</span>
              </h2>

              <p className="text-navy/70 text-base sm:text-lg mb-8 leading-relaxed max-w-md mx-auto lg:mx-0">
                Access your accounts, authorise transfers, and reach your relationship manager from anywhere in the world — with the discretion private banking demands.
              </p>

              {/* Inline benefit list */}
              <div className="space-y-3 mb-10 max-w-md mx-auto lg:mx-0">
                {[
                  'Biometric authentication on every login',
                  'Instant transfers, 24 hours a day',
                  'Real-time balances across all your accounts',
                  'Direct line to your relationship manager',
                ].map((f, i) => (
                  <div key={i} className="flex items-start gap-3 text-left">
                    <div className="w-5 h-5 rounded-full bg-gold/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <svg viewBox="0 0 12 12" className="w-3 h-3">
                        <path d="M2 6 L5 9 L10 3" stroke="#a8862a" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </div>
                    <span className="text-sm text-navy/80">{f}</span>
                  </div>
                ))}
              </div>

              <Link
                to="/signup"
                className="inline-flex items-center gap-2 bg-navy text-cream px-6 py-3 rounded-lg font-semibold text-sm hover:bg-navy-soft transition-all shadow-lg shadow-navy/20"
              >
                Open Your Account <ArrowRight size={16} />
              </Link>
            </div>

            {/* ── RIGHT — customer image with floating feature bubbles ── */}
            <div className="relative order-1 lg:order-2 flex justify-center">
              <div className="relative w-full max-w-md">

                {/* Main image */}
                <div className="relative rounded-3xl overflow-hidden shadow-2xl shadow-navy/20">
                  <img
                    src="/images/customer-mobile.jpg"
                    alt="Banking on the go with Northvale Crest"
                    className="w-full h-auto block"
                  />
                  {/* Subtle gradient overlay for premium feel */}
                  <div className="absolute inset-0 bg-gradient-to-t from-navy/20 via-transparent to-transparent pointer-events-none" />
                </div>

                {/* Floating bubble 1 — Face ID (top-left) */}
                <div className="absolute -top-2 -left-2 sm:-top-4 sm:-left-8 bg-white rounded-xl sm:rounded-2xl shadow-lg shadow-navy/15 px-2.5 py-2 sm:px-4 sm:py-3 flex items-center gap-2 sm:gap-3 float-slow z-10">
                  <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-gold/15 flex items-center justify-center flex-shrink-0">
                    <Fingerprint className="w-3.5 h-3.5 sm:w-5 sm:h-5 text-gold-deep" />
                  </div>
                  <div className="leading-tight">
                    <div className="text-[8px] sm:text-[10px] text-navy/50 font-semibold uppercase tracking-wider">Secure</div>
                    <div className="text-xs sm:text-sm font-bold text-navy">ID Login</div>
                  </div>
                </div>

                {/* Floating bubble 2 — Instant Transfer (top-right) */}
                <div className="absolute top-6 -right-2 sm:top-12 sm:-right-8 bg-white rounded-xl sm:rounded-2xl shadow-lg shadow-navy/15 px-2.5 py-2 sm:px-4 sm:py-3 flex items-center gap-2 sm:gap-3 float-right z-10">
                  <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-blue-500/10 flex items-center justify-center flex-shrink-0">
                    <Zap className="w-3.5 h-3.5 sm:w-5 sm:h-5 text-blue-600" />
                  </div>
                  <div className="leading-tight">
                    <div className="text-[8px] sm:text-[10px] text-navy/50 font-semibold uppercase tracking-wider">Instant</div>
                    <div className="text-xs sm:text-sm font-bold text-navy">Global Transfer</div>
                  </div>
                </div>

                {/* Floating bubble 3 — 180+ Countries (bottom-left) */}
                <div className="absolute bottom-12 -left-2 sm:bottom-16 sm:-left-10 bg-white rounded-xl sm:rounded-2xl shadow-lg shadow-navy/15 px-2.5 py-2 sm:px-4 sm:py-3 flex items-center gap-2 sm:gap-3 float-diag z-10">
                  <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-emerald-500/10 flex items-center justify-center flex-shrink-0">
                    <Globe2 className="w-3.5 h-3.5 sm:w-5 sm:h-5 text-emerald-600" />
                  </div>
                  <div className="leading-tight">
                    <div className="text-[8px] sm:text-[10px] text-navy/50 font-semibold uppercase tracking-wider">Worldwide</div>
                    <div className="text-xs sm:text-sm font-bold text-navy">180+ Countries</div>
                  </div>
                </div>

                {/* Floating bubble 4 — 24/7 Concierge (bottom-right) */}
                <div className="absolute -bottom-2 -right-2 sm:-bottom-4 sm:-right-8 bg-white rounded-xl sm:rounded-2xl shadow-lg shadow-navy/15 px-2.5 py-2 sm:px-4 sm:py-3 flex items-center gap-2 sm:gap-3 float-tilt z-10">
                  <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-violet-500/10 flex items-center justify-center flex-shrink-0">
                    <Headset className="w-3.5 h-3.5 sm:w-5 sm:h-5 text-violet-600" />
                  </div>
                  <div className="leading-tight">
                    <div className="text-[8px] sm:text-[10px] text-navy/50 font-semibold uppercase tracking-wider">Always on</div>
                    <div className="text-xs sm:text-sm font-bold text-navy">24/7 Concierge</div>
                  </div>
                </div>

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ============ TESTIMONIALS ============ */}
      <section className="bg-white pt-10 pb-14 sm:pt-12 sm:pb-16 px-4 sm:px-6 lg:px-8 border-y border-navy/5">
        <div className="max-w-6xl mx-auto">

          {/* Header */}
          <motion.div
            className="max-w-2xl mb-8"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            variants={fadeUp}
          >
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-px bg-gold-deep" />
              <div className="text-gold-deep text-xs font-bold tracking-[0.3em]">
                CLIENT VOICES
              </div>
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl text-navy leading-[1.2]">
              Trusted by principals, <span className="gold-text">family offices</span>, and founders worldwide.
            </h2>
          </motion.div>

          {/* Editorial grid — 1 featured + 2 stacked */}
          <motion.div
            className="grid lg:grid-cols-5 gap-6"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            variants={stagger}
          >

            {/* ── Featured testimonial (large, left) ── */}
            <motion.div
              variants={fadeUpCard}
              className="lg:col-span-3 relative bg-gradient-to-br from-navy via-navy-soft to-navy rounded-2xl p-6 sm:p-8 overflow-hidden group border border-gold/15"
            >
              {/* Gold accent corner */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-gold/10 blur-3xl rounded-full pointer-events-none" />

              {/* Giant gold quote mark */}
              <div className="font-serif text-[90px] leading-none text-gold/25 absolute top-1 left-4 select-none pointer-events-none">"</div>

              <div className="relative">
                {/* Stars */}
                <div className="flex gap-1 mb-6">
                  {[...Array(5)].map((_, n) => (
                    <Star key={n} size={13} className="text-gold fill-gold" />
                  ))}
                </div>

                {/* Quote */}
                <p className="text-cream text-base sm:text-lg leading-relaxed mb-6 font-light">
                  Switching to Northvale Crest was the best financial decision I've made in a decade. The concierge team treats every request like it's their only one — and the global reach is unmatched.
                </p>

                {/* Author */}
                <div className="flex items-center gap-4 pt-6 border-t border-cream/10">
                  <img
                    src="/images/alexander-whitmore.jpg"
                    alt="Alexander Whitmore"
                    className="w-11 h-11 rounded-full object-cover border-2 border-gold/40"
                  />
                  <div>
                    <div className="font-semibold text-cream">Alexander Whitmore</div>
                    <div className="text-xs text-cream/60">Founder, Whitmore Capital · London</div>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* ── Right column — 2 stacked smaller testimonials ── */}
            <div className="lg:col-span-2 space-y-6">

              {/* Testimonial 2 */}
              <motion.div
                variants={fadeUpCard}
                className="bg-cream rounded-xl p-5 border border-navy/5 hover:border-gold/30 transition-all"
              >
                <div className="flex gap-1 mb-4">
                  {[...Array(4)].map((_, n) => (
                    <Star key={n} size={13} className="text-gold fill-gold" />
                  ))}
                  <Star size={13} className="text-navy/15 fill-navy/15" />
                </div>
                <p className="text-navy/85 text-sm leading-relaxed mb-5 font-light">
                  "Managing the family office across India, Singapore, and London used to mean three different banks. With Northvale Crest, it's one dashboard — and a relationship manager who actually knows my name."
                </p>
                <div className="flex items-center gap-3 pt-4 border-t border-navy/10">
                  <img
                    src="https://images.unsplash.com/photo-1560250097-0b93528c311a?w=120&h=120&fit=crop&crop=faces&q=80"
                    alt="Arjun Mehta"
                    className="w-10 h-10 rounded-full object-cover"
                  />
                  <div>
                    <div className="font-semibold text-navy text-sm">Arjun Mehta</div>
                    <div className="text-[11px] text-navy/50">Founder, Mehta Family Office · Mumbai</div>
                  </div>
                </div>
              </motion.div>

              {/* Testimonial 3 */}
              <motion.div
                variants={fadeUpCard}
                className="bg-cream rounded-xl p-5 border border-navy/5 hover:border-gold/30 transition-all"
              >
                <div className="flex gap-1 mb-4">
                  {[...Array(4)].map((_, n) => (
                    <Star key={n} size={13} className="text-gold fill-gold" />
                  ))}
                  <Star size={13} className="text-navy/15 fill-navy/15" />
                </div>
                <p className="text-navy/85 text-sm leading-relaxed mb-5 font-light">
                  "The wealth management is genuinely bespoke. They understand legacy planning in a way most banks simply don't."
                </p>
                <div className="flex items-center gap-3 pt-4 border-t border-navy/10">
                  <img
                    src="/images/sophia-laurent.jpg"
                    alt="Sophia Laurent"
                    className="w-10 h-10 rounded-full object-cover object-top"
                  />
                  <div>
                    <div className="font-semibold text-navy text-sm">Sophia Laurent</div>
                    <div className="text-[11px] text-navy/50">Private Investor · Geneva</div>
                  </div>
                </div>
              </motion.div>

            </div>
          </motion.div>

          {/* ── Elegant separator between testimonials and stats ── */}
          <div className="flex items-center justify-center gap-3 mt-10 mb-8">
            <div className="h-px w-16 bg-gradient-to-r from-transparent to-navy/20" />
            <div className="w-1.5 h-1.5 rounded-full bg-gold" />
            <div className="h-px w-16 bg-gradient-to-l from-transparent to-navy/20" />
          </div>

          {/* ── Trust stats — glass cards with animated counters ── */}
          <motion.div
            className="grid grid-cols-1 sm:grid-cols-3 gap-3"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            variants={stagger}
          >
            {/* Card 1 — Private Clients */}
            <motion.div
              variants={fadeUpCard}
              className="relative bg-gradient-to-br from-white to-cream rounded-xl p-4 border border-navy/8 hover:border-gold/40 hover:shadow-lg hover:shadow-navy/5 transition-all duration-300 group overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-gold/5 blur-2xl rounded-full group-hover:bg-gold/10 transition-all" />
              <div className="relative flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-gold/10 flex items-center justify-center flex-shrink-0 group-hover:bg-gold/20 transition-colors">
                  <Users className="w-4 h-4 text-gold-deep" />
                </div>
                <div>
                  <div className="font-serif text-xl sm:text-2xl text-navy leading-none mb-1.5">
                    <Counter end={10000} duration={2200} suffix="" />
                    <span className="text-gold">+</span>
                  </div>
                  <div className="text-[11px] text-navy/55 tracking-[0.15em] uppercase font-bold">Private Clients</div>
                </div>
              </div>
            </motion.div>

            {/* Card 2 — Average Rating */}
            <motion.div
              variants={fadeUpCard}
              className="relative bg-gradient-to-br from-white to-cream rounded-xl p-4 border border-navy/8 hover:border-gold/40 hover:shadow-lg hover:shadow-navy/5 transition-all duration-300 group overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-gold/5 blur-2xl rounded-full group-hover:bg-gold/10 transition-all" />
              <div className="relative flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-gold/10 flex items-center justify-center flex-shrink-0 group-hover:bg-gold/20 transition-colors">
                  <Award className="w-4 h-4 text-gold-deep" />
                </div>
                <div>
                  <div className="font-serif text-xl sm:text-2xl text-navy leading-none mb-1.5">
                    <Counter end={4.9} duration={1800} decimals={1} />
                    <span className="text-gold">★</span>
                  </div>
                  <div className="text-[11px] text-navy/55 tracking-[0.15em] uppercase font-bold">Average Rating</div>
                </div>
              </div>
            </motion.div>

            {/* Card 3 — Assets Managed */}
            <motion.div
              variants={fadeUpCard}
              className="relative bg-gradient-to-br from-white to-cream rounded-xl p-4 border border-navy/8 hover:border-gold/40 hover:shadow-lg hover:shadow-navy/5 transition-all duration-300 group overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-gold/5 blur-2xl rounded-full group-hover:bg-gold/10 transition-all" />
              <div className="relative flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-gold/10 flex items-center justify-center flex-shrink-0 group-hover:bg-gold/20 transition-colors">
                  <TrendingUp className="w-4 h-4 text-gold-deep" />
                </div>
                <div>
                  <div className="font-serif text-xl sm:text-2xl text-navy leading-none mb-1.5">
                    <span className="text-gold">$</span>
                    <Counter end={12} duration={2000} />
                    <span>B</span>
                    <span className="text-gold">+</span>
                  </div>
                  <div className="text-[11px] text-navy/55 tracking-[0.15em] uppercase font-bold">Assets Managed</div>
                </div>
              </div>
            </motion.div>
          </motion.div>

        </div>
      </section>

      {/* ============ TRUST & REGULATION STRIP ============ */}
      <section className="bg-cream pt-12 pb-6 px-4 sm:px-6 lg:px-8 border-t border-navy/8">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-8">
            <div className="text-gold-deep text-[10px] font-bold tracking-[0.3em] uppercase">
              Regulated · Insured · Audited
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { code: 'FCA', label: 'Authorised & Regulated', sub: 'Reg No. 847291' },
              { code: 'FSCS', label: 'Deposit Protection', sub: 'Up to $100,000' },
              { code: 'SOC 2', label: 'Type II Certified', sub: 'Audited Annually' },
              { code: 'ISO 27001', label: 'Information Security', sub: 'Globally Certified' },
            ].map((b, i) => (
              <div
                key={i}
                className="bg-white rounded-xl p-4 border border-navy/8 flex flex-col items-center text-center hover:border-gold/30 transition-colors"
              >
                <div className="font-serif text-lg sm:text-xl text-navy mb-1 tracking-wide">
                  {b.code}
                </div>
                <div className="w-6 h-px bg-gold mb-2" />
                <div className="text-[11px] font-semibold text-navy/75 leading-tight">
                  {b.label}
                </div>
                <div className="text-[10px] text-navy/45 mt-0.5">
                  {b.sub}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ FAQ ============ */}
      <section className="bg-cream pt-8 pb-16 sm:pt-10 sm:pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">

          {/* Header */}
          <motion.div
            className="text-center mb-12"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            variants={fadeUp}
          >
            <div className="flex items-center justify-center gap-3 mb-5">
              <div className="w-10 h-px bg-gold-deep" />
              <div className="text-gold-deep text-xs font-bold tracking-[0.3em]">
                FREQUENTLY ASKED
              </div>
              <div className="w-10 h-px bg-gold-deep" />
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-navy leading-[1.15]">
              Your questions, <span className="gold-text">answered.</span>
            </h2>
            <p className="text-navy/60 text-base sm:text-lg mt-5 max-w-2xl mx-auto">
              Everything you need to know before opening your private banking relationship.
            </p>
          </motion.div>

          {/* FAQ list */}
          <motion.div
            className="space-y-3"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            variants={stagger}
          >
            {[
              {
                q: 'Who is eligible to open a Northvale Crest account?',
                a: 'Northvale Crest serves high-net-worth individuals, family offices, and corporate clients with verifiable assets. Our standard private banking tier begins at $100,000 in initial deposits, with bespoke tiers available for ultra-high-net-worth principals.',
              },
              {
                q: 'How long does it take to open an account?',
                a: 'Most applications are reviewed and approved within 48–72 hours. Our digital onboarding takes under 15 minutes to complete, after which a dedicated relationship manager will contact you to finalise your account setup and discuss your wealth objectives.',
              },
              {
                q: 'Is my money safe with Northvale Crest?',
                a: 'Yes. We are authorised and regulated by the Financial Conduct Authority (FCA), and deposits are protected up to £85,000 under the FSCS scheme. We hold SOC 2 Type II certification and ISO 27001 for information security, with all funds segregated from operational capital.',
              },
              {
                q: 'What fees should I expect?',
                a: 'There are no monthly account fees on our private banking tier. Wire transfers, FX conversions, and wealth management services are charged at institutional rates with full transparency — every fee is disclosed before any transaction is executed.',
              },
              {
                q: 'Can I access my accounts from anywhere in the world?',
                a: 'Absolutely. Our platform is accessible 24/7 from any device with biometric authentication. You can transact in 16 major currencies, send wires to 180+ countries, and reach your relationship manager directly via encrypted chat, email, or phone.',
              },
              {
                q: 'Do I get a dedicated relationship manager?',
                a: 'Yes. Every Northvale Crest client is assigned a named private banker who serves as your primary point of contact for everything — from routine transfers to complex wealth strategies. They are available 24/7 and know your portfolio personally.',
              },
            ].map((item, i) => (
              <motion.details
                key={i}
                variants={fadeUpCard}
                className="group bg-white rounded-md border border-navy/8 hover:border-gold/30 transition-all overflow-hidden"
              >
                <summary className="flex items-center justify-between gap-4 p-5 sm:p-6 cursor-pointer list-none">
                  <div className="flex items-start gap-4 flex-1">
                    <span className="font-serif text-lg text-gold-deep flex-shrink-0 mt-0.5">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <h3 className="text-navy font-semibold text-sm sm:text-base leading-snug pr-4">
                      {item.q}
                    </h3>
                  </div>
                  <div className="w-7 h-7 rounded-full bg-cream flex items-center justify-center flex-shrink-0 group-open:bg-gold transition-colors">
                    <svg
                      className="w-3.5 h-3.5 text-navy group-open:rotate-180 transition-transform duration-300"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </summary>
                <div className="px-5 sm:px-6 pb-5 sm:pb-6 pl-14 sm:pl-16">
                  <div className="text-navy/65 text-sm leading-relaxed">
                    {item.a}
                  </div>
                </div>
              </motion.details>
            ))}
          </motion.div>

          {/* Bottom note */}
          <motion.div
            className="text-center mt-12"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            variants={fadeUp}
          >
            <p className="text-navy/55 text-sm">
              Still have questions?{' '}
              <Link to="/contact" className="text-gold-deep font-semibold hover:underline">
                Speak with our Private Client Desk →
              </Link>
            </p>
          </motion.div>

        </div>
      </section>

      {/* ============ INDUSTRY RECOGNITION ============ */}
      <section className="relative bg-gradient-to-b from-cream via-white to-cream py-16 sm:py-20 px-4 sm:px-6 lg:px-8 border-y border-navy/8 overflow-hidden">
        {/* Subtle gold mesh background */}
        <div className="absolute inset-0 opacity-[0.04] pointer-events-none" style={{
          backgroundImage: 'radial-gradient(circle at 20% 30%, #c9a227 0%, transparent 40%), radial-gradient(circle at 80% 70%, #c9a227 0%, transparent 40%)'
        }} />

        <div className="max-w-6xl mx-auto relative">

          <div className="text-center mb-12">
            <div className="flex items-center justify-center gap-3 mb-4">
              <div className="w-10 h-px bg-gold-deep" />
              <div className="text-gold-deep text-[10px] font-bold tracking-[0.35em] uppercase">
                Industry Recognition
              </div>
              <div className="w-10 h-px bg-gold-deep" />
            </div>
            <h3 className="font-serif text-2xl sm:text-3xl lg:text-4xl text-navy leading-tight">
              Excellence in <span className="gold-text">private banking</span>
            </h3>
            <p className="text-navy/55 text-sm sm:text-base mt-4 max-w-xl mx-auto">
              Honoured by leading institutions for innovation, service, and trust.
            </p>
          </div>

          {/* Premium award cards — dark frame, gold inner glow, pedestal reflection */}
          <motion.div
            className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            variants={stagger}
          >
            {[
              {
                year: '2019',
                title: 'Best Private Banking Platform',
                org: 'Global Finance Awards',
                image: '/images/award-best-platform.png',
                color: '#c9a227',
                rgb: '201,162,39',
              },
              {
                year: '2024',
                title: 'Fintech Innovation of the Year',
                org: 'European Wealth Briefing',
                image: '/images/award-fintech.png',
                color: '#10b981',
                rgb: '16,185,129',
              },
              {
                year: '2012',
                title: 'Top 50 Digital Banks Worldwide',
                org: 'Banking Technology Review',
                image: '/images/award-digital-banks.png',
                color: '#3b82f6',
                rgb: '59,130,246',
              },
              {
                year: '2008',
                title: 'Excellence in Client Service',
                org: 'Private Banker International',
                image: '/images/award-client-service.png',
                color: '#a78bfa',
                rgb: '167,139,250',
              },
            ].map((a, i) => (
              <motion.div
                key={i}
                variants={fadeUpCard}
                className="relative rounded-xl overflow-hidden flex flex-col transition-all duration-500 group cursor-default"
                style={{
                  background: 'linear-gradient(180deg, #1a2547 0%, #131c38 100%)',
                  border: '1px solid rgba(201, 162, 39, 0.18)',
                  boxShadow: `0 4px 20px rgba(10,18,38,0.15), inset 0 1px 0 rgba(${a.rgb},0.08)`,
                }}
              >
                {/* Hover glow overlay */}
                <div
                  className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                  style={{
                    background: `radial-gradient(circle at 50% 30%, rgba(${a.rgb},0.15) 0%, transparent 60%)`,
                    boxShadow: `0 12px 40px rgba(${a.rgb},0.25)`,
                  }}
                />

                {/* Top corner ornament */}
                <div className="absolute top-2 left-2 w-3 h-3 border-t border-l border-gold/30 pointer-events-none z-10" />
                <div className="absolute top-2 right-2 w-3 h-3 border-t border-r border-gold/30 pointer-events-none z-10" />

{/* Trophy stage — with spotlight + reflection */}
                <div
                  className="relative h-40 sm:h-44 flex items-end justify-center pt-6 pb-3 overflow-hidden"
                >
                  {/* Spotlight from above */}
                  <div
                    className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-32 rounded-full opacity-60 blur-2xl pointer-events-none"
                    style={{
                      background: `radial-gradient(circle, rgba(${a.rgb},0.35) 0%, transparent 70%)`,
                    }}
                  />

                  {/* Trophy */}
                  <img
                    src={a.image}
                    alt={a.title}
                    className="h-full w-auto object-contain relative z-10 transition-transform duration-700 group-hover:scale-110 group-hover:-translate-y-1"
                    style={{
                      filter: `drop-shadow(0 8px 12px rgba(0,0,0,0.4)) drop-shadow(0 0 20px rgba(${a.rgb},0.3))`,
                    }}
                  />

                  {/* Pedestal reflection at the bottom */}
                  <div
                    className="absolute bottom-0 left-1/2 -translate-x-1/2 w-24 h-3 rounded-full opacity-50 blur-md"
                    style={{
                      background: `radial-gradient(ellipse, rgba(${a.rgb},0.4) 0%, transparent 70%)`,
                    }}
                  />
                </div>

                {/* Gold hairline divider */}
                <div className="relative px-4 sm:px-5">
                  <div className="h-px w-full" style={{ background: `linear-gradient(90deg, transparent, rgba(${a.rgb},0.4), transparent)` }} />
                </div>

                {/* Card content — dark, premium */}
                <div className="relative p-4 sm:p-5 flex-1 flex flex-col z-10">
                  <h4 className="font-serif text-sm sm:text-base text-cream leading-tight mb-3 tracking-wide">
                    {a.title}
                  </h4>

                  <div className="mt-auto pt-3 flex items-center gap-2">
                    <div
                      className="w-1 h-1 rounded-full flex-shrink-0"
                      style={{ background: a.color }}
                    />
                    <div className="text-[10px] sm:text-[11px] text-cream/55 font-medium leading-tight tracking-wide uppercase">
                      {a.org}
                    </div>
                  </div>
                </div>

                {/* Bottom corner ornaments */}
                <div className="absolute bottom-2 left-2 w-3 h-3 border-b border-l border-gold/30 pointer-events-none z-10" />
                <div className="absolute bottom-2 right-2 w-3 h-3 border-b border-r border-gold/30 pointer-events-none z-10" />
              </motion.div>
            ))}
          </motion.div>

        </div>
      </section>

      {/* ============ FINAL CTA STRIP ============ */}
      <section className="bg-cream py-12 sm:py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="relative bg-gradient-to-br from-navy via-navy-soft to-navy rounded-2xl py-14 sm:py-16 px-6 sm:px-10 lg:px-16 overflow-hidden border border-gold/15 shadow-2xl shadow-navy/20">
            {/* Soft gold glow accents */}
            <div className="absolute top-0 right-0 w-96 h-96 bg-gold/10 blur-[120px] rounded-full pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-96 h-96 bg-gold/5 blur-[120px] rounded-full pointer-events-none" />

            <div className="max-w-3xl mx-auto relative">
          <motion.div
            className="text-center"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            variants={fadeUp}
          >
            {/* Eyebrow */}
            <div className="flex items-center justify-center gap-3 mb-6">
              <div className="w-10 h-px bg-gold" />
              <div className="text-gold text-xs font-bold tracking-[0.3em]">
                READY WHEN YOU ARE
              </div>
              <div className="w-10 h-px bg-gold" />
            </div>

            {/* Headline */}
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-cream mb-5 leading-[1.15] max-w-3xl mx-auto">
              Private banking, on your terms.
            </h2>

            <p className="text-cream/65 text-base sm:text-lg mb-10 max-w-xl mx-auto leading-relaxed">
              Open your account in minutes — or speak with a private banker first. Either way, your wealth deserves more.
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row gap-3 justify-center mb-10">
              <Link
                to="/signup"
                className="bg-gold text-navy px-7 py-3.5 rounded-lg font-semibold text-sm flex items-center justify-center gap-2 hover:bg-gold-deep transition-all shadow-lg shadow-gold/20"
              >
                Open Your Account <ArrowRight size={16} />
              </Link>
              <Link
                to="/contact"
                className="text-cream border border-cream/25 px-7 py-3.5 rounded-lg font-semibold text-sm flex items-center justify-center gap-2 hover:bg-cream/5 hover:border-gold/40 transition-all"
              >
                Speak to a Private Banker
              </Link>
            </div>

            {/* Quick trust line */}
            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-cream/50 text-xs">
              <div className="flex items-center gap-2">
                <Lock className="w-3.5 h-3.5 text-gold" />
                <span>Bank-grade encryption</span>
              </div>
              <div className="hidden sm:block w-1 h-1 rounded-full bg-cream/20" />
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-gold" />
                <span>FCA regulated</span>
              </div>
              <div className="hidden sm:block w-1 h-1 rounded-full bg-cream/20" />
              <div className="flex items-center gap-2">
                <Timer className="w-3.5 h-3.5 text-gold" />
                <span>15-minute application</span>
              </div>
            </div>
          </motion.div>
          </div>
        </div>
        </div>
      </section>
    </div>
  );
}