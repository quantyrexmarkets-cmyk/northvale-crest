import { useSearchParams, Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

export default function AccountPending() {
  const [params] = useSearchParams();
  const email = params.get("email") || "";
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#faf8f3] flex items-center justify-center px-4 py-12 overflow-x-hidden">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-lg"
      >
        {/* Logo lockup */}
        <Link to="/" className="flex items-center gap-3 mb-12">
          <div className="w-11 h-11 rounded-full bg-[#c9a227] flex items-center justify-center text-[#0a1226] font-bold tracking-wider text-sm">
            CB
          </div>
          <div>
            <div className="text-[#0a1226] font-semibold text-[15px] leading-tight">
              CrownBridge<span className="font-light"> Pro</span>
            </div>
            <div className="text-[9px] text-gray-500 tracking-[2.5px] uppercase mt-0.5">
              Private Banking
            </div>
          </div>
        </Link>

        {/* Status card */}
        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
          {/* Header strip */}
          <div className="bg-[#0a1226] px-7 py-4 border-b border-[#c9a227]/30">
            <div className="text-[10px] text-[#c9a227] tracking-[2.5px] uppercase font-medium">
              Application Status
            </div>
            <div className="text-white text-base font-medium mt-1">
              Under review
            </div>
          </div>

          {/* Body */}
          <div className="px-7 py-7">
            <p className="text-[15px] text-gray-800 leading-relaxed font-light mb-4">
              Your email address has been verified successfully.
            </p>
            <p className="text-[14px] text-gray-600 leading-relaxed font-light mb-7">
              Your application is now with our compliance team for review.
              A confirmation will be sent to{" "}
              <span className="text-[#0a1226] font-medium">{email || "your registered email"}</span>{" "}
              once your account has been approved.
            </p>

            {/* Reference info */}
            <div className="border-t border-gray-200 pt-5 mb-6">
              <div className="grid grid-cols-2 gap-4 text-[13px]">
                <div>
                  <div className="text-[10px] text-gray-500 tracking-[2px] uppercase mb-1 font-medium">
                    Email
                  </div>
                  <div className="text-[#0a1226] font-medium truncate">
                    {email || "—"}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-gray-500 tracking-[2px] uppercase mb-1 font-medium">
                    Expected response
                  </div>
                  <div className="text-[#0a1226] font-medium">
                    1 – 4 hours
                  </div>
                </div>
              </div>
            </div>

            {/* Process steps */}
            <div className="bg-[#faf8f3] border border-gray-200 rounded-md p-5 mb-7">
              <div className="text-[10px] text-gray-500 tracking-[2px] uppercase mb-3 font-medium">
                Process
              </div>
              <ol className="space-y-2.5 text-[13px] text-gray-700 font-light">
                <li className="flex items-center gap-3">
                  <span className="w-5 h-5 rounded-full bg-green-100 text-green-700 flex items-center justify-center text-[11px] font-semibold shrink-0">
                    ✓
                  </span>
                  <span>Email verification</span>
                </li>
                <li className="flex items-center gap-3">
                  <span className="w-5 h-5 rounded-full bg-[#c9a227]/15 text-[#8a6f10] flex items-center justify-center text-[11px] font-semibold shrink-0">
                    2
                  </span>
                  <span className="text-[#0a1226]">Compliance review</span>
                </li>
                <li className="flex items-center gap-3">
                  <span className="w-5 h-5 rounded-full bg-gray-100 text-gray-500 flex items-center justify-center text-[11px] font-semibold shrink-0">
                    3
                  </span>
                  <span className="text-gray-500">Account activation</span>
                </li>
                <li className="flex items-center gap-3">
                  <span className="w-5 h-5 rounded-full bg-gray-100 text-gray-500 flex items-center justify-center text-[11px] font-semibold shrink-0">
                    4
                  </span>
                  <span className="text-gray-500">Full banking access</span>
                </li>
              </ol>
            </div>

            <button
              onClick={() => navigate("/signin")}
              className="w-full bg-[#0a1226] hover:bg-[#1a2a4e] text-white py-3 rounded-md text-[13px] font-medium tracking-[0.5px] flex items-center justify-center gap-2 transition"
            >
              Return to sign in
              <ArrowRight size={14} />
            </button>
          </div>
        </div>

        {/* Footer support */}
        <div className="mt-7 text-center">
          <p className="text-[12px] text-gray-500 font-light">
            For assistance, contact{" "}
            <a
              href="mailto:support@crownbridgepro.cc"
              className="text-[#0a1226] font-medium underline underline-offset-2"
            >
              support@crownbridgepro.cc
            </a>
          </p>
          <p className="text-[10px] text-gray-400 mt-3 tracking-wider">
            © {new Date().getFullYear()} CrownBridge Pro · Private Banking
          </p>
        </div>
      </motion.div>
    </div>
  );
}
