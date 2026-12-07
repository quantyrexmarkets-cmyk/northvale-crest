import { useSearchParams, Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Clock, ArrowRight } from "lucide-react";

export default function AccountPending() {
  const [params] = useSearchParams();
  const email = params.get("email") || "";
  const navigate = useNavigate();

  function handleCheck() {
    navigate("/signin");
  }

  return (
    <div className="min-h-screen bg-[#faf8f3] flex flex-col items-center px-4 py-10 overflow-x-hidden">
      {/* Logo — smaller, pinned to top */}
      <Link to="/" className="flex items-center gap-3.5 mb-16">
        <div className="w-8 h-8 rounded-full bg-[#c9a227] flex items-center justify-center text-[#0a1226] font-bold tracking-wider text-[11px]">
          CB
        </div>
        <div>
          <div className="text-[#0a1226] font-semibold leading-tight text-[13px]">
            Northvale Crest<span className="font-normal"> Pro</span>
          </div>
          <div className="text-[8px] text-gray-500 tracking-[2px] uppercase mt-0.5">
            Private Banking
          </div>
        </div>
      </Link>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="w-full max-w-md"
      >
        <div className="bg-white border border-gray-200 rounded-xl p-8 shadow-sm text-center">
          {/* Clock icon */}
          <div className="w-14 h-14 rounded-full bg-[#0a1226]/5 border border-[#0a1226]/10 flex items-center justify-center mx-auto mb-5">
            <Clock size={24} className="text-[#0a1226]" strokeWidth={1.5} />
          </div>

          <h1 className="text-[#0a1226] text-xl font-semibold mb-2">Application Processing</h1>
          <p className="text-sm text-gray-600 leading-relaxed mb-1">
            Your email address has been verified successfully.
          </p>
          <p className="text-sm text-gray-600 leading-relaxed mb-6">
            Your application is being processed and reviewed. A confirmation email will be sent to{" "}
            {email ? <span className="text-[#0a1226] font-medium">{email}</span> : "your address"} once your account has been approved.
          </p>

          <div className="bg-[#faf8f3] border border-gray-200 rounded-lg p-4 text-left mb-6">
            <div className="text-[10px] uppercase tracking-wider text-gray-500 mb-2">Next Steps</div>
            <ul className="text-xs text-gray-700 space-y-1.5">
              <li>• Application review</li>
              <li>• Account approval</li>
              <li>• Secure access to Northvale Crest Capital Private Banking</li>
            </ul>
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
          Questions? Email{" "}
          <a href="mailto:support@Northvale Crestpro.cc" className="text-[#0a1226] font-medium underline">
            support@Northvale Crestpro.cc
          </a>
        </p>
      </motion.div>
    </div>
  );
}
