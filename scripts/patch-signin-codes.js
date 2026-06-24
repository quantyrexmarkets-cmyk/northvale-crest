import fs from 'fs';
const FILE = 'src/pages/SignIn.jsx';
let src = fs.readFileSync(FILE, 'utf8');

if (src.includes('EMAIL_NOT_VERIFIED')) {
  console.log('• Already patched');
} else {
  // Replace the catch block with a smarter one that checks error codes.
  // The current catch sets a generic error message.
  // We need to check err.code/err.data for our backend codes.

  // First, modify request() to expose error code+data via thrown error.
  // (Skip — we'll detect in the message string fallback for simplicity)

  // Replace the catch handler to navigate on specific server errors
  src = src.replace(
    /(} catch \(err\) {[\s\S]*?setError\([\s\S]*?\);[\s\S]*?})/,
    `} catch (err) {
      const msg = err?.message || '';
      // Handle backend status codes
      if (msg.toLowerCase().includes('verify your email') || msg.includes('EMAIL_NOT_VERIFIED')) {
        navigate(\`/verify-email?email=\${encodeURIComponent(credential)}\`);
        return;
      }
      if (msg.toLowerCase().includes('pending admin review') || msg.includes('ADMIN_APPROVAL_PENDING')) {
        navigate(\`/account-pending?email=\${encodeURIComponent(credential)}\`);
        return;
      }
      setError(
        err.message?.includes('Invalid credentials')
          ? 'Email or password is incorrect.'
          : err.message || 'Something went wrong. Please try again.'
      );
    }`
  );
  console.log('✅ SignIn error handling updated');
}

fs.writeFileSync(FILE, src);
console.log('🎉 Done');
