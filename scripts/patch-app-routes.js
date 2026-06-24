import fs from 'fs';
const FILE = 'src/App.jsx';
let src = fs.readFileSync(FILE, 'utf8');
let changes = 0;

// Add imports
if (!src.includes('VerifyEmail')) {
  src = src.replace(
    /(import SignUp from '\.\/pages\/SignUp';)/,
    `$1
import VerifyEmail from './pages/VerifyEmail';
import AccountPending from './pages/AccountPending';`
  );
  changes++;
  console.log('✅ Imports added');
}

// Add to AUTH_ROUTES so they get standalone layout
if (!src.includes("'/verify-email'")) {
  src = src.replace(
    /const AUTH_ROUTES = \['\/signin', '\/signup', '\/forgot-password', '\/admin\/signin'\];/,
    `const AUTH_ROUTES = ['/signin', '/signup', '/forgot-password', '/admin/signin', '/verify-email', '/account-pending'];`
  );
  changes++;
  console.log('✅ AUTH_ROUTES updated');
}

// Add the routes after /signup
if (!src.includes('path="/verify-email"')) {
  src = src.replace(
    /(<Route path="\/signup" element=\{<SignUp \/>\} \/>)/,
    `$1
            <Route path="/verify-email" element={<VerifyEmail />} />
            <Route path="/account-pending" element={<AccountPending />} />`
  );
  changes++;
  console.log('✅ Routes added');
}

fs.writeFileSync(FILE, src);
console.log('🎉 Done — ' + changes + ' patches applied');
