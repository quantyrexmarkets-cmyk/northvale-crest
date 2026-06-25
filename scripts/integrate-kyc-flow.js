import fs from 'fs';

const FILE = 'src/pages/DashboardProfile.jsx';
let src = fs.readFileSync(FILE, 'utf8');
const before = src;

// 1) Add import for KycVerificationFlow
if (!src.includes('KycVerificationFlow')) {
  // Find the last import line and add after it
  src = src.replace(
    /(import .+ from ['"]\.\.\/lib\/api['"];?)\n/,
    `$1\nimport KycVerificationFlow from '../components/KycVerificationFlow';\n`
  );
  // Fallback: if above didn't match, just add after first import
  if (!src.includes('KycVerificationFlow')) {
    src = src.replace(
      /(import .+ from ['"][^'"]+['"];?\n)/,
      `$1import KycVerificationFlow from '../components/KycVerificationFlow';\n`
    );
  }
}

// 2) Add showKycFlow state inside the component
// Find a useState declaration we can anchor on
if (!src.includes('showKycFlow')) {
  // Most React components have const [toast, setToast] = useState... near the top
  // We'll add ours nearby. Look for the first useState in the default exported component.
  src = src.replace(
    /(const \[toast, setToast\] = useState\([^)]*\);)/,
    `$1\n  const [showKycFlow, setShowKycFlow] = useState(false);`
  );
  // Fallback
  if (!src.includes('showKycFlow')) {
    src = src.replace(
      /(export default function \w+\(\)\s*\{)/,
      `$1\n  const [showKycFlow, setShowKycFlow] = useState(false);`
    );
  }
}

// 3) Update <KycRow /> usage to pass onVerify
src = src.replace(
  /<KycRow status=\{profile\.kycStatus\} \/>/,
  '<KycRow status={profile.kycStatus} onVerify={() => setShowKycFlow(true)} />'
);

// 4) Update KycRow function signature to accept onVerify + add "Verify Identity" button
// Find the existing KycRow function and inject the button after the status badge
src = src.replace(
  /function KycRow\(\{ status \}\) \{/,
  'function KycRow({ status, onVerify }) {'
);

// Inject the verify button — show it when status is pending/rejected/submitted (NOT verified/approved)
src = src.replace(
  /(\{cfg\.desc && <p className="text-navy\/60 text-xs font-light mt-1 leading-relaxed">\{cfg\.desc\}<\/p>\})/,
  `$1
            {(status === 'pending' || status === 'rejected' || !status) && onVerify && (
              <button
                onClick={onVerify}
                className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 bg-gold hover:bg-gold/90 text-navy text-[10px] font-bold tracking-[0.2em] uppercase rounded transition"
              >
                Verify Identity
                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7"/></svg>
              </button>
            )}
            {status === 'submitted' && (
              <p className="text-navy/40 text-[10px] mt-2 italic">No action needed — review in progress.</p>
            )}`
);

// 5) Mount the KycVerificationFlow modal at the bottom of the component
// Add it inside the existing AnimatePresence wrapper (for the toast) — or alongside it
// Find the closing of the main motion.div, before final return closing tags
// Easiest: add right before the toast AnimatePresence
if (!src.includes('<KycVerificationFlow')) {
  src = src.replace(
    /(\{\/\* ═════ TOAST ═════ \*\/\}\s*\n\s*<AnimatePresence>)/,
    `{/* ═════ KYC VERIFICATION FLOW ═════ */}
      <AnimatePresence>
        {showKycFlow && (
          <KycVerificationFlow
            onClose={() => setShowKycFlow(false)}
            onSuccess={() => { setShowKycFlow(false); load(); }}
          />
        )}
      </AnimatePresence>

      $1`
  );
}

if (src === before) {
  console.error('❌ No changes applied');
  process.exit(1);
}

fs.writeFileSync(FILE, src);
console.log('✅ DashboardProfile.jsx integrated with KycVerificationFlow');
