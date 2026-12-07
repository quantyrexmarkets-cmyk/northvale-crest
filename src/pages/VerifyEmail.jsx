import { useState, useEffect, useRef } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Mail, ArrowRight, RotateCw } from "lucide-react";
import { auth } from "../lib/api";

export default function VerifyEmail() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const emailFromUrl = params.get("email") || "";

  const [email, setEmail] = useState(emailFromUrl);
  const [code, setCode] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);
  const inputs = useRef([]);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const t = setInterval(() => setResendCooldown((s) => s - 1), 1000);
    return () => clearInterval(t);
  }, [resendCooldown]);

  // auto-focus first input
  useEffect(() => {
    if (inputs.current[0]) inputs.current[0].focus();
  }, []);

  function handleChange(idx, val) {
    const cleaned = val.replace(/[^0-9]/g, "").slice(0, 1);
    const next = [...code];
    next[idx] = cleaned;
    setCode(next);
    setError("");
    if (cleaned && idx < 5) inputs.current[idx + 1]?.focus();
  }

  function handleKeyDown(idx, e) {
    if (e.key === "Backspace" && !code[idx] && idx > 0) {
      inputs.current[idx - 1]?.focus();
    }
    if (e.key === "ArrowLeft" && idx > 0) inputs.current[idx - 1]?.focus();
    if (e.key === "ArrowRight" && idx < 5) inputs.current[idx + 1]?.focus();
  }

  function handlePaste(e) {
    e.preventDefault();
    const text = (e.clipboardData.getData("text") || "").replace(/[^0-9]/g, "").slice(0, 6);
    if (!text) return;
    const next = ["", "", "", "", "", ""];
    text.split("").forEach((c, i) => (next[i] = c));
    setCode(next);
    const lastFilled = Math.min(text.length, 6) - 1;
    inputs.current[lastFilled]?.focus();
  }

  async function handleSubmit(e) {
    e?.preventDefault();
    const fullCode = code.join("");
    if (fullCode.length !== 6) {
      setError("Please enter all 6 digits");
      return;
    }
    if (!email) {
      setError("Email is required");
      return;
    }
    setLoading(true);
    setError("");
    setInfo("");
    try {
      const res = await auth.verifyEmail(email, fullCode);
      // Verified! Redirect to pending-approval page
      setInfo("Verified! Redirecting…");
      setTimeout(() => navigate(`/account-pending?email=${encodeURIComponent(email)}`), 700);
    } catch (err) {
      setError(err?.message || "Verification failed");
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    if (!email) {
      setError("Email is required");
      return;
    }
    setResending(true);
    setError("");
    setInfo("");
    try {
      await auth.resendCode(email);
      setInfo("A new code has been sent to your email.");
      setResendCooldown(60);
      setCode(["", "", "", "", "", ""]);
      inputs.current[0]?.focus();
    } catch (err) {
      setError(err?.message || "Failed to resend code");
    } finally {
      setResending(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#faf8f3] flex items-center justify-center px-4 py-8 overflow-x-hidden">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="w-full max-w-md"
      >
        {/* Logo */}
        <Link to="/" className="flex items-center gap-3 mb-10">
          <div className="w-11 h-11 rounded-full bg-[#c9a227] flex items-center justify-center text-[#0a1226] font-bold tracking-wider">NC</div>
          <div>
            <div className="text-[#0a1226] font-semibold">Northvale Crest<span className="font-normal"> Pro</span></div>
            <div className="text-[10px] text-gray-500 tracking-[2px] uppercase">Private Banking</div>
          </div>
        </Link>

        <div className="bg-white border border-gray-200 rounded-xl p-7 shadow-sm">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-full bg-[#0a1226]/5 flex items-center justify-center">
              <Mail size={18} className="text-[#0a1226]" />
            </div>
            <div>
              <h1 className="text-[#0a1226] font-semibold text-lg leading-tight">Verify your email</h1>
              <p className="text-xs text-gray-500 mt-0.5">Enter the 6-digit code we sent you</p>
            </div>
          </div>

          {!emailFromUrl && (
            <div className="mb-4">
              <label className="block text-[11px] uppercase tracking-wider text-gray-500 mb-1.5">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3 py-2.5 border border-gray-300 rounded-md text-sm focus:outline-none focus:border-[#c9a227]"
              />
            </div>
          )}

          {emailFromUrl && (
            <p className="text-xs text-gray-500 mb-4">
              Code sent to <span className="text-[#0a1226] font-medium">{email}</span>
            </p>
          )}

          <form onSubmit={handleSubmit}>
            <div className="flex gap-2 justify-between mb-4" onPaste={handlePaste}>
              {code.map((digit, i) => (
                <input
                  key={i}
                  ref={(el) => (inputs.current[i] = el)}
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleChange(i, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(i, e)}
                  className="w-11 h-13 text-center text-xl font-semibold text-[#0a1226] border border-gray-300 rounded-md focus:outline-none focus:border-[#c9a227] focus:ring-2 focus:ring-[#c9a227]/20"
                  style={{ height: 52 }}
                />
              ))}
            </div>

            {error && (
              <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-md px-3 py-2 mb-3">
                {error}
              </div>
            )}
            {info && (
              <div className="text-xs text-green-700 bg-green-50 border border-green-200 rounded-md px-3 py-2 mb-3">
                {info}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || code.join("").length !== 6}
              className="w-full bg-[#0a1226] text-white py-3 rounded-md text-sm font-medium tracking-wide flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#1a2a4e] transition"
            >
              {loading ? "Verifying…" : (<>Verify <ArrowRight size={16} /></>)}
            </button>
          </form>

          <div className="mt-5 pt-4 border-t border-gray-100 flex items-center justify-between text-xs">
            <span className="text-gray-500">Didn't receive a code?</span>
            <button
              type="button"
              onClick={handleResend}
              disabled={resending || resendCooldown > 0 || !email}
              className="text-[#0a1226] font-medium flex items-center gap-1.5 disabled:text-gray-400 disabled:cursor-not-allowed"
            >
              <RotateCw size={12} className={resending ? "animate-spin" : ""} />
              {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : resending ? "Sending…" : "Resend code"}
            </button>
          </div>
        </div>

        <p className="text-center text-xs text-gray-500 mt-6">
          Wrong account? <Link to="/signin" className="text-[#0a1226] font-medium underline">Sign in</Link>
        </p>
      </motion.div>
    </div>
  );
}
