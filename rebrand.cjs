const fs = require('fs');
const path = require('path');

const REPLACEMENTS = [
  { from: /CrownBridge Pro/gi, to: 'Northvale Crest Capital' },
  { from: /CrownBridge/gi, to: 'Northvale Crest' },
  { from: /Crown Bridge/gi, to: 'Northvale Crest' },
  { from: /crownbridgepro\.cc/gi, to: 'northvalecrest.com' },
  { from: /crownbridgepro@gmail\.com/gi, to: 'admin@northvalecrest.com' },
  { from: /support@crownbridgepro\.cc/gi, to: 'support@northvalecrest.com' },
  { from: /crownbridge/gi, to: 'northvalecrest' },
  { from: /CROWNBRIDGE/g, to: 'NORTHVALE CREST' },
  { from: /CB-/g, to: 'NC-' },
  { from: />CB</g, to: '>NC<' },
  { from: /"CB"/g, to: '"NC"' },
  { from: /'CB'/g, to: "'NC'" },
];

let modifiedCount = 0;

function walk(dir) {
  const items = fs.readdirSync(dir);
  for (const item of items) {
    if (['node_modules', '.git', 'dist', '.vercel', '.output'].includes(item)) continue;
    const full = path.join(dir, item);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) {
      walk(full);
    } else if (/\.(jsx?|tsx?|html|json|css|md|svg)$/i.test(item)) {
      let content = fs.readFileSync(full, 'utf8');
      let changed = false;

      for (const { from, to } of REPLACEMENTS) {
        if (from.test(content)) {
          content = content.replace(from, to);
          changed = true;
        }
      }

      if (changed) {
        fs.writeFileSync(full, content, 'utf8');
        console.log('Updated:', full);
        modifiedCount++;
      }
    }
  }
}

console.log('--- Starting Rebrand to Northvale Crest Capital ---');
walk('src');
walk('api');
if (fs.existsSync('index.html')) {
  let html = fs.readFileSync('index.html', 'utf8');
  html = html.replace(/<title>.*?<\/title>/gi, '<title>Northvale Crest Capital – Private Wealth & Institutional Banking</title>');
  for (const { from, to } of REPLACEMENTS) {
    if (from.test(html)) html = html.replace(from, to);
  }
  fs.writeFileSync('index.html', html, 'utf8');
  console.log('Updated: index.html');
  modifiedCount++;
}

console.log(`\n🎉 Rebrand complete! Successfully updated ${modifiedCount} files.`);
