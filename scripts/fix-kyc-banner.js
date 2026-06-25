import fs from 'fs';

const FILE = 'src/pages/DashboardOverview.jsx';
let src = fs.readFileSync(FILE, 'utf8');

// 1) Fix the snake_case bug + add separate flags for each status
src = src.replace(
  /const kycPending = profile\?\.kyc_status === 'pending';/,
  `const kycStatus = profile?.kycStatus;
  const kycNotStarted = !kycStatus || kycStatus === 'pending';
  const kycSubmitted = kycStatus === 'submitted';
  const kycRejected = kycStatus === 'rejected';
  const kycVerified = kycStatus === 'approved' || kycStatus === 'verified';
  const showKycBanner = kycNotStarted || kycSubmitted || kycRejected;`
);

// 2) Replace the banner content with status-aware copy + Verify button
src = src.replace(
  /\{kycPending && \(\s*\n\s*<motion\.div[\s\S]*?bg-gold\/\[0\.08\] border-l-2 border-gold px-4 py-3 flex items-start gap-2\.5"\s*>\s*\n\s*<AlertCircle className="w-4 h-4 text-gold flex-shrink-0 mt-0\.5" \/>\s*\n\s*<p className="text-navy\/80 text-\[11px\] font-light leading-relaxed">\s*\n\s*<span className="font-semibold">Identity verification under review\.<\/span> We are reviewing the documents you submitted\. Approval typically takes 24–48 hours\.\s*\n\s*<\/p>\s*\n\s*<\/motion\.div>\s*\n\s*\)\}/,
  `{showKycBanner && (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className={\`border-l-2 px-4 py-3 \${
            kycRejected
              ? 'bg-red-50 border-red-500'
              : kycSubmitted
                ? 'bg-gold/[0.08] border-gold'
                : 'bg-navy/[0.04] border-navy'
          }\`}
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className={\`w-4 h-4 flex-shrink-0 mt-0.5 \${
              kycRejected ? 'text-red-600' : kycSubmitted ? 'text-gold' : 'text-navy'
            }\`} />
            <div className="flex-1 min-w-0">
              <p className="text-navy/80 text-[11px] font-light leading-relaxed">
                {kycNotStarted && (
                  <>
                    <span className="font-semibold">Verify your identity to unlock full access.</span>{' '}
                    Submit a government-issued ID and a selfie to start banking with no limits.
                  </>
                )}
                {kycSubmitted && (
                  <>
                    <span className="font-semibold">Identity verification under review.</span>{' '}
                    We are reviewing the documents you submitted. Approval typically takes 24–48 hours.
                  </>
                )}
                {kycRejected && (
                  <>
                    <span className="font-semibold text-red-700">Verification was not approved.</span>{' '}
                    Please re-submit clearer documents to complete verification.
                  </>
                )}
              </p>
              {(kycNotStarted || kycRejected) && (
                <Link
                  to="/dashboard/profile"
                  className="inline-flex items-center gap-1.5 mt-2.5 px-3 py-1.5 bg-navy hover:bg-navy/90 text-cream text-[10px] font-bold tracking-[0.2em] uppercase rounded transition"
                >
                  Verify Identity
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7"/>
                  </svg>
                </Link>
              )}
            </div>
          </div>
        </motion.div>
      )}`
);

fs.writeFileSync(FILE, src);
console.log('✅ KYC banner now status-aware with correct copy + Verify Identity button');
