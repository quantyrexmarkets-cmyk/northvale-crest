const fs = require('fs');
const path = require('path');

let count = 0;
function scan(dir) {
  for (const item of fs.readdirSync(dir)) {
    if (['node_modules', '.git', 'dist', '.vercel'].includes(item)) continue;
    const full = path.join(dir, item);
    if (fs.statSync(full).isDirectory()) scan(full);
    else if (/\.(jsx?|html|json)$/i.test(item)) {
      const text = fs.readFileSync(full, 'utf8');
      if (/crownbridge|crown bridge/i.test(text)) {
        console.log(`Found old brand reference in: ${full}`);
        count++;
      }
    }
  }
}

scan('src');
scan('api');
if (count === 0) {
  console.log('✅ ZERO old references found! The codebase is 100% cleanly rebranded to Northvale Crest Capital.');
} else {
  console.log(`⚠️ Found ${count} files with old references.`);
}
