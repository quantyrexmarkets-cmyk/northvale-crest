import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, EyeOff, Snowflake, ShieldCheck, Copy, Check, Wifi } from 'lucide-react';
import { auth } from '../lib/api';

export default function DashboardCards() {
  const [user, setUser] = useState(null);
  const [account, setAccount] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [frozen, setFrozen] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const data = await auth.me();
        if (data?.user) setUser(data.user);
        if (data?.account) setAccount(data.account);
      } catch (err) {
        console.error(err);
      }
    })();
  }, []);

  const accountId = user?.accountId || 'CB-0000-0000-0000';
  const segments = accountId.replace('CB-', '').split('-');
  const cardNumber = `4532 ${segments[0] || '0000'} ${segments[1] || '0000'} ${segments[2] || '0000'}`;
  const maskedNumber = showDetails
    ? cardNumber
    : `•••• •••• •••• ${segments[2] || '0000'}`;

  const firstName = user?.firstName || '';
  const lastName = user?.lastName || '';
  const cardholderName = `${firstName} ${lastName}`.trim().toUpperCase() || 'CARDHOLDER NAME';

  const account_currency = account?.currency || 'INR';
  const currencySymbol = account_currency === 'INR' ? '₹' : account_currency === 'USD' ? '$' : account_currency === 'EUR' ? '€' : account_currency === 'GBP' ? '£' : '';

  const copyCardNumber = () => {
    navigator.clipboard.writeText(cardNumber.replace(/\s/g, ''));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-cream overflow-x-hidden">
      <div className="max-w-2xl mx-auto px-6 lg:px-12 py-10 lg:py-14 space-y-10">

        {/* Section marker */}
        <div className="flex items-center gap-3">
          <div className="h-px w-8 bg-gold" />
          <p className="text-gold text-[10px] tracking-[0.3em] uppercase font-semibold">Virtual Card</p>
        </div>

        {/* ═══════════ THE CARD ═══════════ */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="relative"
        >
          <div
            className={`relative rounded-2xl overflow-hidden shadow-2xl shadow-navy/40 transition-all duration-500 ${
              frozen ? 'opacity-70' : ''
            }`}
            style={{
              aspectRatio: '1.586 / 1',
              background: 'linear-gradient(135deg, #0a1226 0%, #1a2849 30%, #0d1730 60%, #14243f 100%)',
            }}
          >
            {/* Holographic shine */}
            <div
              className="absolute inset-0 opacity-30 pointer-events-none"
              style={{
                background: 'linear-gradient(105deg, transparent 30%, rgba(255,255,255,0.08) 40%, transparent 50%, rgba(201,162,39,0.05) 60%, transparent 70%)',
              }}
            />
            <div className="absolute -top-20 -right-20 w-60 h-60 bg-gold/20 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-20 -left-20 w-60 h-60 bg-gold/10 rounded-full blur-3xl pointer-events-none" />
            <div
              className="absolute inset-0 opacity-[0.04] pointer-events-none"
              style={{
                backgroundImage: 'repeating-linear-gradient(45deg, #fff 0, #fff 1px, transparent 1px, transparent 6px)',
              }}
            />

            <div className="relative h-full p-6 lg:p-7 flex flex-col justify-between">

              {/* Top */}
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-gold font-bold text-base lg:text-lg tracking-[0.15em]">CROWNBRIDGE</p>
                  <p className="text-white/50 text-[8px] lg:text-[9px] tracking-[0.3em] uppercase font-medium mt-0.5">Private Banking</p>
                </div>
                <Wifi className="w-5 h-5 lg:w-6 lg:h-6 text-white/60 rotate-90" strokeWidth={2} />
              </div>

              {/* Middle */}
              <div className="space-y-4 lg:space-y-5">
                <div
                  className="w-11 h-9 lg:w-12 lg:h-10 rounded-md overflow-hidden"
                  style={{
                    background: 'linear-gradient(135deg, #d4af37 0%, #f4d775 25%, #b8941f 50%, #f4d775 75%, #a07f1a 100%)',
                  }}
                >
                  <div className="w-full h-full grid grid-cols-3 grid-rows-3 gap-[1px] p-1">
                    {[...Array(9)].map((_, i) => (
                      <div key={i} className="bg-navy/40 rounded-[1px]" />
                    ))}
                  </div>
                </div>

                <div className="font-mono text-white text-lg lg:text-2xl tracking-[0.15em] font-medium" style={{ textShadow: '0 1px 2px rgba(0,0,0,0.5)' }}>
                  {maskedNumber}
                </div>
              </div>

              {/* Bottom */}
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-white/40 text-[8px] lg:text-[9px] tracking-[0.25em] uppercase font-semibold">Card Holder</p>
                  <p className="text-white font-semibold text-xs lg:text-sm tracking-wider mt-1" style={{ textShadow: '0 1px 2px rgba(0,0,0,0.5)' }}>
                    {cardholderName}
                  </p>
                </div>

                <div className="flex items-end gap-5 lg:gap-6">
                  <div>
                    <p className="text-white/40 text-[8px] lg:text-[9px] tracking-[0.25em] uppercase font-semibold">Expires</p>
                    <p className="text-white font-semibold text-xs lg:text-sm tracking-wider mt-1">12/28</p>
                  </div>

                  <div className="flex items-center">
                    <div className="w-7 h-7 lg:w-9 lg:h-9 rounded-full bg-[#eb001b] opacity-90" />
                    <div className="w-7 h-7 lg:w-9 lg:h-9 rounded-full bg-[#f79e1b] opacity-90 -ml-3 lg:-ml-4 mix-blend-screen" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <AnimatePresence>
            {frozen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 flex items-center justify-center rounded-2xl bg-blue-900/30 backdrop-blur-[2px]"
              >
                <div className="text-center bg-white/95 px-6 py-4 rounded-xl">
                  <Snowflake className="w-8 h-8 text-blue-500 mx-auto mb-2" />
                  <p className="text-navy font-bold text-sm tracking-wider">CARD FROZEN</p>
                  <p className="text-navy/50 text-[10px] mt-1 tracking-wider uppercase">Tap unfreeze to reactivate</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* ═══════════ ACTIONS ═══════════ */}
        <div className="grid grid-cols-3 gap-3">
          <button
            onClick={() => setShowDetails(!showDetails)}
            className="group flex flex-col items-center gap-2.5 p-5 bg-white border border-navy/10 hover:border-gold/50 hover:bg-gold/[0.02] transition-all"
          >
            <div className="w-11 h-11 rounded-full bg-navy/[0.04] group-hover:bg-gold/10 flex items-center justify-center transition-colors">
              {showDetails ? <EyeOff className="w-4 h-4 text-navy" /> : <Eye className="w-4 h-4 text-navy" />}
            </div>
            <span className="text-[10px] font-bold text-navy tracking-[0.2em] uppercase">
              {showDetails ? 'Hide' : 'Show'}
            </span>
          </button>

          <button
            onClick={() => setFrozen(!frozen)}
            className={`group flex flex-col items-center gap-2.5 p-5 border transition-all ${
              frozen
                ? 'bg-blue-50 border-blue-300'
                : 'bg-white border-navy/10 hover:border-gold/50 hover:bg-gold/[0.02]'
            }`}
          >
            <div className={`w-11 h-11 rounded-full flex items-center justify-center transition-colors ${
              frozen ? 'bg-blue-100' : 'bg-navy/[0.04] group-hover:bg-gold/10'
            }`}>
              <Snowflake className={`w-4 h-4 ${frozen ? 'text-blue-600' : 'text-navy'}`} />
            </div>
            <span className={`text-[10px] font-bold tracking-[0.2em] uppercase ${frozen ? 'text-blue-700' : 'text-navy'}`}>
              {frozen ? 'Unfreeze' : 'Freeze'}
            </span>
          </button>

          <button
            onClick={copyCardNumber}
            className="group flex flex-col items-center gap-2.5 p-5 bg-white border border-navy/10 hover:border-gold/50 hover:bg-gold/[0.02] transition-all"
          >
            <div className="w-11 h-11 rounded-full bg-navy/[0.04] group-hover:bg-gold/10 flex items-center justify-center transition-colors">
              {copied ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4 text-navy" />}
            </div>
            <span className="text-[10px] font-bold text-navy tracking-[0.2em] uppercase">
              {copied ? 'Copied' : 'Copy'}
            </span>
          </button>
        </div>

        {/* ═══════════ CARD DETAILS ═══════════ */}
        <div>
          <div className="flex items-center gap-3 mb-5">
            <div className="h-px w-8 bg-gold" />
            <p className="text-gold text-[10px] tracking-[0.3em] uppercase font-semibold">Card Details</p>
          </div>

          <div className="bg-white border border-navy/10 divide-y divide-navy/5">
            <div className="px-6 py-4 flex items-center justify-between">
              <span className="text-navy/50 text-xs tracking-wide uppercase font-semibold">Type</span>
              <span className="text-navy text-sm font-bold">Virtual Debit</span>
            </div>
            <div className="px-6 py-4 flex items-center justify-between">
              <span className="text-navy/50 text-xs tracking-wide uppercase font-semibold">Network</span>
              <span className="text-navy text-sm font-bold">Mastercard World</span>
            </div>
            <div className="px-6 py-4 flex items-center justify-between">
              <span className="text-navy/50 text-xs tracking-wide uppercase font-semibold">Status</span>
              <span className={`text-sm font-bold flex items-center gap-1.5 ${frozen ? 'text-blue-600' : 'text-green-600'}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${frozen ? 'bg-blue-500' : 'bg-green-500'}`} />
                {frozen ? 'Frozen' : 'Active'}
              </span>
            </div>
            <div className="px-6 py-4 flex items-center justify-between">
              <span className="text-navy/50 text-xs tracking-wide uppercase font-semibold">Daily Limit</span>
              <span className="text-navy text-sm font-bold">{currencySymbol}500,000.00</span>
            </div>
            <div className="px-6 py-4 flex items-center justify-between">
              <span className="text-navy/50 text-xs tracking-wide uppercase font-semibold">Monthly Limit</span>
              <span className="text-navy text-sm font-bold">{currencySymbol}5,000,000.00</span>
            </div>
            <div className="px-6 py-4 flex items-center justify-between">
              <span className="text-navy/50 text-xs tracking-wide uppercase font-semibold">Linked Account</span>
              <span className="text-navy text-xs font-mono font-bold tracking-wider">{accountId}</span>
            </div>
          </div>
        </div>

        {/* ═══════════ SECURITY ═══════════ */}
        <div className="bg-navy/[0.03] border-l-2 border-gold p-6 flex items-start gap-4">
          <ShieldCheck className="w-5 h-5 text-gold flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-navy font-bold text-sm">Protected by CrownBridge Security</p>
            <p className="text-navy/60 text-xs mt-2 leading-relaxed">
              All transactions are protected by 3D Secure authentication, real-time fraud monitoring, and instant freeze capability. Card details are encrypted end-to-end and never stored on merchant servers.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
