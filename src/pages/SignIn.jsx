import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Mail, Lock, ShieldCheck, ArrowRight } from 'lucide-react';
import { supabase } from '../lib/supabase';
import Logo from '../components/Logo';

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: 'easeOut' } }
};

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.18, delayChildren: 0.1 } }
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
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });

      if (authError) throw authError;

      if (data?.user) {
        const destination =
          data.user.email === ADMIN_EMAIL ? '/admin' : '/dashboard';
        navigate(destination);
      }
    } catch (err) {
      setError(
        err.message === 'Invalid login credentials'
          ? 'Incorrect email or password. Please try again.'
          : err.message || 'Something went wrong. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-cream">

      {/* LEFT PANEL desktop only */}
      <div className="hidden lg:flex lg:w-1/2 relative flex-col justify-between overflow-hidden bg-navy p-12">

        {/* Mesh background */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-32 -left-32 w-[500px] h-[500px] rounded-full bg-gold/10 blur-[100px]" />
          <div className="absolute bottom-0 right-0 w-[400px] h-[400px] rounded-full bg-gold/5 blur-[80px]" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] rounded-full bg-white/[0.02] blur-[60px]" />
          <svg className="absolute inset-0 w-full h-full opacity-[0.04]" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="grid" width="60" height="60" patternUnits="userSpaceOnUse">
                <path d="M 60 0 L 0 0 0 60" fill="none" stroke="#faf8f3" strokeWidth="0.5"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
          </svg>
        </div>

        {/* Top Logo */}
        <div className="relative z-10">
          <Logo variant="light" />
        </div>

        {/* Middle Quote */}
        <motion.div
          className="relative z-10 space-y-8"
          initial="hidden"
          animate="visible"
          variants={stagger}
        >
          <motion.div variants={fadeUp} className="flex items-center gap-4">
            <div className="w-10 h-px bg-gold" />
            <span className="text-gold font-semibold tracking-[0.2em] text-xs uppercase">
              Private Banking
            </span>
          </motion.div>

          <motion.h2
            variants={fadeUp}
            className="text-cream font-bold text-4xl xl:text-5xl leading-tight"
            style={{ fontFamily: 'Georgia, serif' }}
          >
            Your wealth,<br />
            <span className="text-gold">expertly managed.</span>
          </motion.h2>

          <motion.p variants={fadeUp} className="text-cream/60 text-lg leading-relaxed max-w-sm">
            Access your portfolio, monitor transfers, and manage your private banking experience — all in one secure place.
          </motion.p>

          {/* Testimonial card */}
          <motion.div
            variants={fadeUp}
            className="bg-white/[0.06] border border-white/10 rounded-2xl p-6 space-y-4 backdrop-blur-sm"
          >
            <div className="flex gap-1">
              {[...Array(5)].map((_, i) => (
                <svg key={i} className="w-4 h-4 fill-gold" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                </svg>
              ))}
            </div>
            <p className="text-cream/80 text-sm leading-relaxed italic">
              "CrownBridgePro transformed how I manage my wealth. The platform is intuitive, secure, and the support team is world-class."
            </p>
            <div className="flex items-center gap-3 pt-1">
              <img
                src="/images/alexander-whitmore.jpg"
                alt="Alexander Whitmore"
                className="w-9 h-9 rounded-full object-cover border border-gold/30"
              />
              <div>
                <p className="text-cream text-sm font-semibold">Alexander Whitmore</p>
                <p className="text-cream/40 text-xs">Private Client · London</p>
              </div>
            </div>
          </motion.div>
        </motion.div>

        {/* Bottom Stats */}
        <motion.div
          className="relative z-10 flex gap-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8, duration: 0.7 }}
        >
          {[
            { value: '\$2.4B+', label: 'Assets managed' },
            { value: '12K+', label: 'Private clients' },
            { value: '99.9%', label: 'Uptime SLA' },
          ].map((stat) => (
            <div key={stat.label}>
              <p className="text-gold font-bold text-xl">{stat.value}</p>
              <p className="text-cream/40 text-xs mt-0.5">{stat.label}</p>
            </div>
          ))}
        </motion.div>
      </div>

      {/* RIGHT PANEL Form */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center px-6 py-12 sm:px-12 xl:px-20">

        {/* Mobile logo */}
        <div className="lg:hidden mb-10">
          <Logo />
        </div>

        <motion.div
          className="w-full max-w-md mx-auto"
          initial="hidden"
          animate="visible"
          variants={stagger}
        >
          {/* Heading */}
          <motion.div variants={fadeUp} className="mb-8">
            <p className="text-gold font-semibold tracking-[0.18em] text-xs uppercase mb-3">
              Welcome back
            </p>
            <h1
              className="text-navy font-bold text-3xl sm:text-4xl leading-tight"
              style={{ fontFamily: 'Georgia, serif' }}
            >
              Sign in to your<br />account
            </h1>
            <p className="text-navy/50 mt-3 text-sm">
              Don't have an account?{' '}
              <Link to="/signup" className="text-gold font-semibold hover:underline">
                Create one free
              </Link>
            </p>
          </motion.div>

          {/* Error message */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-5 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm flex items-start gap-2"
            >
              <span className="mt-0.5">⚠️</span>
              <span>{error}</span>
            </motion.div>
          )}

          {/* Form */}
          <motion.form variants={fadeUp} onSubmit={handleSignIn} className="space-y-5">

            {/* Email */}
            <div className="space-y-1.5">
              <label className="text-navy/70 text-xs font-semibold tracking-wide uppercase">
                Email address
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-navy/30" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="you@example.com"
                  className="w-full pl-11 pr-4 py-3.5 bg-white border border-navy/15 rounded-xl text-navy placeholder-navy/30 text-sm focus:outline-none focus:border-gold focus:ring-2 focus:ring-gold/20 transition-all duration-200"
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-navy/70 text-xs font-semibold tracking-wide uppercase">
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-gold text-xs font-semibold hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-navy/30" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="Enter your password"
                  className="w-full pl-11 pr-12 py-3.5 bg-white border border-navy/15 rounded-xl text-navy placeholder-navy/30 text-sm focus:outline-none focus:border-gold focus:ring-2 focus:ring-gold/20 transition-all duration-200"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-navy/30 hover:text-navy/60 transition-colors"
                >
                  {showPassword
                    ? <EyeOff className="w-4 h-4" />
                    : <Eye className="w-4 h-4" />
                  }
                </button>
              </div>
            </div>

            {/* Remember me */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setRememberMe(!rememberMe)}
                className={\`w-5 h-5 rounded border-2 flex items-center justify-center transition-all duration-200 flex-shrink-0 \${
                  rememberMe
                    ? 'bg-gold border-gold'
                    : 'bg-white border-navy/20 hover:border-gold/50'
                }\`}
              >
                {rememberMe && (
                  <svg className="w-3 h-3 text-white" viewBox="0 0 12 12" fill="none">
                    <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="2"
                      strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                )}
              </button>
              <span className="text-navy/60 text-sm">Keep me signed in</span>
            </div>

            {/* Submit button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gold text-navy font-bold py-4 rounded-xl text-sm tracking-wide hover:bg-gold/90 active:scale-[0.98] transition-all duration-200 flex items-center justify-center gap-2 mt-2 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10"
                      stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor"
                      d="M4 12a8 8 0 018-8v8H4z"/>
                  </svg>
                  Signing in...
                </>
              ) : (
                <>
                  Sign In
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </motion.form>

          {/* Divider */}
          <motion.div variants={fadeUp} className="flex items-center gap-4 my-6">
            <div className="flex-1 h-px bg-navy/10" />
            <span className="text-navy/30 text-xs">or</span>
            <div className="flex-1 h-px bg-navy/10" />
          </motion.div>

          {/* Sign up CTA */}
          <motion.div variants={fadeUp} className="text-center">
            <Link
              to="/signup"
              className="w-full inline-flex items-center justify-center gap-2 border-2 border-navy/15 text-navy font-semibold py-3.5 rounded-xl text-sm hover:border-navy/30 hover:bg-navy/5 transition-all duration-200"
            >
              New to CrownBridgePro? Create an account
            </Link>
          </motion.div>

          {/* Trust line */}
          <motion.div
            variants={fadeUp}
            className="flex items-center justify-center gap-2 mt-8 text-navy/35 text-xs"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Bank-grade 256-bit encryption · FCA regulated · SOC 2 certified</span>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
