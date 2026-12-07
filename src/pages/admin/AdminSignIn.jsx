import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Lock, Loader2, AlertCircle, ArrowRight } from 'lucide-react';
import { auth, admin as adminApi } from '../../lib/api';

export default function AdminSignIn() {
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState('Northvale Crestpro@gmail.com');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      // If already logged in, try to enter admin immediately
      if (auth.isLoggedIn()) {
        try {
          await adminApi.stats();
          navigate('/admin');
          return;
        } catch (e) {
          // logged in but not admin
        }
      }
      setChecking(false);
    })();
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await auth.login(identifier.trim(), password);

      // Verify admin access
      await adminApi.stats();
      navigate('/admin');
    } catch (err) {
      // If user logged in but not admin, force logout
      if (err?.message && /admin access required/i.test(err.message)) {
        auth.logout();
        setError('This account is not authorized for the Admin Console.');
      } else {
        setError(err?.message || 'Sign-in failed');
      }
    } finally {
      setLoading(false);
    }
  };

  if (checking) {
    return (
      <div className="min-h-screen bg-[#0a1226] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 mx-auto bg-gradient-to-br from-gold to-[#a68420] rounded-full flex items-center justify-center animate-pulse mb-3">
            <span className="text-navy font-black text-sm">NC</span>
          </div>
          <p className="text-cream/40 text-xs tracking-[0.3em] uppercase font-semibold">Loading</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a1226] text-cream flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[#070d1c] border border-cream/10 rounded-xl overflow-hidden shadow-2xl"
        >
          <div className="px-6 py-6 border-b border-cream/10 relative overflow-hidden">
            <div className="absolute -top-20 -right-20 w-60 h-60 bg-gold/15 rounded-full blur-3xl pointer-events-none" />
            <div className="relative flex items-center gap-3">
              <div className="w-11 h-11 rounded-lg bg-gold/15 border border-gold/30 flex items-center justify-center">
                <Lock className="w-5 h-5 text-gold" />
              </div>
              <div>
                <p className="text-cream font-bold text-lg leading-none">Admin Console</p>
                <p className="text-gold text-[9px] tracking-[0.3em] uppercase mt-1 font-bold">Northvale Crest</p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="px-6 py-6 space-y-4">
            {error && (
              <div className="bg-red-500/10 border border-red-500/30 text-red-300 rounded-lg p-3 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <p className="text-xs leading-relaxed">{error}</p>
              </div>
            )}

            <div>
              <label className="text-cream/40 text-[10px] tracking-[0.2em] uppercase font-bold">
                Email / Account ID
              </label>
              <input
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="Northvale Crestpro@gmail.com"
                className="w-full mt-2 bg-cream/5 border border-cream/10 focus:border-gold/40 rounded-lg px-4 py-3 text-cream text-sm placeholder-cream/30 focus:outline-none transition-colors"
                autoComplete="username"
              />
            </div>

            <div>
              <label className="text-cream/40 text-[10px] tracking-[0.2em] uppercase font-bold">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full mt-2 bg-cream/5 border border-cream/10 focus:border-gold/40 rounded-lg px-4 py-3 text-cream text-sm placeholder-cream/30 focus:outline-none transition-colors"
                autoComplete="current-password"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gold hover:bg-gold/90 disabled:opacity-60 text-navy text-xs font-bold tracking-[0.25em] uppercase py-4 rounded-lg flex items-center justify-center gap-2 transition-colors"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
              {loading ? 'Signing in...' : 'Sign in'}
            </button>

            <div className="pt-2 flex items-center justify-between text-[10px] tracking-[0.2em] uppercase font-bold">
              <Link to="/signin" className="text-cream/40 hover:text-gold transition-colors">
                User sign-in
              </Link>
              <Link to="/" className="text-cream/40 hover:text-gold transition-colors">
                Back to site
              </Link>
            </div>
          </form>
        </motion.div>

        <p className="text-center text-cream/30 text-[10px] tracking-wider mt-6">
          Authorized personnel only. Activity is monitored and logged.
        </p>
      </div>
    </div>
  );
}
