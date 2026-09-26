const fs = require('fs');
const filePath = 'src/pages/admin/AdminUserDetail.jsx';
let code = fs.readFileSync(filePath, 'utf8');

// Replace generateRandomTaxCode to also save automatically
const oldGen = `const generateRandomTaxCode = () => {
    const prefix = user?.country || 'US';
    const rand1 = Math.floor(1000 + Math.random() * 9000);
    const rand2 = Math.floor(1000 + Math.random() * 9000);
    const generated = \`TAX-\${prefix}-\${rand1}-\${rand2}\`;
    setTaxCodeInput(generated);
  };`;

const newGen = `const generateRandomTaxCode = async () => {
    const prefix = user?.country || 'US';
    const rand1 = Math.floor(1000 + Math.random() * 9000);
    const rand2 = Math.floor(1000 + Math.random() * 9000);
    const generated = \`TAX-\${prefix}-\${rand1}-\${rand2}\`;
    setTaxCodeInput(generated);
    await handleSaveTaxCode(generated);
  };`;

code = code.replace(oldGen, newGen);

fs.writeFileSync(filePath, code, 'utf8');
console.log("Successfully updated generateRandomTaxCode in AdminUserDetail.jsx!");
