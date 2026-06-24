import { useEffect, useState } from "react";
import { useSearchParams, Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ShieldCheck, RotateCw, ArrowRight } from "lucide-react";
import { auth } from "../lib/api";

export default function AccountPending() {
  const [params] = useSearchParams();
  const email = params.get("email") || "";
  const navigate = useNavigate();
  const [checking, setChecking] = useState(false);

  // Optional auto-check every 30s if user keeps the tab open
  useEffect(() => {
    const t = setInterval(async () => {
      // No silent check possible without login. User can click "Check status" button.
    }, 30000);
    return () => clearInterval(t);
  }, []);

  async function handleCheck() {
    // Try a login with no password to see if status changed?
    // Simpler: just take them to /signin and let them try.
    navigate("/signin");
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
          <div className="w-11 h-11 rounded-full bg-[#c9a227] flex items-center justify-center text-[#0a1226] font-bold tracking-wider">CB</div>
          <div>
            <div className="text-[#0a1226] font-semibold">CrownBridge<span className="font-normal"> Pro</span></div>
            <div className="text-[10px] text-gray-500 tracking-[2px] uppercase">Private Banking</div>
          </div>
        </Link>

        <div className="bg-white border border-gray-200 rounded-xl p-8 shadow-sm text-center">
          <div className="w-14 h-14 rounded-full bg-amber-100 flex items-center justify-center mx-auto mb-5">
            <ShieldCheck size={26} className="text-amber-600" />
          </div>

          <h1 className="text-[#0a1226] text-xl font-semibold mb-2">Pending review</h1>
          <p className="text-sm text-gray-600 leading-relaxed mb-1">
            Your email has been verified.
          </p>
          <p className="text-sm text-gray-600 leading-relaxed mb-6">
            Our compliance team is reviewing your account. You'll receive an email at{" "}
            {email ? <span className="text-[#0a1226] font-medium">{email}</span> : "your address"} once approved — usually within a few hours.
          </p>

          <div className="bg-[#faf8f3] border border-gray-200 rounded-lg p-4 text-left mb-6">
            <div className="text-[10px] uppercase tracking-wider text-gray-500 mb-2">What happens next</div>
            <ol className="text-xs text-gray-700 space-y-1.5 list-decimal list-inside">
              <li>Our team reviews your application</li>
              <li>You receive an "Account Approved" email</li>
              <li>You can sign in and start banking</li>
            </ol>
          </div>

          <button
            onClick={handleCheck}
            className="w-full bg-[#0a1226] text-white py-3 rounded-md text-sm font-medium tracking-wide flex items-center justify-center gap-2 hover:bg-[#1a2a4e] transition mb-3"
          >
            Try signing in <ArrowRight size={16} />
          </button>

          <Link to="/" className="text-xs text-gray-500 hover:text-[#0a1226] underline">
            Back to home
          </Link>
        </div>

        <p className="text-center text-xs text-gray-500 mt-6">
          Questions? Email <a href="mailto:support@crownbridgepro.cc" className="text-[#0a1226] font-medium underline">support@crownbridgepro.cc</a>
        </p>
      </motion.div>
    </div>
  );
}
