import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, EyeOff, Snowflake, ShieldCheck, Copy, Check } from 'lucide-react';
import { auth } from '../lib/api';

export default function DashboardCards() {
  const [user, setUser] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [frozen, setFrozen] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const data = await auth.me();
        console.log('Cards page auth.me response:', data);
        if (data?.user) setUser(data.user);
      } catch (err) {
        console.error('Cards page auth error:', err);
      }
    })();
  }, []);

  const accountId = user?.accountId || user?.account_id || 'CB-XXXX-XXXX-XXXX';
  const segments = accountId.replace('CB-', '').split('-');
  const maskedSegments = showDetails
    ? segments
    : segments.map((s, i) => (i === segments.length - 1 ? s : '••••'));

  const firstName = user?.firstName || user?.first_name || '';
  const lastName = user?.lastName || user?.last_name || '';
  const cardholderName = `${firstName} ${lastName}`.trim().toUpperCase() || 'CARDHOLDER';

  const copyCardNumber = () => {
    navigator.clipboard.writeText(accountId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-[#faf8f3] overflow-x-hidden">
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-[#0a1226] via-[#101d3a] to-[#0a1226] py-16 px-6 overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-[#c9a227]/10 rounded-full blur-3xl pointer-events-none" />
        <div className="max-w-xl mx-auto text-center relative z-10">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl md:text-4xl font-bold text-white leading-tight"
          >
            Your<br />
            <span className="text-[#c9a227]">card.</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-white/60 mt-3 text-sm"
          >
            Virtual debit card linked to your CrownBridge account
          </motion.p>
        </div>
      </section>

      <div className="max-w-xl mx-auto px-6 py-10 space-y-8">
        {/* Virtual Card */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="relative"
        >
          <div className={`relative rounded-2xl overflow-hidden transition-all duration-500 ${frozen ? 'opacity-60 grayscale' : ''}`}>
            <div className="bg-gradient-to-br from-[#0a1226] via-[#14243f] to-[#0a1226] p-6 pb-8 relative overflow-hidden flex flex-col justify-between" style={{ minHeight: '220px' }}>
              <div className="absolute top-0 right-0 w-40 h-40 bg-[#c9a227]/15 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute bottom-0 left-0 w-32 h-32 bg-[#c9a227]/10 rounded-full blur-2xl pointer-events-none" />

              <div className="flex items-center justify-between relative z-10">
                <div>
                  <span className="text-[#c9a227] font-bold text-lg tracking-wider">CROWNBRIDGE</span>
                  <p className="text-white/40 text-[10px] tracking-widest mt-0.5">PRIVATE BANKING</p>
                </div>
                <div className="flex items-center">
                  <div className="w-8 h-8 rounded-full bg-[#c9a227]/80" />
                  <div className="w-8 h-8 rounded-full bg-[#c9a227]/40 -ml-4" />
                </div>
              </div>

              <div className="relative z-10 my-4">
                <div className="w-12 h-9 rounded-md bg-gradient-to-br from-[#c9a227] to-[#a07f1a] flex items-center justify-center">
                  <div className="w-8 h-5 border border-[#0a1226]/30 rounded-sm" />
                </div>
              </div>

              <div className="relative z-10">
                <div className="flex items-center gap-4 font-mono text-xl text-white tracking-widest">
                  {maskedSegments.map((seg, i) => (
                    <span key={i}>{seg}</span>
                  ))}
                </div>
              </div>

              <div className="flex items-end justify-between relative z-10 mt-4">
                <div>
                  <p className="text-white/40 text-[10px] tracking-wider">CARDHOLDER</p>
                  <p className="text-white font-semibold text-sm tracking-wide mt-0.5">{cardholderName}</p>
                </div>
                <div className="text-right">
                  <p className="text-white/40 text-[10px] tracking-wider">VALID THRU</p>
                  <p className="text-white font-semibold text-sm tracking-wide mt-0.5">12/28</p>
                </div>
                <div className="text-right">
                  <p className="text-white/40 text-[10px] tracking-wider">CVV</p>
                  <p className="text-white font-semibold text-sm tracking-wide mt-0.5">
                    {showDetails ? '847' : '•••'}
                  </p>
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
                className="absolute inset-0 flex items-center justify-center rounded-2xl bg-[#0a1226]/40 backdrop-blur-sm"
              >
                <div className="text-center">
                  <Snowflake className="w-10 h-10 text-blue-300 mx-auto mb-2" />
                  <p className="text-white font-semibold text-sm">Card Frozen</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="grid grid-cols-3 gap-3"
        >
          <button
            onClick={() => setShowDetails(!showDetails)}
            className="flex flex-col items-center gap-2 p-4 rounded-xl bg-white border border-[#0a1226]/10 hover:border-[#c9a227]/40 transition-all group"
          >
            <div className="w-10 h-10 rounded-lg bg-[#0a1226]/5 group-hover:bg-[#c9a227]/10 flex items-center justify-center transition-colors">
              {showDetails ? <EyeOff className="w-5 h-5 text-[#0a1226]" /> : <Eye className="w-5 h-5 text-[#0a1226]" />}
            </div>
            <span className="text-xs font-medium text-[#0a1226]">{showDetails ? 'Hide' : 'Show'}</span>
          </button>

          <button
            onClick={() => setFrozen(!frozen)}
            className={`flex flex-col items-center gap-2 p-4 rounded-xl border transition-all group ${frozen ? 'bg-blue-50 border-blue-200' : 'bg-white border-[#0a1226]/10 hover:border-[#c9a227]/40'}`}
          >
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center transition-colors ${frozen ? 'bg-blue-100' : 'bg-[#0a1226]/5 group-hover:bg-[#c9a227]/10'}`}>
              <Snowflake className={`w-5 h-5 ${frozen ? 'text-blue-500' : 'text-[#0a1226]'}`} />
            </div>
            <span className={`text-xs font-medium ${frozen ? 'text-blue-600' : 'text-[#0a1226]'}`}>
              {frozen ? 'Unfreeze' : 'Freeze'}
            </span>
          </button>

          <button
            onClick={copyCardNumber}
            className="flex flex-col items-center gap-2 p-4 rounded-xl bg-white border border-[#0a1226]/10 hover:border-[#c9a227]/40 transition-all group"
          >
            <div className="w-10 h-10 rounded-lg bg-[#0a1226]/5 group-hover:bg-[#c9a227]/10 flex items-center justify-center transition-colors">
              {copied ? <Check className="w-5 h-5 text-green-600" /> : <Copy className="w-5 h-5 text-[#0a1226]" />}
            </div>
            <span className="text-xs font-medium text-[#0a1226]">{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </motion.div>

        {/* Card Details */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="bg-white rounded-xl border border-[#0a1226]/10 divide-y divide-[#0a1226]/5"
        >
          <div className="px-5 py-4 flex items-center justify-between">
            <span className="text-sm text-[#0a1226]/50">Card Type</span>
            <span className="text-sm font-semibold text-[#0a1226]">Virtual Debit</span>
          </div>
          <div className="px-5 py-4 flex items-center justify-between">
            <span className="text-sm text-[#0a1226]/50">Network</span>
            <span className="text-sm font-semibold text-[#0a1226]">Mastercard</span>
          </div>
          <div className="px-5 py-4 flex items-center justify-between">
            <span className="text-sm text-[#0a1226]/50">Daily Limit</span>
            <span className="text-sm font-semibold text-[#0a1226]">50,000.00</span>
          </div>
          <div className="px-5 py-4 flex items-center justify-between">
            <span className="text-sm text-[#0a1226]/50">Linked Account</span>
            <span className="text-sm font-semibold text-[#0a1226] font-mono text-xs">{accountId}</span>
          </div>
          <div className="px-5 py-4 flex items-center justify-between">
            <span className="text-sm text-[#0a1226]/50">Status</span>
            <span className={`text-sm font-semibold flex items-center gap-1.5 ${frozen ? 'text-blue-500' : 'text-green-600'}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${frozen ? 'bg-blue-500' : 'bg-green-500'}`} />
              {frozen ? 'Frozen' : 'Active'}
            </span>
          </div>
        </motion.div>

        {/* Security note */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45 }}
          className="flex items-start gap-3 bg-[#0a1226]/[0.03] rounded-xl p-5"
        >
          <ShieldCheck className="w-5 h-5 text-[#c9a227] mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-sm font-semibold text-[#0a1226]">Protected by CrownBridge</p>
            <p className="text-xs text-[#0a1226]/50 mt-1 leading-relaxed">
              Your virtual card is secured with real-time fraud monitoring, instant freeze capability, and end-to-end encryption.
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
