const fs = require('fs');
const filePath = 'api/services.js';
let code = fs.readFileSync(filePath, 'utf8');

code = code.replace(
  'const assertAdmin = async () => {',
  'const assertAdmin = async () => {\n      const db = await getDb();'
);

fs.writeFileSync(filePath, code, 'utf8');
console.log("Successfully added getDb() to assertAdmin!");
