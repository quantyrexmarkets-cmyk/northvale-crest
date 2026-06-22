// Bank code configurations by country ISO code
// Maps to whichever bank coding system each country uses

export const BANK_CODES_BY_COUNTRY = {
  // ── ASIA ──
  IN: { type: 'IFSC', label: 'IFSC Code', placeholder: 'HDFC0001234', pattern: /^[A-Z]{4}0[A-Z0-9]{6}$/, hint: '11 characters · e.g. HDFC0001234' },
  PK: { type: 'IBAN', label: 'IBAN', placeholder: 'PK36SCBL0000001123456702', pattern: /^PK\d{2}[A-Z0-9]{20}$/i, hint: 'Pakistan IBAN · 24 characters' },
  BD: { type: 'Routing', label: 'Routing Number', placeholder: '090260177', pattern: /^\d{9}$/, hint: '9-digit Bangladesh routing number' },
  LK: { type: 'Branch', label: 'Branch Code', placeholder: '7010001', pattern: /^\d{7}$/, hint: '7-digit Sri Lanka branch code' },
  NP: { type: 'SWIFT', label: 'SWIFT/BIC', placeholder: 'NIBLNPKA', pattern: /^[A-Z]{6}[A-Z0-9]{2,5}$/i, hint: 'Nepal uses SWIFT for bank routing' },
  CN: { type: 'CNAPS', label: 'CNAPS Code', placeholder: '102100099996', pattern: /^\d{12}$/, hint: '12-digit China National Advanced Payment System code' },
  JP: { type: 'BankBranch', label: 'Bank & Branch Code', placeholder: '0001-001', pattern: /^\d{4}-?\d{3}$/, hint: '4-digit bank + 3-digit branch' },
  KR: { type: 'BankCode', label: 'Bank Code', placeholder: '004', pattern: /^\d{3}$/, hint: '3-digit Korean bank code' },
  TH: { type: 'BankCode', label: 'Bank Code', placeholder: '014', pattern: /^\d{3}$/, hint: '3-digit Thai bank code' },
  ID: { type: 'BankCode', label: 'Bank Code', placeholder: '014', pattern: /^\d{3,7}$/, hint: 'Indonesian bank code' },
  VN: { type: 'BankCode', label: 'Bank Code', placeholder: '970418', pattern: /^\d{6,8}$/, hint: 'Vietnamese bank code' },
  MY: { type: 'SWIFT', label: 'SWIFT/BIC', placeholder: 'MBBEMYKL', pattern: /^[A-Z]{6}[A-Z0-9]{2,5}$/i, hint: 'Malaysian banks use SWIFT' },
  PH: { type: 'SWIFT', label: 'SWIFT/BIC', placeholder: 'BOPIPHMM', pattern: /^[A-Z]{6}[A-Z0-9]{2,5}$/i, hint: 'Philippine banks use SWIFT' },
  SG: { type: 'BankCode', label: 'Bank Code', placeholder: '7171', pattern: /^\d{4}$/, hint: '4-digit Singapore bank code' },
  HK: { type: 'SWIFT', label: 'SWIFT/BIC', placeholder: 'HSBCHKHH', pattern: /^[A-Z]{6}[A-Z0-9]{2,5}$/i, hint: 'Hong Kong banks use SWIFT' },
  TW: { type: 'BankCode', label: 'Bank Code', placeholder: '004', pattern: /^\d{3,7}$/, hint: 'Taiwanese bank code' },

  // ── MIDDLE EAST ──
  AE: { type: 'IBAN', label: 'IBAN', placeholder: 'AE070331234567890123456', pattern: /^AE\d{2}\d{19}$/i, hint: 'UAE IBAN · 23 characters' },
  SA: { type: 'IBAN', label: 'IBAN', placeholder: 'SA0380000000608010167519', pattern: /^SA\d{2}[A-Z0-9]{20}$/i, hint: 'Saudi IBAN · 24 characters' },
  QA: { type: 'IBAN', label: 'IBAN', placeholder: 'QA58DOHB00001234567890ABCDEFG', pattern: /^QA\d{2}[A-Z0-9]{25}$/i, hint: 'Qatar IBAN · 29 characters' },
  KW: { type: 'IBAN', label: 'IBAN', placeholder: 'KW81CBKU0000000000001234560101', pattern: /^KW\d{2}[A-Z0-9]{26}$/i, hint: 'Kuwait IBAN · 30 characters' },
  BH: { type: 'IBAN', label: 'IBAN', placeholder: 'BH67BMAG00001299123456', pattern: /^BH\d{2}[A-Z0-9]{18}$/i, hint: 'Bahrain IBAN · 22 characters' },
  OM: { type: 'IBAN', label: 'IBAN', placeholder: 'OM810180000001299123456', pattern: /^OM\d{2}[A-Z0-9]{19}$/i, hint: 'Oman IBAN' },
  JO: { type: 'IBAN', label: 'IBAN', placeholder: 'JO94CBJO0010000000000131000302', pattern: /^JO\d{2}[A-Z0-9]{26}$/i, hint: 'Jordan IBAN · 30 characters' },
  IL: { type: 'IBAN', label: 'IBAN', placeholder: 'IL620108000000099999999', pattern: /^IL\d{2}\d{19}$/i, hint: 'Israel IBAN · 23 characters' },
  TR: { type: 'IBAN', label: 'IBAN', placeholder: 'TR330006100519786457841326', pattern: /^TR\d{2}\d{22}$/i, hint: 'Turkey IBAN · 26 characters' },
  EG: { type: 'IBAN', label: 'IBAN', placeholder: 'EG380019000500000000263180002', pattern: /^EG\d{2}[A-Z0-9]{25}$/i, hint: 'Egypt IBAN · 29 characters' },
  IQ: { type: 'IBAN', label: 'IBAN', placeholder: 'IQ98NBIQ850123456789012', pattern: /^IQ\d{2}[A-Z0-9]{19}$/i, hint: 'Iraq IBAN' },
  LB: { type: 'IBAN', label: 'IBAN', placeholder: 'LB62099900000001001901229114', pattern: /^LB\d{2}[A-Z0-9]{24}$/i, hint: 'Lebanon IBAN · 28 characters' },

  // ── EUROPE ──
  GB: { type: 'SortCode', label: 'Sort Code', placeholder: '12-34-56', pattern: /^\d{2}-?\d{2}-?\d{2}$/, hint: 'UK sort code · 6 digits' },
  IE: { type: 'IBAN', label: 'IBAN', placeholder: 'IE29AIBK93115212345678', pattern: /^IE\d{2}[A-Z]{4}\d{14}$/i, hint: 'Ireland IBAN · 22 characters' },
  DE: { type: 'IBAN', label: 'IBAN', placeholder: 'DE89370400440532013000', pattern: /^DE\d{20}$/i, hint: 'Germany IBAN · 22 characters' },
  FR: { type: 'IBAN', label: 'IBAN', placeholder: 'FR1420041010050500013M02606', pattern: /^FR\d{2}[A-Z0-9]{23}$/i, hint: 'France IBAN · 27 characters' },
  IT: { type: 'IBAN', label: 'IBAN', placeholder: 'IT60X0542811101000000123456', pattern: /^IT\d{2}[A-Z]\d{22}$/i, hint: 'Italy IBAN · 27 characters' },
  ES: { type: 'IBAN', label: 'IBAN', placeholder: 'ES9121000418450200051332', pattern: /^ES\d{22}$/i, hint: 'Spain IBAN · 24 characters' },
  NL: { type: 'IBAN', label: 'IBAN', placeholder: 'NL91ABNA0417164300', pattern: /^NL\d{2}[A-Z]{4}\d{10}$/i, hint: 'Netherlands IBAN · 18 characters' },
  BE: { type: 'IBAN', label: 'IBAN', placeholder: 'BE68539007547034', pattern: /^BE\d{14}$/i, hint: 'Belgium IBAN · 16 characters' },
  AT: { type: 'IBAN', label: 'IBAN', placeholder: 'AT611904300234573201', pattern: /^AT\d{18}$/i, hint: 'Austria IBAN · 20 characters' },
  CH: { type: 'IBAN', label: 'IBAN', placeholder: 'CH9300762011623852957', pattern: /^CH\d{2}\d{17}$/i, hint: 'Switzerland IBAN · 21 characters' },
  SE: { type: 'IBAN', label: 'IBAN', placeholder: 'SE4550000000058398257466', pattern: /^SE\d{22}$/i, hint: 'Sweden IBAN · 24 characters' },
  NO: { type: 'IBAN', label: 'IBAN', placeholder: 'NO9386011117947', pattern: /^NO\d{13}$/i, hint: 'Norway IBAN · 15 characters' },
  DK: { type: 'IBAN', label: 'IBAN', placeholder: 'DK5000400440116243', pattern: /^DK\d{16}$/i, hint: 'Denmark IBAN · 18 characters' },
  FI: { type: 'IBAN', label: 'IBAN', placeholder: 'FI2112345600000785', pattern: /^FI\d{16}$/i, hint: 'Finland IBAN · 18 characters' },
  PL: { type: 'IBAN', label: 'IBAN', placeholder: 'PL61109010140000071219812874', pattern: /^PL\d{26}$/i, hint: 'Poland IBAN · 28 characters' },
  PT: { type: 'IBAN', label: 'IBAN', placeholder: 'PT50000201231234567890154', pattern: /^PT\d{23}$/i, hint: 'Portugal IBAN · 25 characters' },
  GR: { type: 'IBAN', label: 'IBAN', placeholder: 'GR1601101250000000012300695', pattern: /^GR\d{25}$/i, hint: 'Greece IBAN · 27 characters' },
  CZ: { type: 'IBAN', label: 'IBAN', placeholder: 'CZ6508000000192000145399', pattern: /^CZ\d{22}$/i, hint: 'Czech IBAN · 24 characters' },
  RO: { type: 'IBAN', label: 'IBAN', placeholder: 'RO49AAAA1B31007593840000', pattern: /^RO\d{2}[A-Z]{4}[A-Z0-9]{16}$/i, hint: 'Romania IBAN · 24 characters' },
  HU: { type: 'IBAN', label: 'IBAN', placeholder: 'HU42117730161111101800000000', pattern: /^HU\d{26}$/i, hint: 'Hungary IBAN · 28 characters' },
  RU: { type: 'BIC', label: 'BIC Code', placeholder: '044525225', pattern: /^\d{9}$/, hint: '9-digit Russian BIC' },
  UA: { type: 'IBAN', label: 'IBAN', placeholder: 'UA213223130000026007233566001', pattern: /^UA\d{27}$/i, hint: 'Ukraine IBAN · 29 characters' },

  // ── AMERICAS ──
  US: { type: 'Routing', label: 'Routing Number (ABA)', placeholder: '021000021', pattern: /^\d{9}$/, hint: '9-digit US routing number' },
  CA: { type: 'TransitInstitution', label: 'Transit + Institution', placeholder: '12345-001', pattern: /^\d{5}-?\d{3}$/, hint: '5-digit transit + 3-digit institution' },
  MX: { type: 'CLABE', label: 'CLABE', placeholder: '032180000118359719', pattern: /^\d{18}$/, hint: '18-digit Mexican CLABE' },
  BR: { type: 'AgencyAccount', label: 'Agência + Conta', placeholder: '1234-5 / 12345-6', pattern: /^.{6,}$/, hint: 'Brazilian agency + account' },
  AR: { type: 'CBU', label: 'CBU', placeholder: '0170099220000067797370', pattern: /^\d{22}$/, hint: '22-digit Argentine CBU' },
  CL: { type: 'BankCode', label: 'Bank Code', placeholder: '012', pattern: /^\d{3,4}$/, hint: 'Chilean bank code' },
  CO: { type: 'BankCode', label: 'Bank Code', placeholder: '001', pattern: /^\d{3,4}$/, hint: 'Colombian bank code' },
  PE: { type: 'CCI', label: 'CCI', placeholder: '00219012345678901234', pattern: /^\d{20}$/, hint: '20-digit Peruvian CCI' },
  VE: { type: 'BankCode', label: 'Bank Code', placeholder: '0102', pattern: /^\d{4}$/, hint: 'Venezuelan bank code' },

  // ── OCEANIA ──
  AU: { type: 'BSB', label: 'BSB', placeholder: '062-000', pattern: /^\d{3}-?\d{3}$/, hint: '6-digit Australian BSB' },
  NZ: { type: 'BankBranch', label: 'Bank + Branch', placeholder: '01-1234', pattern: /^\d{2}-?\d{4}$/, hint: 'NZ bank-branch · 6 digits' },

  // ── AFRICA ──
  NG: { type: 'BankCode', label: 'Bank Code (NIBSS)', placeholder: '058', pattern: /^\d{3,6}$/, hint: '3-6 digit Nigerian bank code' },
  ZA: { type: 'BranchCode', label: 'Branch Code', placeholder: '632005', pattern: /^\d{6}$/, hint: '6-digit South African branch code' },
  KE: { type: 'BankCode', label: 'Bank Code', placeholder: '01', pattern: /^\d{2,3}$/, hint: '2-3 digit Kenyan bank code' },
  GH: { type: 'BankCode', label: 'Bank Code', placeholder: '030100', pattern: /^\d{6}$/, hint: '6-digit Ghana bank code' },
  EG: { type: 'IBAN', label: 'IBAN', placeholder: 'EG380019000500000000263180002', pattern: /^EG\d{2}[A-Z0-9]{25}$/i, hint: 'Egypt IBAN · 29 characters' },
  MA: { type: 'RIB', label: 'RIB', placeholder: '011 780 0001234567890123 45', pattern: /^.{20,}$/, hint: 'Moroccan RIB · 24 characters' },
  DZ: { type: 'RIB', label: 'RIB', placeholder: '00400099000123456789 12', pattern: /^.{18,}$/, hint: 'Algerian RIB · 20 digits' },
  TN: { type: 'RIB', label: 'RIB', placeholder: '04 018 0400052017 86', pattern: /^.{18,}$/, hint: 'Tunisian RIB' },
  UG: { type: 'BankCode', label: 'Bank Code', placeholder: '040', pattern: /^\d{3}$/, hint: '3-digit Uganda bank code' },
  TZ: { type: 'SWIFT', label: 'SWIFT/BIC', placeholder: 'CORUTZTZ', pattern: /^[A-Z]{6}[A-Z0-9]{2,5}$/i, hint: 'Tanzania uses SWIFT' },
  ET: { type: 'BankCode', label: 'Bank Code', placeholder: '01', pattern: /^\d{2,4}$/, hint: 'Ethiopian bank code' },
  CM: { type: 'RIB', label: 'RIB', placeholder: '10005 00021 12345678901 23', pattern: /^.{20,}$/, hint: 'Cameroon RIB · CEMAC zone' },
};

// Default fallback for unsupported countries
export const DEFAULT_BANK_CODE = {
  type: 'SWIFT',
  label: 'SWIFT/BIC Code',
  placeholder: 'BANKXX00',
  pattern: /^[A-Z]{6}[A-Z0-9]{2,5}$/i,
  hint: '8 or 11 characters SWIFT/BIC',
};

export function getBankCodeConfig(countryCode) {
  if (!countryCode) return DEFAULT_BANK_CODE;
  const key = countryCode.toUpperCase();
  return BANK_CODES_BY_COUNTRY[key] || DEFAULT_BANK_CODE;
}

// Validate a bank code against country pattern
export function validateBankCode(code, countryCode) {
  if (!code) return { valid: false, error: 'Required' };
  const cfg = getBankCodeConfig(countryCode);
  // Strip whitespace and dashes for validation
  const cleaned = code.replace(/\s|-/g, '');
  const patternCleaned = cleaned;
  if (cfg.pattern && !cfg.pattern.test(code) && !cfg.pattern.test(patternCleaned)) {
    return { valid: false, error: `Invalid ${cfg.label} format` };
  }
  return { valid: true };
}

// SWIFT is always optional (international wires)
export const SWIFT_CONFIG = {
  label: 'SWIFT/BIC (international)',
  placeholder: 'CHASUS33',
  pattern: /^[A-Z]{6}[A-Z0-9]{2,5}$/i,
  hint: 'Required for international wires · 8 or 11 chars',
};
