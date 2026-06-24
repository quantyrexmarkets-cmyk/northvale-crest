import fs from 'fs';

// ── Update App.jsx ──
let app = fs.readFileSync('src/App.jsx', 'utf8');
if (!app.includes('AdminPendingApprovals')) {
  app = app.replace(
    /(import AdminBroadcast from '\.\/pages\/admin\/AdminBroadcast';)/,
    `$1\nimport AdminPendingApprovals from './pages/admin/AdminPendingApprovals';`
  );
  app = app.replace(
    /(<Route path="kyc" element=\{<AdminKyc \/>\} \/>)/,
    `$1\n            <Route path="pending-approvals" element={<AdminPendingApprovals />} />`
  );
  fs.writeFileSync('src/App.jsx', app);
  console.log('✅ App.jsx updated');
} else {
  console.log('• App.jsx already patched');
}

// ── Try to add to AdminLayout sidebar ──
const layoutPath = 'src/pages/admin/AdminLayout.jsx';
if (fs.existsSync(layoutPath)) {
  let layout = fs.readFileSync(layoutPath, 'utf8');
  if (!layout.includes('pending-approvals')) {
    // Find the nav items array — common pattern
    // Look for { to: '/admin/kyc', ... } and add a new entry next to it
    if (layout.match(/\{\s*to:\s*['"]\/admin\/kyc['"]/)) {
      layout = layout.replace(
        /(\{\s*to:\s*['"]\/admin\/kyc['"][^}]*\},)/,
        `$1\n  { to: '/admin/pending-approvals', label: 'Pending Approvals', icon: 'UserCheck' },`
      );
      fs.writeFileSync(layoutPath, layout);
      console.log('✅ AdminLayout nav updated (basic injection — may need manual icon import)');
    } else {
      console.log('⚠ Could not auto-add to AdminLayout nav. Add manually:');
      console.log('   { to: "/admin/pending-approvals", label: "Pending Approvals", icon: <icon> }');
    }
  } else {
    console.log('• AdminLayout already has the link');
  }
}

console.log('🎉 Done');
