import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, Lock, ArrowRight, ArrowLeft, Eye, EyeOff, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { auth } from '../lib/api';

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.25, 0.1, 0.25, 1] } },
};

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [step, setStep] = useState('request'); // 'request' | 'reset' | 'done'
  const [email, setEmail] = useState(searchParams.get('email') || '');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const handleRequest = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    setLoading(true);
    try {
      const res = await auth.forgotPassword(email.trim());
      setInfo(res?.message || 'If an account exists with that email, a reset code has been sent.');
      setStep('reset');
    } catch (err) {
      setError(err?.message || 'Could not send reset code. Try again shortly.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e) => {
    e.preventDefault();
    setError('');
    if (code.length !== 6) {
      setError('Enter the 6-digit reset code.');
      return;
    }
    if (newPassword.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    setLoading(true);
    try {
      await auth.resetPassword(email.trim(), code, newPassword);
      setStep('done');
    } catch (err) {
      setError(err?.message || 'Reset failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-cream">
      <div className="flex-1 flex items-center justify-center px-5 py-10">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={{ visible: { transition: { staggerChildren: 0.08 } } }}
          className="w-full max-w-md"
        >
          {/* Brand */}
          <motion.div variants={fadeUp} className="mb-10">
            <Link to="/" className="inline-flex items-center gap-2 text-navy/60 hover:text-gold text-xs tracking-[0.2em] uppercase font-semibold transition-colors">
              <ArrowLeft className="w-3.5 h-3.5" /> Home
            </Link>
          </motion.div>

          {/* STEP: REQUEST */}
          {step === 'request' && (
            <>
              <motion.div variants={fadeUp} className="mb-8">
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-8 h-px bg-gold" />
                  <p className="text-gold font-semibold tracking-[0.3em] text-[10px] uppercase">Recovery</p>
                </div>
                <h2 className="text-navy font-semibold text-2xl sm:text-3xl leading-tight tracking-tight">
                  Forgot your<br />
                  <span className="text-gold">password?</span>
                </h2>
                <p className="text-navy/70 mt-5 text-sm font-normal leading-relaxed">
                  Enter the email address linked to your account. We will send you a 6-digit code to reset your password.
                </p>
              </motion.div>

              {error && (
                <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}
                  className="mb-6 bg-red-50/80 border-l-2 border-red-500 px-4 py-3 text-sm text-red-800 font-light flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" /> <span>{error}</span>
                </motion.div>
              )}

              <motion.form variants={fadeUp} onSubmit={handleRequest} className="space-y-7">
                <div className="relative">
                  <input
                    type="email"
                    id="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoComplete="username"
                    placeholder=" "
                    autoFocus
                    className="peer w-full bg-transparent border-0 border-b-2 border-navy/40 px-0 py-3 text-navy text-base font-normal placeholder-transparent focus:outline-none focus:border-gold transition-colors"
                  />
                  <label htmlFor="email" className="absolute left-0 -top-2 text-xs text-navy/80 tracking-[0.15em] uppercase font-semibold transition-all peer-placeholder-shown:top-3 peer-placeholder-shown:text-base peer-placeholder-shown:text-navy/50 peer-placeholder-shown:tracking-normal peer-placeholder-shown:normal-case peer-placeholder-shown:font-normal peer-focus:-top-2 peer-focus:text-xs peer-focus:text-gold peer-focus:tracking-[0.15em] peer-focus:uppercase peer-focus:font-semibold">
                    Email Address
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gold text-navy font-bold py-4 text-xs tracking-[0.3em] uppercase shadow-lg shadow-gold/20 hover:bg-[#d4ae2f] active:scale-[0.99] disabled:opacity-60 transition flex items-center justify-center gap-3"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <>Send Reset Code <ArrowRight className="w-3.5 h-3.5" /></>}
                </button>
              </motion.form>

              <motion.p variants={fadeUp} className="mt-8 text-center text-navy/60 text-xs">
                Remembered it?{' '}
                <Link to="/signin" className="text-navy font-semibold border-b border-gold hover:text-gold transition">Sign in</Link>
              </motion.p>
            </>
          )}

          {/* STEP: RESET */}
          {step === 'reset' && (
            <>
              <motion.div variants={fadeUp} className="mb-8">
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-8 h-px bg-gold" />
                  <p className="text-gold font-semibold tracking-[0.3em] text-[10px] uppercase">Verification</p>
                </div>
                <h2 className="text-navy font-semibold text-2xl sm:text-3xl leading-tight tracking-tight">
                  Check your<br />
                  <span className="text-gold">email.</span>
                </h2>
                <p className="text-navy/70 mt-5 text-sm font-normal leading-relaxed">
                  If <span className="text-navy font-semibold">{email}</span> is registered, we sent a 6-digit reset code.
                  Enter it below along with your new password.
                </p>
              </motion.div>

              {info && (
                <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}
                  className="mb-6 bg-emerald-50/80 border-l-2 border-emerald-500 px-4 py-3 text-sm text-emerald-800 font-light">
                  {info}
                </motion.div>
              )}

              {error && (
                <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}
                  className="mb-6 bg-red-50/80 border-l-2 border-red-500 px-4 py-3 text-sm text-red-800 font-light flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" /> <span>{error}</span>
                </motion.div>
              )}

              <motion.form variants={fadeUp} onSubmit={handleReset} className="space-y-7">
                <div>
                  <label className="block text-[10px] text-navy/80 tracking-[0.2em] uppercase font-semibold mb-3">
                    Reset Code
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={6}
                    value={code}
                    onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    autoFocus
                    autoComplete="one-time-code"
                    placeholder="000000"
                    className="w-full bg-transparent border-0 border-b-2 border-navy/40 px-0 py-3 text-navy text-3xl font-light tracking-[0.5em] text-center placeholder-navy/20 focus:outline-none focus:border-gold transition"
                  />
                  <p className="mt-3 text-[10px] text-navy/50 tracking-wide text-center">Code expires in 15 minutes</p>
                </div>

                <div className="relative">
                  <input
                    type={showPwd ? 'text' : 'password'}
                    id="newPassword"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    placeholder=" "
                    autoComplete="new-password"
                    className="peer w-full bg-transparent border-0 border-b border-navy/20 px-0 py-3 pr-10 text-navy text-base font-light placeholder-transparent focus:outline-none focus:border-gold transition"
                  />
                  <label htmlFor="newPassword" className="absolute left-0 -top-2 text-xs text-navy/80 tracking-[0.15em] uppercase font-semibold transition-all peer-placeholder-shown:top-3 peer-placeholder-shown:text-base peer-placeholder-shown:text-navy/50 peer-placeholder-shown:tracking-normal peer-placeholder-shown:normal-case peer-placeholder-shown:font-normal peer-focus:-top-2 peer-focus:text-xs peer-focus:text-gold peer-focus:tracking-[0.15em] peer-focus:uppercase peer-focus:font-semibold">
                    New Password
                  </label>
                  <button type="button" onClick={() => setShowPwd(!showPwd)} className="absolute right-0 top-3 text-navy/60 hover:text-gold transition" tabIndex={-1}>
                    {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                  <p className="mt-2 text-[10px] text-navy/50">Minimum 8 characters</p>
                </div>

                <button
                  type="submit"
                  disabled={loading || code.length !== 6 || newPassword.length < 8}
                  className="w-full bg-gold text-navy font-bold py-4 text-xs tracking-[0.3em] uppercase shadow-lg shadow-gold/20 hover:bg-[#d4ae2f] active:scale-[0.99] disabled:opacity-60 transition flex items-center justify-center gap-3"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <>Reset Password <ArrowRight className="w-3.5 h-3.5" /></>}
                </button>

                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => { setStep('request'); setCode(''); setNewPassword(''); setError(''); setInfo(''); }}
                    disabled={loading}
                    className="text-navy/70 text-xs font-semibold tracking-wide hover:text-gold transition disabled:opacity-40"
                  >
                    ← Use a different email
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      setError(''); setInfo('');
                      try { await auth.forgotPassword(email.trim()); setInfo('A new code has been sent.'); }
                      catch (e) { setError(e?.message || 'Could not resend code'); }
                    }}
                    disabled={loading}
                    className="text-navy/70 text-xs font-semibold tracking-wide hover:text-gold transition disabled:opacity-40"
                  >
                    Resend code
                  </button>
                </div>
              </motion.form>
            </>
          )}

          {/* STEP: DONE */}
          {step === 'done' && (
            <motion.div variants={fadeUp} className="text-center py-10 space-y-6">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', delay: 0.1 }}
                className="w-20 h-20 mx-auto rounded-full bg-emerald-50 border-2 border-emerald-300 flex items-center justify-center"
              >
                <CheckCircle2 className="w-10 h-10 text-emerald-600" strokeWidth={2.5} />
              </motion.div>
              <div>
                <h2 className="text-navy font-bold text-2xl">Password reset</h2>
                <p className="text-navy/60 text-sm font-light mt-3 leading-relaxed max-w-sm mx-auto">
                  Your password has been successfully changed. You can now sign in with your new credentials.
                </p>
              </div>
              <button
                onClick={() => navigate('/signin')}
                className="mt-2 px-8 py-3 bg-navy hover:bg-navy/90 text-cream text-xs font-bold tracking-[0.3em] uppercase rounded transition inline-flex items-center gap-2"
              >
                Continue to Sign In <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
