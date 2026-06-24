// scripts/patch-template-status.js
// Migrate all email templates from old heroBg props to new `status` field.
import fs from 'fs';
import path from 'path';

const dir = 'api/_lib/emailTemplates';
const files = fs.readdirSync(dir).filter(f => f.endsWith('.js') && !f.startsWith('_'));

// Map filename → status keyword
const STATUS_MAP = {
  'welcome.js':                   'info',
  'kycSubmitted.js':              'pending',
  'kycApproved.js':               'success',
  'kycRejected.js':               'failed',
  'depositConfirmed.js':          'success',
  'depositPending.js':            'pending',
  'transferSent.js':              'info',
  'transferReceived.js':          'success',
  'wireSubmitted.js':             'pending',
  'wireApproved.js':              'success',
  'wireRejected.js':              'failed',
  'cryptoCashoutSubmitted.js':    'pending',
  'cryptoCashoutApproved.js':     'success',
  'cryptoCashoutRejected.js':     'failed',
  'complianceFee.js':             'pending',
  'loanApproved.js':              'success',
  'passwordChanged.js':           'security',
};

let changes = 0;

for (const file of files) {
  const status = STATUS_MAP[file];
  if (!status) {
    console.log('• Skipping (no status mapped): ' + file);
    continue;
  }
  const full = path.join(dir, file);
  let src = fs.readFileSync(full, 'utf8');
  const before = src;

  // Remove any existing heroBg line
  src = src.replace(/\s*heroBg:\s*['"][^'"]*['"]\s*,?\s*\n/g, '\n');

  // Inject `status:` right after heroIcon line if not already present
  if (!src.includes(`status: '${status}'`) && !src.includes(`status: "${status}"`)) {
    src = src.replace(
      /(heroIcon:\s*['"][^'"]*['"]\s*,)/,
      `$1\n      status: '${status}',`
    );
  }

  if (src !== before) {
    fs.writeFileSync(full, src);
    changes++;
    console.log(`✅ Updated ${file} → status: '${status}'`);
  } else {
    console.log(`• No change for ${file} (already migrated)`);
  }
}

console.log(`\n🎉 Done — ${changes} templates updated`);
