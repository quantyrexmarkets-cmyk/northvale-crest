import fs from 'fs';

const FILE = 'src/pages/DashboardProfile.jsx';
let src = fs.readFileSync(FILE, 'utf8');

// 1) Add useSearchParams to react-router-dom import if not there
if (!src.includes('useSearchParams')) {
  src = src.replace(
    /import \{ ([^}]+) \} from ['"]react-router-dom['"];?/,
    (match, imports) => {
      if (imports.includes('useSearchParams')) return match;
      return `import { ${imports.trim()}, useSearchParams } from 'react-router-dom';`;
    }
  );
  // Fallback if no existing react-router-dom import
  if (!src.includes('useSearchParams')) {
    src = src.replace(
      /(import \{ useState, useEffect, useRef \} from 'react';)/,
      `$1\nimport { useSearchParams } from 'react-router-dom';`
    );
  }
}

// 2) Add useEffect to auto-open modal when ?verify=1 is in URL
if (!src.includes("get('verify')")) {
  // Find the line with showKycFlow state and add the auto-open effect right after it
  src = src.replace(
    /(const \[showKycFlow, setShowKycFlow\] = useState\(false\);)/,
    `$1
  const [searchParams, setSearchParams] = useSearchParams();

  useEffect(() => {
    if (searchParams.get('verify') === '1') {
      setShowKycFlow(true);
      // Clean URL so it doesn't reopen on refresh
      const next = new URLSearchParams(searchParams);
      next.delete('verify');
      setSearchParams(next, { replace: true });
    }
  }, [searchParams, setSearchParams]);`
  );
}

fs.writeFileSync(FILE, src);
console.log('✅ DashboardProfile auto-opens KYC modal when ?verify=1');
