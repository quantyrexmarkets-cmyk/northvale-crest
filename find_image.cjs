const fs = require('fs');
const path = require('path');

function search(dir) {
  for (const item of fs.readdirSync(dir)) {
    const full = path.join(dir, item);
    if (fs.statSync(full).isDirectory()) {
      search(full);
    } else if (/\.(jsx?|html)$/.test(item)) {
      const content = fs.readFileSync(full, 'utf8');
      if (/wealth|priority|img|src=/i.test(content)) {
        const lines = content.split('\n');
        lines.forEach((line, idx) => {
          if (line.toLowerCase().includes('priority') || line.toLowerCase().includes('wealth') || (line.includes('<img') && line.includes('src'))) {
            console.log(`[${full}:${idx + 1}] ${line.trim()}`);
          }
        });
      }
    }
  }
}

search('src');
