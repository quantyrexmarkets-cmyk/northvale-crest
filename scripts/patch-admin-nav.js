import fs from 'fs';

const FILE = 'src/pages/admin/AdminLayout.jsx';
let src = fs.readFileSync(FILE, 'utf8');

if (src.includes('pending-approvals')) {
  console.log('• Already patched');
  process.exit(0);
}

// 1) Add UserCheck icon to imports
src = src.replace(
  /(import \{\s*LayoutDashboard, Users, ShieldCheck, Globe2, Bitcoin, Wallet,)\s*\n\s*(Megaphone, LogOut, Menu, X\s*\n\} from 'lucide-react';)/,
  `$1\n  Megaphone, LogOut, Menu, X, UserCheck\n} from 'lucide-react';`
);

// 2) Add nav item right after KYC Queue
src = src.replace(
  /(\{ path: '\/admin\/kyc', label: 'KYC Queue', icon: ShieldCheck \},)/,
  `$1\n  { path: '/admin/pending-approvals', label: 'Pending Approvals', icon: UserCheck },`
);

fs.writeFileSync(FILE, src);
console.log('✅ AdminLayout patched');
