import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, EyeOff, Snowflake, ShieldCheck, Copy, Check, Wifi, CreditCard, ArrowRight, AlertCircle } from 'lucide-react';

const CURRENCY_SYMBOLS = {
  USD: '$', EUR: '€', GBP: '£', JPY: '¥', INR: '₹', CNY: '¥', HKD: 'HK$',
  SGD: 'S$', AUD: 'A$', CAD: 'C$', AED: 'د.إ', SAR: '﷼', NGN: '₦', ZAR: 'R',
};

const COUNTRY_NAMES = {
  NG: 'Nigeria', IN: 'India', US: 'United States', GB: 'United Kingdom',
  CA: 'Canada', AU: 'Australia', DE: 'Germany', FR: 'France', ES: 'Spain',
  IT: 'Italy', JP: 'Japan', CN: 'China', BR: 'Brazil', MX: 'Mexico',
  ZA: 'South Africa', KE: 'Kenya', GH: 'Ghana', AE: 'United Arab Emirates',
  SA: 'Saudi Arabia', SG: 'Singapore', MY: 'Malaysia', ID: 'Indonesia',
  PH: 'Philippines', TH: 'Thailand', VN: 'Vietnam', PK: 'Pakistan',
  BD: 'Bangladesh', EG: 'Egypt', TR: 'Turkey', RU: 'Russia', UA: 'Ukraine',
  PL: 'Poland', NL: 'Netherlands', BE: 'Belgium', CH: 'Switzerland',
  SE: 'Sweden', NO: 'Norway', DK: 'Denmark', FI: 'Finland', IE: 'Ireland',
  PT: 'Portugal', GR: 'Greece', AT: 'Austria', NZ: 'New Zealand',
};

export default function DashboardCards() {
  const { profile } = useOutletContext();
  const [showDetails, setShowDetails] = useState(false);
  const [frozen, setFrozen] = useState(false);
  const [showFreezeModal, setShowFreezeModal] = useState(false);
  const [confirmText, setConfirmText] = useState('');
  const [freezeLoading, setFreezeLoading] = useState(false);
  const [showPhysicalModal, setShowPhysicalModal] = useState(false);
  const [physicalRequested, setPhysicalRequested] = useState(false);
  const [addressLine1, setAddressLine1] = useState('');
  const [addressLine2, setAddressLine2] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [deliveryPhone, setDeliveryPhone] = useState('');
  const [copied, setCopied] = useState(false);

  const accountId = profile?.account_id || 'CB-0000-0000-0000';
  const segments = accountId.replace('CB-', '').split('-');

  // Build card number from account ID
  // e.g. CB-1234-5678-9012 → 5432 1234 5678 9012
  // Convert account ID segments (which may contain letters) to digits only
  const toDigits = (s) => {
    if (!s) return '0000';
    return s.split('').map(ch => /[0-9]/.test(ch) ? ch : (ch.charCodeAt(0) % 10).toString()).join('').padEnd(4, '0').slice(0, 4);
  };
  const cardNumber = `5432 ${toDigits(segments[0])} ${toDigits(segments[1])} ${toDigits(segments[2])}`;
  const maskedNumber = showDetails
    ? cardNumber
    : `•••• •••• •••• ${toDigits(segments[2])}`;

  const firstName = profile?.first_name || '';
  const lastName = profile?.last_name || '';
  const cardholderName = `${firstName} ${lastName}`.trim().toUpperCase() || 'CARDHOLDER';

  const currency = profile?.currency || 'USD';
  const currencySymbol = CURRENCY_SYMBOLS[currency] || currency + ' ';

  // Generate a deterministic CVV from account ID
  const cvv = String((parseInt(toDigits(segments[2])) % 900 + 100));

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

        {/* ═══════════ THE CARD — PHOTOREALISTIC ═══════════ */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="relative"
          style={{ perspective: '1500px' }}
        >
          <div
            className={`relative rounded-[20px] overflow-hidden transition-all duration-500 ${
              frozen ? 'opacity-75' : ''
            }`}
            style={{
              aspectRatio: '1.586 / 1',
              background: `
                radial-gradient(circle at 20% 0%, #2d3f6b 0%, transparent 50%),
                radial-gradient(circle at 80% 100%, #1a2440 0%, transparent 50%),
                linear-gradient(135deg, #0a1226 0%, #14223f 50%, #0d1730 100%)
              `,
              boxShadow: `
                0 30px 60px -15px rgba(10, 18, 38, 0.6),
                0 18px 36px -18px rgba(10, 18, 38, 0.4),
                inset 0 1px 0 rgba(255, 255, 255, 0.1),
                inset 0 -1px 0 rgba(0, 0, 0, 0.3)
              `,
            }}
          >
            {/* Brushed metal texture */}
            <div
              className="absolute inset-0 opacity-[0.15] pointer-events-none mix-blend-overlay"
              style={{
                backgroundImage: `repeating-linear-gradient(
                  90deg,
                  transparent 0px,
                  rgba(255,255,255,0.03) 1px,
                  transparent 2px,
                  rgba(255,255,255,0.02) 3px
                )`,
              }}
            />

            {/* Diagonal highlight */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background: 'linear-gradient(115deg, transparent 35%, rgba(255,255,255,0.06) 50%, transparent 65%)',
              }}
            />

            {/* Gold glow corners */}
            <div className="absolute -top-32 -right-32 w-80 h-80 bg-gold/15 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-32 -left-32 w-80 h-80 bg-gold/8 rounded-full blur-3xl pointer-events-none" />

            {/* Embossed pattern (subtle world map / wave) */}
            <svg
              className="absolute inset-0 w-full h-full opacity-[0.05] pointer-events-none"
              viewBox="0 0 400 250"
              preserveAspectRatio="xMidYMid slice"
            >
              <defs>
                <pattern id="dots" x="0" y="0" width="8" height="8" patternUnits="userSpaceOnUse">
                  <circle cx="2" cy="2" r="0.5" fill="white" />
                </pattern>
              </defs>
              <rect width="400" height="250" fill="url(#dots)" />
            </svg>

            {/* Curved decorative line */}
            <svg
              className="absolute bottom-0 right-0 w-1/2 h-full opacity-10 pointer-events-none"
              viewBox="0 0 200 250"
              preserveAspectRatio="none"
            >
              <path
                d="M 200 0 Q 50 125, 200 250"
                stroke="url(#gold-gradient)"
                strokeWidth="1"
                fill="none"
              />
              <defs>
                <linearGradient id="gold-gradient" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#c9a227" />
                  <stop offset="100%" stopColor="transparent" />
                </linearGradient>
              </defs>
            </svg>

            {/* Card content */}
            <div className="relative h-full p-5 sm:p-6 lg:p-7 flex flex-col justify-between">

              {/* TOP ROW */}
              <div className="flex items-start justify-between">
                <div>
                  <p
                    className="text-gold font-bold text-sm sm:text-base lg:text-lg tracking-[0.18em]"
                    style={{ textShadow: '0 1px 2px rgba(0,0,0,0.4)' }}
                  >
                    CROWNBRIDGE
                  </p>
                  <p className="text-white/40 text-[7px] sm:text-[8px] lg:text-[9px] tracking-[0.35em] uppercase font-medium mt-0.5">
                    Private Banking
                  </p>
                </div>
                <Wifi className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 text-white/50 rotate-90" strokeWidth={2} />
              </div>

              {/* CHIP + NUMBER */}
              <div className="space-y-4 sm:space-y-5">
                {/* Realistic EMV chip */}
                <div className="relative">
                  <div
                    className="w-10 h-8 sm:w-11 sm:h-9 lg:w-[52px] lg:h-[42px] rounded-[5px] relative overflow-hidden"
                    style={{
                      background: `
                        linear-gradient(135deg,
                          #b8941f 0%,
                          #f4d775 15%,
                          #d4af37 30%,
                          #b8941f 45%,
                          #f4d775 60%,
                          #a07f1a 80%,
                          #8a6d15 100%
                        )
                      `,
                      boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.4), inset 0 -1px 0 rgba(0,0,0,0.3)',
                    }}
                  >
                    {/* Chip contacts pattern */}
                    <div className="absolute inset-1 grid grid-cols-3 grid-rows-3 gap-[1.5px]">
                      <div className="bg-[#8a6d15]/60 rounded-[1px] col-span-3 row-span-1" />
                      <div className="bg-[#8a6d15]/60 rounded-[1px]" />
                      <div className="bg-[#8a6d15]/60 rounded-[1px]" />
                      <div className="bg-[#8a6d15]/60 rounded-[1px]" />
                      <div className="bg-[#8a6d15]/60 rounded-[1px] col-span-3 row-span-1" />
                    </div>
                  </div>
                </div>

                {/* Card number */}
                <div
                  className="font-mono text-white text-base sm:text-lg lg:text-2xl tracking-[0.12em] font-medium"
                  style={{
                    textShadow: '0 1px 3px rgba(0,0,0,0.6), 0 0 1px rgba(255,255,255,0.2)',
                    fontFamily: '"Space Mono", "Roboto Mono", "Menlo", monospace',
                    letterSpacing: '0.15em',
                    fontWeight: 500,
                  }}
                >
                  {maskedNumber}
                </div>
              </div>

              {/* BOTTOM ROW */}
              <div className="flex items-end justify-between">
                <div className="flex items-end gap-4 sm:gap-6">
                  <div>
                    <p className="text-white/40 text-[7px] sm:text-[8px] lg:text-[9px] tracking-[0.25em] uppercase font-semibold">
                      Card Holder
                    </p>
                    <p
                      className="text-white font-semibold text-[11px] sm:text-xs lg:text-sm tracking-wider mt-1"
                      style={{ textShadow: '0 1px 2px rgba(0,0,0,0.5)' }}
                    >
                      {cardholderName}
                    </p>
                  </div>

                  <div>
                    <p className="text-white/40 text-[7px] sm:text-[8px] lg:text-[9px] tracking-[0.25em] uppercase font-semibold">
                      Expires
                    </p>
                    <p
                      className="text-white font-semibold text-[11px] sm:text-xs lg:text-sm tracking-wider mt-1"
                      style={{ textShadow: '0 1px 2px rgba(0,0,0,0.5)' }}
                    >
                      12/28
                    </p>
                  </div>

                  <div>
                    <p className="text-white/40 text-[7px] sm:text-[8px] lg:text-[9px] tracking-[0.25em] uppercase font-semibold">
                      CVV
                    </p>
                    <p
                      className="text-white font-semibold text-[11px] sm:text-xs lg:text-sm tracking-wider mt-1 font-mono"
                      style={{ textShadow: '0 1px 2px rgba(0,0,0,0.5)' }}
                    >
                      {showDetails ? cvv : '•••'}
                    </p>
                  </div>
                </div>

                {/* Mastercard logo */}
                <div className="flex items-center">
                  <div
                    className="w-7 h-7 sm:w-8 sm:h-8 lg:w-10 lg:h-10 rounded-full"
                    style={{
                      background: 'radial-gradient(circle at 30% 30%, #ff5050, #eb001b)',
                      boxShadow: '0 2px 4px rgba(0,0,0,0.3)',
                    }}
                  />
                  <div
                    className="w-7 h-7 sm:w-8 sm:h-8 lg:w-10 lg:h-10 rounded-full -ml-3 sm:-ml-3.5 lg:-ml-4"
                    style={{
                      background: 'radial-gradient(circle at 30% 30%, #ffb74d, #f79e1b)',
                      mixBlendMode: 'multiply',
                      boxShadow: '0 2px 4px rgba(0,0,0,0.3)',
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Frozen overlay */}
          <AnimatePresence>
            {frozen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 flex items-center justify-center rounded-[20px] bg-blue-900/40 backdrop-blur-[3px]"
              >
                <div className="text-center bg-white/95 px-6 py-4 rounded-xl shadow-2xl">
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
            onClick={() => { setShowFreezeModal(true); setConfirmText(''); }}
            className={`group flex flex-col items-center gap-2.5 p-5 border transition-all ${
              frozen ? 'bg-blue-50 border-blue-300' : 'bg-white border-navy/10 hover:border-gold/50 hover:bg-gold/[0.02]'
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
              <span className="text-navy text-sm font-bold">{currencySymbol}50,000.00</span>
            </div>
            <div className="px-6 py-4 flex items-center justify-between">
              <span className="text-navy/50 text-xs tracking-wide uppercase font-semibold">Monthly Limit</span>
              <span className="text-navy text-sm font-bold">{currencySymbol}500,000.00</span>
            </div>
            <div className="px-6 py-4 flex items-center justify-between">
              <span className="text-navy/50 text-xs tracking-wide uppercase font-semibold">Linked Account</span>
              <span className="text-navy text-xs font-mono font-bold tracking-wider">{accountId}</span>
            </div>
          </div>
        </div>

        {/* ═══════════ REQUEST PHYSICAL CARD ═══════════ */}
        <div>
          <div className="flex items-center gap-3 mb-5">
            <div className="h-px w-8 bg-gold" />
            <p className="text-gold text-[10px] tracking-[0.3em] uppercase font-semibold">Physical Card</p>
          </div>

          <div className="relative bg-gradient-to-br from-navy via-[#101d3a] to-navy rounded-xl overflow-hidden">
            <div className="absolute -top-20 -right-20 w-60 h-60 bg-gold/15 rounded-full blur-3xl pointer-events-none" />

            <div className="relative p-6 sm:p-7 flex flex-col sm:flex-row items-start sm:items-center gap-5">
              <div className="w-12 h-12 rounded-full bg-gold/15 border border-gold/30 flex items-center justify-center flex-shrink-0">
                <CreditCard className="w-5 h-5 text-gold" />
              </div>

              <div className="flex-1">
                <h3 className="text-white font-bold text-base">
                  {physicalRequested ? 'Physical Card On The Way' : 'Order a Physical Card'}
                </h3>
                <p className="text-white/50 text-xs mt-1.5 leading-relaxed">
                  {physicalRequested
                    ? 'Your Mastercard World metal card will arrive in 5–7 business days at your registered address.'
                    : 'Premium metal Mastercard delivered to your registered address. One-time issuance fee applies.'}
                </p>
              </div>

              {!physicalRequested && (
                <button
                  onClick={() => setShowPhysicalModal(true)}
                  className="w-full sm:w-auto px-5 py-3 bg-gold text-navy text-[10px] font-bold tracking-[0.2em] uppercase hover:bg-gold/90 transition-colors flex items-center justify-center gap-2"
                >
                  Request <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}

              {physicalRequested && (
                <div className="px-4 py-2 bg-green-500/15 border border-green-500/30 rounded text-green-300 text-[10px] font-bold tracking-[0.2em] uppercase flex items-center gap-2">
                  <Check className="w-3.5 h-3.5" />
                  Requested
                </div>
              )}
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

      {/* ═══════════ FREEZE CONFIRMATION MODAL ═══════════ */}
      <AnimatePresence>
        {showFreezeModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => !freezeLoading && setShowFreezeModal(false)}
            className="fixed inset-0 z-50 bg-navy/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-4"
          >
            <motion.div
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl"
            >
              {/* Header */}
              <div className={`px-6 py-5 ${frozen ? 'bg-green-50 border-b border-green-100' : 'bg-blue-50 border-b border-blue-100'}`}>
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${frozen ? 'bg-green-100' : 'bg-blue-100'}`}>
                    <Snowflake className={`w-5 h-5 ${frozen ? 'text-green-600' : 'text-blue-600'}`} />
                  </div>
                  <div>
                    <h3 className="text-navy font-bold text-base">
                      {frozen ? 'Unfreeze Card' : 'Freeze Card'}
                    </h3>
                    <p className="text-navy/50 text-xs mt-0.5">
                      {frozen ? 'Reactivate transactions' : 'Block all transactions immediately'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Body */}
              <div className="px-6 py-5 space-y-4">
                <div className="bg-navy/[0.03] border-l-2 border-gold p-4">
                  <p className="text-navy/70 text-xs leading-relaxed">
                    {frozen ? (
                      <>Unfreezing will <strong className="text-navy">immediately restore</strong> the ability to spend on this card. Ensure your card has not been compromised.</>
                    ) : (
                      <>Freezing will <strong className="text-navy">block all transactions</strong> on this card — including online, in-store, and recurring payments. You can unfreeze anytime.</>
                    )}
                  </p>
                </div>

                {/* Confirmation input */}
                <div>
                  <label className="text-navy/50 text-[10px] tracking-[0.2em] uppercase font-semibold">
                    Type <span className="text-gold font-bold">{frozen ? 'UNFREEZE' : 'FREEZE'}</span> to confirm
                  </label>
                  <input
                    type="text"
                    value={confirmText}
                    onChange={(e) => setConfirmText(e.target.value.toUpperCase())}
                    placeholder={frozen ? 'UNFREEZE' : 'FREEZE'}
                    autoFocus
                    disabled={freezeLoading}
                    className="w-full mt-2 px-4 py-3 bg-cream border border-navy/15 focus:border-gold focus:outline-none text-navy font-mono font-bold tracking-widest text-center"
                  />
                </div>

                {/* Security note */}
                <div className="flex items-start gap-2 text-navy/40 text-[10px]">
                  <ShieldCheck className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                  <span>This action is logged and a notification will be sent to your registered email.</span>
                </div>
              </div>

              {/* Footer */}
              <div className="px-6 py-4 bg-navy/[0.02] border-t border-navy/5 flex gap-3">
                <button
                  onClick={() => setShowFreezeModal(false)}
                  disabled={freezeLoading}
                  className="flex-1 px-4 py-3 text-navy/60 hover:text-navy text-xs font-bold tracking-[0.2em] uppercase transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={async () => {
                    if (confirmText !== (frozen ? 'UNFREEZE' : 'FREEZE')) return;
                    setFreezeLoading(true);
                    await new Promise(r => setTimeout(r, 800));
                    setFrozen(!frozen);
                    setFreezeLoading(false);
                    setShowFreezeModal(false);
                    setConfirmText('');
                  }}
                  disabled={confirmText !== (frozen ? 'UNFREEZE' : 'FREEZE') || freezeLoading}
                  className={`flex-1 px-4 py-3 text-xs font-bold tracking-[0.2em] uppercase transition-all ${
                    confirmText === (frozen ? 'UNFREEZE' : 'FREEZE') && !freezeLoading
                      ? frozen
                        ? 'bg-green-600 text-white hover:bg-green-700'
                        : 'bg-blue-600 text-white hover:bg-blue-700'
                      : 'bg-navy/10 text-navy/30 cursor-not-allowed'
                  }`}
                >
                  {freezeLoading ? 'Processing...' : frozen ? 'Unfreeze' : 'Freeze Card'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ═══════════ PHYSICAL CARD REQUEST MODAL ═══════════ */}
      <AnimatePresence>
        {showPhysicalModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowPhysicalModal(false)}
            className="fixed inset-0 z-50 bg-navy/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-4"
          >
            <motion.div
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl"
            >
              <div className="px-6 py-5 bg-gold/10 border-b border-gold/20">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gold/20 flex items-center justify-center">
                    <CreditCard className="w-5 h-5 text-gold" />
                  </div>
                  <div>
                    <h3 className="text-navy font-bold text-base">Order Physical Card</h3>
                    <p className="text-navy/50 text-xs mt-0.5">Mastercard World · Metal · Black</p>
                  </div>
                </div>
              </div>

              <div className="px-6 py-5 space-y-5 max-h-[60vh] overflow-y-auto">
                {/* Order summary */}
                <div className="bg-navy/[0.03] border-l-2 border-gold p-4 space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-navy/50">Card Type</span>
                    <span className="text-navy font-bold">Mastercard World Metal</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-navy/50">Delivery</span>
                    <span className="text-navy font-bold">5–7 business days</span>
                  </div>
                  <div className="flex justify-between text-xs pt-2 border-t border-navy/10">
                    <span className="text-navy/50 font-semibold">Issuance Fee</span>
                    <span className="text-navy font-bold">{currencySymbol}2,500.00</span>
                  </div>
                </div>

                {/* Delivery address */}
                <div>
                  <label className="text-navy/50 text-[10px] tracking-[0.2em] uppercase font-semibold">
                    Delivery Address
                  </label>

                  {/* No full address on file — force user to enter */}
                  <div className="mt-2 space-y-3">
                    <div className="bg-amber-50 border border-amber-200 p-3 flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-amber-900 text-xs font-semibold">Complete shipping address required</p>
                        <p className="text-amber-800/70 text-[10px] mt-1 leading-relaxed">
                          We only have your country on file ({COUNTRY_NAMES[profile?.country] || profile?.country || 'Unknown'}). Please enter the full delivery address below.
                        </p>
                      </div>
                    </div>

                    {/* Recipient (auto from profile) */}
                    <div>
                      <label className="text-navy/40 text-[9px] tracking-[0.2em] uppercase font-semibold">Recipient</label>
                      <div className="mt-1 px-3 py-2.5 bg-navy/[0.03] border border-navy/10 text-navy text-sm font-semibold">
                        {cardholderName}
                      </div>
                    </div>

                    {/* Street address */}
                    <div>
                      <label className="text-navy/40 text-[9px] tracking-[0.2em] uppercase font-semibold">Street Address</label>
                      <input
                        type="text"
                        value={addressLine1}
                        onChange={(e) => setAddressLine1(e.target.value)}
                        placeholder="House no, street name"
                        className="w-full mt-1 px-3 py-2.5 bg-cream border border-navy/15 focus:border-gold focus:outline-none text-navy text-sm"
                      />
                    </div>

                    {/* Apartment (optional) */}
                    <div>
                      <label className="text-navy/40 text-[9px] tracking-[0.2em] uppercase font-semibold">Apartment, suite, etc. <span className="text-navy/30 normal-case">(optional)</span></label>
                      <input
                        type="text"
                        value={addressLine2}
                        onChange={(e) => setAddressLine2(e.target.value)}
                        placeholder="Apt, suite, floor"
                        className="w-full mt-1 px-3 py-2.5 bg-cream border border-navy/15 focus:border-gold focus:outline-none text-navy text-sm"
                      />
                    </div>

                    {/* City + Postal */}
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-navy/40 text-[9px] tracking-[0.2em] uppercase font-semibold">City</label>
                        <input
                          type="text"
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          placeholder="City"
                          className="w-full mt-1 px-3 py-2.5 bg-cream border border-navy/15 focus:border-gold focus:outline-none text-navy text-sm"
                        />
                      </div>
                      <div>
                        <label className="text-navy/40 text-[9px] tracking-[0.2em] uppercase font-semibold">Postal Code</label>
                        <input
                          type="text"
                          value={postalCode}
                          onChange={(e) => setPostalCode(e.target.value)}
                          placeholder="Postal / ZIP"
                          className="w-full mt-1 px-3 py-2.5 bg-cream border border-navy/15 focus:border-gold focus:outline-none text-navy text-sm"
                        />
                      </div>
                    </div>

                    {/* State + Country */}
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-navy/40 text-[9px] tracking-[0.2em] uppercase font-semibold">State / Region</label>
                        <input
                          type="text"
                          value={state}
                          onChange={(e) => setState(e.target.value)}
                          placeholder="State"
                          className="w-full mt-1 px-3 py-2.5 bg-cream border border-navy/15 focus:border-gold focus:outline-none text-navy text-sm"
                        />
                      </div>
                      <div>
                        <label className="text-navy/40 text-[9px] tracking-[0.2em] uppercase font-semibold">Country</label>
                        <div className="mt-1 px-3 py-2.5 bg-navy/[0.03] border border-navy/10 text-navy text-sm font-semibold">
                          {COUNTRY_NAMES[profile?.country] || profile?.country || '—'}
                        </div>
                      </div>
                    </div>

                    {/* Phone */}
                    <div>
                      <label className="text-navy/40 text-[9px] tracking-[0.2em] uppercase font-semibold">Phone (for delivery)</label>
                      <input
                        type="tel"
                        value={deliveryPhone}
                        onChange={(e) => setDeliveryPhone(e.target.value)}
                        placeholder={profile?.phone || 'Phone number'}
                        className="w-full mt-1 px-3 py-2.5 bg-cream border border-navy/15 focus:border-gold focus:outline-none text-navy text-sm"
                      />
                    </div>
                  </div>
                </div>

                <p className="text-navy/40 text-[10px] leading-relaxed flex items-start gap-2">
                  <ShieldCheck className="w-3.5 h-3.5 flex-shrink-0 mt-0.5 text-gold" />
                  <span>Fee will be debited from your CrownBridge account upon confirmation. Card production begins within 24 hours.</span>
                </p>
              </div>

              <div className="px-6 py-4 bg-navy/[0.02] border-t border-navy/5 flex gap-3">
                <button
                  onClick={() => setShowPhysicalModal(false)}
                  className="flex-1 px-4 py-3 text-navy/60 hover:text-navy text-xs font-bold tracking-[0.2em] uppercase transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    setPhysicalRequested(true);
                    setShowPhysicalModal(false);
                  }}
                  disabled={!addressLine1.trim() || !city.trim() || !postalCode.trim() || !deliveryPhone.trim()}
                  className={`flex-1 px-4 py-3 text-xs font-bold tracking-[0.2em] uppercase transition-colors ${
                    !addressLine1.trim() || !city.trim() || !postalCode.trim() || !deliveryPhone.trim()
                      ? 'bg-navy/10 text-navy/30 cursor-not-allowed'
                      : 'bg-gold text-navy hover:bg-gold/90'
                  }`}
                >
                  Pay {currencySymbol}2,500 & Order
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
