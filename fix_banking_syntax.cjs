const fs = require('fs');
const filePath = 'api/banking.js';
let lines = fs.readFileSync(filePath, 'utf8').split('\n');

// Find line 271: '_id: transferId,' right after '});'
const idx = lines.findIndex((l, i) => i > 250 && i < 300 && l.trim() === '});' && lines[i+1]?.trim() === '_id: transferId,');

if (idx !== -1) {
  console.log(`Found duplicate block at line ${idx + 2}`);
  // Delete lines idx+1 through idx+10 (10 lines)
  lines.splice(idx + 1, 10);
  fs.writeFileSync(filePath, lines.join('\n'), 'utf8');
  console.log('Successfully fixed api/banking.js syntax!');
} else {
  console.log('Duplicate block not found at expected position');
}
