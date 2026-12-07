const fs = require('fs');
let code = fs.readFileSync('src/pages/Home.jsx', 'utf8');

code = code.replace(/Northvale CrestPro/g, 'Northvale Crest');
code = code.replace(/alt="Northvale CrestPro — Bank Beyond Boundaries"/g, 'alt="Northvale Crest — Bank Beyond Boundaries"');

fs.writeFileSync('src/pages/Home.jsx', code, 'utf8');
console.log('✅ Updated Home.jsx typography and image alt tags.');
