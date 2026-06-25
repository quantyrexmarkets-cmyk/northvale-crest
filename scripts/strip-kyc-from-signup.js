import fs from 'fs';

const FILE = 'src/pages/SignUp.jsx';
let src = fs.readFileSync(FILE, 'utf8');
const before = src;

// ─────────────────────────────────────────────────────────────
// 1) Reduce TOTAL_STEPS from 6 → 5
// ─────────────────────────────────────────────────────────────
src = src.replace(/const TOTAL_STEPS = 6;/, 'const TOTAL_STEPS = 5;');

// ─────────────────────────────────────────────────────────────
// 2) Remove id_document + id_type from form initial state
// ─────────────────────────────────────────────────────────────
src = src.replace(/\s*id_document:\s*null,\s*\n\s*id_type:\s*'passport',\s*\n/, '\n');

// ─────────────────────────────────────────────────────────────
// 3) Remove case 4 from validateStep + renumber case 5 → case 4
// ─────────────────────────────────────────────────────────────
src = src.replace(
  /case 4:\s*\n\s*if \(!form\.id_document\) \{\s*\n\s*setError\('Please upload a valid identification document\.'\);\s*\n\s*return false;\s*\n\s*\}\s*\n\s*return true;\s*\n\s*case 5:/,
  'case 4:'
);

// ─────────────────────────────────────────────────────────────
// 4) Renumber titles in the title block: step 5 → step 4, step 6 → step 5
// Order matters: do 6 first to avoid double-renaming
// ─────────────────────────────────────────────────────────────
src = src.replace(/\{step === 6 && \(\s*\n\s*<>Welcome to <span className="text-gold">CrownBridgePro<\/span><\/>\s*\n\s*\)\}/,
  '{step === 5 && (\n                  <>Welcome to <span className="text-gold">CrownBridgePro</span></>\n                )}');

src = src.replace(
  /\{step === 4 && 'Verify your identity'\}\s*\n\s*\{step === 5 && 'Secure your account'\}/,
  "{step === 4 && 'Secure your account'}"
);

src = src.replace(
  /\{step === 4 && 'Upload a government-issued ID for KYC compliance\.'\}\s*\n\s*\{step === 5 && 'Create a strong password to protect your wealth\.'\}\s*\n\s*\{step === 6 && 'Your private account has been created successfully\.'\}/,
  "{step === 4 && 'Create a strong password to protect your wealth.'}\n                {step === 5 && 'Your private account has been created successfully.'}"
);

// ─────────────────────────────────────────────────────────────
// 5) Delete the entire step 4 KYC block (lines ~877-965)
// Pattern: from "{step === 4 && (" through its closing ")}"
// We need to be precise — match the full block by capturing until the matching close.
// The block ends right before "{step === 5 && ("
// ─────────────────────────────────────────────────────────────
const step4BlockRegex = /\{step === 4 && \(\s*\n\s*<div className="space-y-7">[\s\S]*?<\/div>\s*\n\s*\)\}\s*\n\s*\{step === 5 && \(/;
src = src.replace(step4BlockRegex, '{step === 4 && (');

// ─────────────────────────────────────────────────────────────
// 6) Renumber the password step body: step 5 → step 4
// (We already removed the "{step === 4 && (" wrapper from KYC and replaced it with the password's wrapper,
//  but the original password block still says step === 5. We need to make sure no double wrappers exist.)
// 
// Actually: after step 5 above, the password block now opens with "{step === 4 && (" which is correct.
// But we need to remove the OLD "{step === 5 && (" that was the password's original opener.
// ─────────────────────────────────────────────────────────────
// Since we replaced "{step === 4 && (..KYC..)} {step === 5 && (" with "{step === 4 && (",
// the password block now has the correct opening. Good.

// 7) Renumber step 6 success page → step 5
src = src.replace(/\{step === 6 && \(\s*\n\s*<div className="space-y-8">/,
  '{step === 5 && (\n                <div className="space-y-8">');

// ─────────────────────────────────────────────────────────────
// 8) Update handleSubmit trigger: step === 5 → step === 4
// (Bottom CTA button)
// ─────────────────────────────────────────────────────────────
src = src.replace(
  /onClick=\{step === 5 \? handleSubmit : nextStep\}/g,
  'onClick={step === 4 ? handleSubmit : nextStep}'
);
src = src.replace(
  /\{loading \? 'Processing\.\.\.' : step === 5 \? 'Create Account' : 'Continue'\}/g,
  "{loading ? 'Processing...' : step === 4 ? 'Create Account' : 'Continue'}"
);

// ─────────────────────────────────────────────────────────────
// 9) Remove the sessionStorage stash for KYC (no longer used)
// ─────────────────────────────────────────────────────────────
src = src.replace(
  /\s*\/\/ KYC document upload requires auth — defer to post-verification\.\s*\n\s*\/\/ Stash the file metadata so user can re-upload from Profile if needed\.\s*\n\s*if \(form\.id_document\) \{\s*\n\s*try \{\s*\n\s*sessionStorage\.setItem\('cb_pending_kyc_type', form\.id_type \|\| ''\);\s*\n\s*\} catch \{\}\s*\n\s*\}/,
  ''
);

// Verify changes were made
if (src === before) {
  console.error('❌ No changes applied — patterns did not match');
  process.exit(1);
}

fs.writeFileSync(FILE, src);
console.log('✅ SignUp.jsx KYC removal complete');
console.log('   - TOTAL_STEPS: 6 → 5');
console.log('   - Removed id_document + id_type from form state');
console.log('   - Deleted step 4 KYC block');
console.log('   - Renumbered: password step 5 → 4, success step 6 → 5');
console.log('   - Removed sessionStorage KYC stash');
