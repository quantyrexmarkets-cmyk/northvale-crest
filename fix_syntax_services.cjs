const fs = require('fs');
const filePath = 'api/services.js';
let lines = fs.readFileSync(filePath, 'utf8').split('\n');

// Find line 1278 or stray ');' around user-transfer-detail
const index = lines.findIndex((line, i) => i > 1250 && i < 1300 && line.trim() === ');');
if (index !== -1) {
  console.log(`Found stray ');' at line ${index + 1}`);
  // Remove lines index, index+1, index+2 if they are stray ');', '}', '}'
  lines.splice(index, 3);
  fs.writeFileSync(filePath, lines.join('\n'), 'utf8');
  console.log('Successfully fixed api/services.js syntax!');
} else {
  console.log('Stray line not found at expected position');
}
