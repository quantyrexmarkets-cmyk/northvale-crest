import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, EyeOff, ShieldCheck, ArrowRight, Lock } from 'lucide-react';
import { supabase } from '../lib/supabase';

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.25, 0.1, 0.25, 1] } }
};

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12, delayChildren: 0.1 } }
};

const ADMIN_EMAIL = 'crownbridgestratabank@gmail.com';

export default function SignIn() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSignIn = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const credential = email.trim();
      let loginEmail = credential.toLowerCase();

      // If input looks like Account ID (CB-YYYY-NNNNNN format), look up email
      const isAccountId = /^cb-[a-z0-9]{4}-[a-z0-9]{4}-[a-z0-9]{4}$/i.test(credential);

      if (isAccountId) {
        const { data: lookupEmail, error: lookupError } = await supabase
          .rpc('get_email_by_account_id', { p_account_id: credential });

        if (lookupError || !lookupEmail) {
          throw new Error('Account ID not found. Please check and try again.');
        }
        loginEmail = lookupEmail;
      } else if (!credential.includes('@')) {
        throw new Error('Please enter a valid Account ID (e.g., CB-X7K9-P2M4-N8RT) or email address.');
      }

      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email: loginEmail,
        password,
      });

      if (authError) throw authError;

      if (data?.user) {
        navigate(data.user.email === ADMIN_EMAIL ? '/admin' : '/dashboard');
      }
    } catch (err) {
      setError(
        err.message === 'Invalid login credentials'
          ? 'Incorrect Account ID or password. Please try again.'
          : err.message || 'Something went wrong. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-cream">

      {/* ═══════════ LEFT PANEL — Editorial luxury ═══════════ */}
      <div className="hidden lg:flex lg:w-[55%] relative flex-col justify-between overflow-hidden bg-navy">

        {/* Layered backgrounds */}
        <div className="absolute inset-0">
          {/* Gradient base */}
          <div className="absolute inset-0 bg-gradient-to-br from-navy via-[#0d1830] to-[#050a18]" />

          {/* Gold radial glow top-right */}
          <div className="absolute -top-40 -right-40 w-[600px] h-[600px] rounded-full bg-gold/[0.08] blur-[120px]" />

          {/* Soft glow bottom-left */}
          <div className="absolute -bottom-40 -left-20 w-[500px] h-[500px] rounded-full bg-gold/[0.04] blur-[100px]" />

          {/* Fine grid pattern */}
          <svg className="absolute inset-0 w-full h-full opacity-[0.025]" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="luxgrid" width="80" height="80" patternUnits="userSpaceOnUse">
                <path d="M 80 0 L 0 0 0 80" fill="none" stroke="#faf8f3" strokeWidth="0.4"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#luxgrid)" />
          </svg>

          {/* Decorative gold corner accents */}
          <div className="absolute top-12 right-12 w-20 h-20 border-t border-r border-gold/30" />
          <div className="absolute bottom-12 left-12 w-20 h-20 border-b border-l border-gold/30" />
        </div>

        {/* ── Top: Logo + Back to home ── */}
        <div className="relative z-10 p-14 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 bg-gradient-to-br from-gold to-[#a68420] rounded-full flex items-center justify-center shadow-md shadow-gold/20">
              <span className="text-navy font-black text-xs tracking-tight">CB</span>
            </div>
            <div>
              <p className="text-cream font-bold text-sm leading-none tracking-tight">CrownBridge<span className="text-gold">Pro</span></p>
              <p className="text-cream/40 text-[8px] tracking-[0.25em] uppercase mt-1 font-semibold">Private Banking</p>
            </div>
          </Link>

          <Link
            to="/"
            className="text-cream/50 hover:text-gold text-xs tracking-[0.2em] uppercase font-semibold transition-colors flex items-center gap-2"
          >
            <span>←</span> Return
          </Link>
        </div>

        {/* ── Middle: Editorial hero ── */}
        <motion.div
          className="relative z-10 px-14 max-w-2xl"
          initial="hidden"
          animate="visible"
          variants={stagger}
        >
          <motion.div variants={fadeUp} className="flex items-center gap-4 mb-10">
            <div className="w-12 h-px bg-gold" />
            <span className="text-gold font-semibold tracking-[0.3em] text-[10px] uppercase">
              Members Only
            </span>
          </motion.div>

          <motion.h1
            variants={fadeUp}
            className="text-cream font-light text-5xl xl:text-6xl leading-[1.05] tracking-tight mb-8"
            style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
          >
            Welcome to <br />
            <span className="italic text-gold font-normal">your private</span><br />
            wealth sanctuary.
          </motion.h1>

          <motion.p
            variants={fadeUp}
            className="text-cream/55 text-base leading-relaxed max-w-md mb-12 font-light"
          >
            A discreet, secure gateway to your portfolio. Crafted for those who value precision, privacy, and uncompromising service.
          </motion.p>

          {/* Refined testimonial — editorial style */}
          <motion.div variants={fadeUp} className="border-l-2 border-gold/40 pl-6 max-w-md">
            <p className="text-cream/75 text-sm leading-relaxed italic font-light mb-5"
              style={{ fontFamily: '"Playfair Display", Georgia, serif' }}>
              "In thirty years of private banking, I have not encountered a platform that balances elegance with engineering quite like CrownBridge."
            </p>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full overflow-hidden border border-gold/30">
                <img
                  src="/images/alexander-whitmore.jpg"
                  alt="Alexander Whitmore"
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <p className="text-cream text-xs font-semibold tracking-wide">ALEXANDER WHITMORE</p>
                <p className="text-cream/40 text-[10px] tracking-[0.15em] uppercase mt-0.5">Private Client · Mayfair</p>
              </div>
            </div>
          </motion.div>
        </motion.div>

        {/* ── Bottom: Stats row ── */}
        <motion.div
          className="relative z-10 px-14 pb-14"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9, duration: 0.8 }}
        >
          <div className="h-px bg-gradient-to-r from-transparent via-cream/15 to-transparent mb-8" />
          <div className="grid grid-cols-3 gap-8 max-w-lg">
            {[
              { value: '$2.4B', label: 'Under Management' },
              { value: '12,400', label: 'Private Clients' },
              { value: '99.99%', label: 'Uptime SLA' },
            ].map((stat) => (
              <div key={stat.label}>
                <p className="text-gold font-light text-2xl xl:text-3xl tracking-tight"
                  style={{ fontFamily: '"Playfair Display", Georgia, serif' }}>
                  {stat.value}
                </p>
                <p className="text-cream/40 text-[10px] tracking-[0.2em] uppercase mt-2">{stat.label}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* ═══════════ RIGHT PANEL — Form ═══════════ */}
      <div className="w-full lg:w-[45%] flex flex-col bg-cream relative">

        {/* Subtle cream texture */}
        <div className="absolute inset-0 opacity-[0.4] pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(circle at 20% 30%, rgba(201,162,39,0.04) 0%, transparent 50%)'
          }}
        />

        {/* Mobile top bar */}
        <div className="lg:hidden flex items-center justify-between px-6 pt-8 pb-2 relative z-10">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-7 h-7 bg-gradient-to-br from-gold to-[#a68420] rounded-full flex items-center justify-center">
              <span className="text-navy font-black text-[10px]">CB</span>
            </div>
            <div>
              <p className="text-navy font-bold text-xs leading-none">CrownBridge<span className="text-gold">Pro</span></p>
              <p className="text-navy/60 text-[7px] tracking-[0.25em] uppercase mt-0.5 font-semibold">Private Banking</p>
            </div>
          </Link>
          <Link to="/" className="text-navy/70 hover:text-gold text-xs tracking-[0.2em] uppercase font-bold transition-colors">
            ← Home
          </Link>
        </div>

        {/* Form container */}
        <div className="flex-1 flex flex-col justify-center px-6 py-12 sm:px-12 xl:px-20 relative z-10">
          <motion.div
            className="w-full max-w-md mx-auto"
            initial="hidden"
            animate="visible"
            variants={stagger}
          >

            {/* Heading */}
            <motion.div variants={fadeUp} className="mb-10">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-8 h-px bg-gold" />
                <p className="text-gold font-semibold tracking-[0.3em] text-[10px] uppercase">
                  Sign In
                </p>
              </div>
              <h2 className="text-navy font-semibold text-2xl sm:text-3xl leading-tight tracking-tight">
                Access your<br />
                <span className="text-gold">private account.</span>
              </h2>
              <p className="text-navy/70 mt-5 text-sm font-normal leading-relaxed">
                Not yet a member?{' '}
                <Link to="/signup" className="text-navy font-semibold border-b border-gold hover:text-gold transition-colors">
                  Request access
                </Link>
              </p>
            </motion.div>

            {/* Error message */}
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-6 bg-red-50/80 border-l-2 border-red-500 px-4 py-3 text-sm text-red-800 font-light"
              >
                {error}
              </motion.div>
            )}

            <motion.form variants={fadeUp} onSubmit={handleSignIn} className="space-y-7">

              {/* Email — Floating label style */}
              <div className="relative">
                <input
                  type="text"
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="username"
                  placeholder=" "
                  className="peer w-full bg-transparent border-0 border-b-2 border-navy/40 px-0 py-3 text-navy text-base font-normal placeholder-transparent focus:outline-none focus:border-gold transition-colors duration-300 tracking-wide"
                />
                <label
                  htmlFor="email"
                  className="absolute left-0 -top-2 text-xs text-navy/80 tracking-[0.15em] uppercase font-semibold transition-all duration-300 peer-placeholder-shown:top-3 peer-placeholder-shown:text-base peer-placeholder-shown:text-navy/50 peer-placeholder-shown:tracking-normal peer-placeholder-shown:normal-case peer-placeholder-shown:font-normal peer-focus:-top-2 peer-focus:text-xs peer-focus:text-gold peer-focus:tracking-[0.15em] peer-focus:uppercase peer-focus:font-semibold"
                >
                  Account ID
                </label>
                <p className="mt-2 text-[10px] text-navy/50 tracking-wide font-light">
                  Format: CB-XXXX-XXXX-XXXX
                </p>
              </div>

              {/* Password — Floating label */}
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder=" "
                  className="peer w-full bg-transparent border-0 border-b border-navy/20 px-0 py-3 pr-10 text-navy text-base font-light placeholder-transparent focus:outline-none focus:border-gold transition-colors duration-300"
                />
                <label
                  htmlFor="password"
                  className="absolute left-0 -top-2 text-xs text-navy/80 tracking-[0.15em] uppercase font-semibold transition-all duration-300 peer-placeholder-shown:top-3 peer-placeholder-shown:text-base peer-placeholder-shown:text-navy/50 peer-placeholder-shown:tracking-normal peer-placeholder-shown:normal-case peer-placeholder-shown:font-normal peer-focus:-top-2 peer-focus:text-xs peer-focus:text-gold peer-focus:tracking-[0.15em] peer-focus:uppercase peer-focus:font-semibold"
                >
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-0 top-3 text-navy/60 hover:text-gold transition-colors"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {/* Remember + Forgot */}
              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-3 cursor-pointer group">
                  <div className="relative">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-4 h-4 border-2 border-navy/50 group-hover:border-gold peer-checked:bg-gold peer-checked:border-gold transition-all flex items-center justify-center">
                      {rememberMe && (
                        <svg className="w-3 h-3 text-navy" viewBox="0 0 12 12" fill="none">
                          <path d="M2 6l3 3 5-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      )}
                    </div>
                  </div>
                  <span className="text-navy/80 text-xs tracking-wide font-medium">Keep me signed in</span>
                </label>
                <Link
                  to="/forgot-password"
                  className="text-navy/80 text-xs font-semibold tracking-wide hover:text-gold transition-colors"
                >
                  Forgot password?
                </Link>
              </div>

              {/* Submit button */}
              <button
                type="submit"
                disabled={loading}
                className="group relative w-full bg-gold text-navy font-bold py-4 text-xs tracking-[0.3em] uppercase overflow-hidden transition-all duration-300 hover:bg-[#d4ae2f] active:scale-[0.99] shadow-lg shadow-gold/20 disabled:opacity-60 disabled:cursor-not-allowed mt-2"
              >
                <span className="relative z-10 flex items-center justify-center gap-3">
                  {loading ? (
                    <>
                      <svg className="animate-spin w-3.5 h-3.5" viewBox="0 0 24 24" fill="none">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
                      </svg>
                      Authenticating
                    </>
                  ) : (
                    <>
                      Sign In Securely
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </span>
                <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/30 to-white/0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
              </button>
            </motion.form>

            {/* Divider */}
            <motion.div variants={fadeUp} className="flex items-center gap-4 my-8">
              <div className="flex-1 h-px bg-navy/25" />
              <span className="text-navy/50 text-[10px] tracking-[0.25em] uppercase">Or</span>
              <div className="flex-1 h-px bg-navy/10" />
            </motion.div>

            {/* Request access CTA */}
            <motion.div variants={fadeUp}>
              <Link
                to="/signup"
                className="w-full inline-flex items-center justify-center gap-3 bg-white border-2 border-navy/40 text-navy font-bold py-4 text-xs tracking-[0.3em] uppercase hover:border-navy hover:bg-navy/5 transition-all duration-300 group"
              >
                Request Private Account
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </motion.div>

            {/* Trust footer */}
            <motion.div
              variants={fadeUp}
              className="flex flex-col items-center gap-2 mt-12 pt-8 border-t border-navy/20"
            >
              <p className="text-navy/70 text-xs font-normal text-center leading-relaxed">
                Need assistance accessing your account?
              </p>
              <a
                href="mailto:concierge@crownbridgepro.com"
                className="text-navy font-semibold text-xs tracking-wide hover:text-gold transition-colors border-b border-gold pb-0.5"
              >
                Contact our private concierge
              </a>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
