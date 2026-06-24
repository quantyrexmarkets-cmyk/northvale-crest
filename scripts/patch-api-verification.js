// scripts/patch-api-verification.js
// Add verifyEmail/resendCode to auth + pendingQueue/approveUser/rejectUser to admin
import fs from 'fs';

const FILE = 'src/lib/api.js';
let src = fs.readFileSync(FILE, 'utf8');
let changes = 0;

// ── 1) Modify signup() — don't store token if needsVerification ──
if (!src.includes('needsVerification')) {
  src = src.replace(
    /async signup\(payload\) \{\s*const data = await request\("\/api\/auth\/signup", \{\s*method: "POST",\s*body: JSON\.stringify\(payload\),\s*\}\);\s*if \(data\.token\) \{\s*setToken\(data\.token\);\s*setStoredUser\(data\.user\);\s*\}\s*return data;\s*\},/,
    `async signup(payload) {
    const data = await request("/api/auth/signup", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    // New flow: server returns needsVerification=true, NO token until verified+approved
    if (data.token) {
      setToken(data.token);
      setStoredUser(data.user);
    }
    return data;
  },`
  );
  changes++;
  console.log('✅ signup() updated');
}

// ── 2) Add verifyEmail + resendCode methods inside auth ──
if (!src.includes('verifyEmail')) {
  src = src.replace(
    /(async signup\(payload\) \{[\s\S]*?return data;\s*\},)/,
    `$1

  async verifyEmail(email, code) {
    return request("/api/auth/me?action=verify-email", {
      method: "POST",
      body: JSON.stringify({ email, code }),
    });
  },

  async resendCode(email) {
    return request("/api/auth/me?action=resend-code", {
      method: "POST",
      body: JSON.stringify({ email }),
    });
  },`
  );
  changes++;
  console.log('✅ auth.verifyEmail + auth.resendCode added');
}

// ── 3) Add admin methods: pendingQueue, approveUser, rejectUser ──
if (!src.includes('pendingQueue')) {
  src = src.replace(
    /(broadcast\(payload\) \{[\s\S]*?return request\("\/api\/services\?action=admin-broadcast",[\s\S]*?\}\);[\s\S]*?\},)/,
    `$1

  pendingQueue() {
    return request("/api/services?action=admin-pending-queue");
  },
  approveUser(targetUserId) {
    return request("/api/services?action=admin-approve-user", {
      method: "POST",
      body: JSON.stringify({ targetUserId }),
    });
  },
  rejectUser(targetUserId, reason) {
    return request("/api/services?action=admin-reject-user", {
      method: "POST",
      body: JSON.stringify({ targetUserId, reason }),
    });
  },`
  );
  changes++;
  console.log('✅ admin.pendingQueue + approveUser + rejectUser added');
}

fs.writeFileSync(FILE, src);
console.log('🎉 Done — ' + changes + ' patches applied');
