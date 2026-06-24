// scripts/patch-template-icons.js
// Migrate templates from emoji heroIcon to named SVG icon
import fs from 'fs';
import path from 'path';

const dir = 'api/_lib/emailTemplates';
const files = fs.readdirSync(dir).filter(f => f.endsWith('.js') && !f.startsWith('_'));

// filename → icon name (from _base.js svgIcon set)
const ICON_MAP = {
  'welcome.js':                 'wave',
  'kycSubmitted.js':            'shield',
  'kycApproved.js':             'check',
  'kycRejected.js':             'x',
  'depositConfirmed.js':        'dollar',
  'depositPending.js':          'clock',
  'transferSent.js':            'sent',
  'transferReceived.js':        'received',
  'wireSubmitted.js':           'bank',
  'wireApproved.js':            'check',
  'wireRejected.js':            'x',
  'cryptoCashoutSubmitted.js':  'crypto',
  'cryptoCashoutApproved.js':   'check',
  'cryptoCashoutRejected.js':   'x',
  'complianceFee.js':           'bell',
  'loanApproved.js':            'doc',
  'passwordChanged.js':         'lock',
};

let changes = 0;

for (const file of files) {
  const iconName = ICON_MAP[file];
  if (!iconName) {
    console.log('• Skipping (no icon mapped): ' + file);
    continue;
  }
  const full = path.join(dir, file);
  let src = fs.readFileSync(full, 'utf8');
  const before = src;

  // Replace any heroIcon: '...' line with icon: 'iconName'
  src = src.replace(/heroIcon:\s*['"][^'"]*['"]\s*,?/g, `icon: '${iconName}',`);

  if (src !== before) {
    fs.writeFileSync(full, src);
    changes++;
    console.log(`✅ ${file} → icon: '${iconName}'`);
  } else {
    console.log(`• No change for ${file}`);
  }
}

console.log(`\n🎉 Done — ${changes} templates updated`);
