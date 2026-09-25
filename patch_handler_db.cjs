const fs = require('fs');
const filePath = 'api/services.js';
let code = fs.readFileSync(filePath, 'utf8');

code = code.replace(
  'const action = req.query.action;',
  'const db = await getDb();\n  const action = req.query.action;'
);

fs.writeFileSync(filePath, code, 'utf8');
console.log("Successfully added 'const db = await getDb();' to top of handler in api/services.js!");
