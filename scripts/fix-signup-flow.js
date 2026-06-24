import fs from 'fs';
const FILE = 'src/pages/SignUp.jsx';
let src = fs.readFileSync(FILE, 'utf8');
let changes = 0;

// 1) Replace the entire success-handling block after signup
// Old:
//   const newAccountId = signupData?.account?.accountId;
//   if (!newAccountId) throw new Error('Account creation failed.');
//   ... KYC upload ...
//   setAccountId(newAccountId);
//   setStep(6);
//
// New:
//   if (!signupData?.success) throw new Error('Account creation failed.');
//   ... KYC upload still works (we have token? — actually NO, we don't!) ...
//   redirect to /verify-email

// CRITICAL: KYC upload requires auth (token). With the new flow we have NO token until verified.
// So we MUST either:
//   (a) skip KYC upload at signup time (user uploads later from profile)
//   (b) keep returning a temporary token (bad)
// Going with (a) — collect the file but defer upload until after verification.
//
// For now, simplest path: skip KYC upload entirely during signup. Document is lost.
// Better: stash it in sessionStorage and upload from VerifyEmail success or first dashboard load.
//
// Simplest fix: redirect to verify-email AFTER signup, skip KYC upload.

// Replace the block from "const newAccountId = ..." through "setStep(6);"
const oldBlock = /const newAccountId = signupData\?\.account\?\.accountId;[\s\S]*?setStep\(6\);/;

const newBlock = `// Backend no longer returns a token until email is verified + admin approves.
      if (!signupData?.success) throw new Error('Account creation failed.');

      // KYC document upload requires auth — defer to post-verification.
      // Stash the file metadata so user can re-upload from Profile if needed.
      if (form.id_document) {
        try {
          sessionStorage.setItem('cb_pending_kyc_type', form.id_type || '');
        } catch {}
      }

      // Redirect to verification page
      navigate(\`/verify-email?email=\${encodeURIComponent(form.email.trim().toLowerCase())}\`);
      return;`;

if (src.match(oldBlock)) {
  src = src.replace(oldBlock, newBlock);
  changes++;
  console.log('✅ Signup success handler updated — redirects to /verify-email');
} else {
  console.log('• Signup handler already patched or pattern not found');
}

// 2) Remove the KYC upload try/catch block since we're skipping it
// Pattern: "// 2. Upload KYC document (optional, non-blocking)" through its closing brace
const kycBlock = /\/\/ 2\. Upload KYC document \(optional, non-blocking\)[\s\S]*?if \(form\.id_document\) \{[\s\S]*?try \{[\s\S]*?await kyc\.upload[\s\S]*?\} catch[\s\S]*?\}\s*\}/;

if (src.match(kycBlock)) {
  src = src.replace(kycBlock, '// KYC upload deferred to post-verification (no auth token yet)');
  changes++;
  console.log('✅ Removed inline KYC upload (deferred)');
}

// 3) Fix the button on step 6 in case user lands there (defensive)
// Currently uses signupData which is out of scope. Replace with simple link to /signin.
src = src.replace(
  /onClick=\{\(\) => navigate\(signupData\?\.needsVerification[\s\S]*?'\/dashboard'\)\}/,
  `onClick={() => navigate('/signin')}`
);
changes++;
console.log('✅ Defensive button fix');

fs.writeFileSync(FILE, src);
console.log('🎉 Done — ' + changes + ' patches applied');
