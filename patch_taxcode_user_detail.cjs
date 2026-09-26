const fs = require('fs');
const filePath = 'api/services.js';
let code = fs.readFileSync(filePath, 'utf8');

const oldPayload = `role: u.role || "user",
          kycStatus: u.kycStatus`;

const newPayload = `role: u.role || "user",
          kycStatus: u.kycStatus,
          taxCode: u.taxCode || null`;

if (code.includes(oldPayload)) {
  code = code.replace(oldPayload, newPayload);
  fs.writeFileSync(filePath, code, 'utf8');
  console.log("Successfully added taxCode to user payload in admin-user-detail!");
} else {
  console.log("oldPayload string not matched exactly, checking context...");
}
