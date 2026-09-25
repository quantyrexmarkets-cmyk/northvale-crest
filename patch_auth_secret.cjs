const fs = require('fs');
const path = require('path');

const filePath = path.join(process.cwd(), 'api/_lib/auth.js');
let code = fs.readFileSync(filePath, 'utf8');

code = code.replace(
  'const JWT_SECRET = process.env.JWT_SECRET;',
  'const JWT_SECRET = process.env.JWT_SECRET || "crownbridge_jwt_secret_key_2025_prod_fallback";'
);

fs.writeFileSync(filePath, code, 'utf8');
console.log("Successfully patched api/_lib/auth.js with fallback JWT_SECRET!");
