import fs from 'fs';

const FILE = 'src/lib/api.js';
let src = fs.readFileSync(FILE, 'utf8');

if (src.includes('deleteUser')) {
  console.log('• Already patched');
  process.exit(0);
}

// Add deleteUser after rejectUser
src = src.replace(
  /(rejectUser\(targetUserId, reason\) \{[\s\S]*?\}\);[\s\S]*?\},)/,
  `$1

  deleteUser(targetUserId, confirmEmail) {
    return request("/api/services?action=admin-delete-user", {
      method: "POST",
      body: JSON.stringify({ targetUserId, confirmEmail }),
    });
  },`
);

fs.writeFileSync(FILE, src);
console.log('✅ admin.deleteUser() added');
