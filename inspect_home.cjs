const fs = require('fs');
const lines = fs.readFileSync('src/pages/Home.jsx', 'utf8').split('\n');
for (let i = 250; i < 330; i++) {
  if (lines[i]) console.log(`${i + 1}: ${lines[i]}`);
}
