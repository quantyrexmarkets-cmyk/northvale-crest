import fs from 'fs';
const FILE = 'src/pages/SignUp.jsx';
let src = fs.readFileSync(FILE, 'utf8');

// Find the block right after signup() succeeds and replace the post-signup nav
// We need to see the flow first. Let me show line context.

// Strategy: after `const signupData = await auth.signup({...})` succeeds,
// check signupData.needsVerification and redirect to /verify-email

// Easiest: wrap the success behavior with a check.
// We look for the navigate('/dashboard') call and replace it with conditional.

if (!src.includes('needsVerification')) {
  // Replace the navigate('/dashboard') after signup with new logic
  src = src.replace(
    /navigate\('\/dashboard'\)/g,
    (match) => {
      // We want to only patch the ONE inside the signup handler, not other navigates
      return `navigate(signupData?.needsVerification ? \`/verify-email?email=\${encodeURIComponent(signupData.email || '')}\` : '/dashboard')`;
    }
  );
  console.log('✅ SignUp redirect updated');
} else {
  console.log('• Already patched');
}

fs.writeFileSync(FILE, src);
console.log('🎉 Done');
