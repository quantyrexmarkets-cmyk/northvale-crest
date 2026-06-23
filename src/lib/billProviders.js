// Bill providers per country. Falls back to GENERIC for any country not listed.
// Used by DashboardBills.jsx

export const BILL_CATEGORIES = [
  { key: 'electricity', label: 'Electricity', icon: 'Zap', color: 'amber' },
  { key: 'airtime',     label: 'Airtime',     icon: 'Smartphone', color: 'green' },
  { key: 'tv',          label: 'TV / Cable',  icon: 'Tv', color: 'purple' },
  { key: 'internet',    label: 'Internet',    icon: 'Wifi', color: 'blue' },
  { key: 'water',       label: 'Water',       icon: 'Droplet', color: 'cyan' },
  { key: 'government',  label: 'Government',  icon: 'Landmark', color: 'navy' },
];

const GENERIC = {
  electricity: ['National Electric Co.', 'Regional Power Authority', 'City Power'],
  airtime:     ['Local Mobile', 'National Telecom', 'City Mobile', 'Express Telecom'],
  tv:          ['Premium TV', 'National Cable', 'Sky View', 'Star Network'],
  internet:    ['Fast Net', 'National Broadband', 'City Fiber', 'Express Internet'],
  water:       ['City Water Board', 'Regional Water Authority'],
  government:  ['Income Tax', 'Property Tax', 'Vehicle License', 'Municipal Fees'],
};

export const BILL_PROVIDERS = {
  // ─────────── AFRICA ───────────
  NG: {
    electricity: ['EKEDC', 'IKEDC', 'AEDC', 'KEDCO', 'PHED', 'EEDC', 'IBEDC', 'JEDC', 'KAEDCO'],
    airtime:     ['MTN', 'Airtel', 'Glo', '9mobile'],
    tv:          ['DStv', 'GOtv', 'StarTimes', 'Showmax'],
    internet:    ['Spectranet', 'Smile', 'Swift', 'ipNX', 'FiberOne'],
    water:       ['Lagos Water Corp.', 'FCT Water Board', 'Abuja Water'],
    government:  ['LIRS Tax', 'FIRS Tax', 'Vehicle License', 'TIN Renewal'],
  },
  KE: {
    electricity: ['Kenya Power (KPLC)'],
    airtime:     ['Safaricom', 'Airtel Kenya', 'Telkom Kenya'],
    tv:          ['DStv Kenya', 'GOtv Kenya', 'StarTimes Kenya', 'Zuku TV'],
    internet:    ['Safaricom Home', 'Zuku Fiber', 'Faiba', 'Liquid Telecom'],
    water:       ['Nairobi Water', 'Mombasa Water', 'Kisumu Water'],
    government:  ['KRA Tax', 'NHIF', 'NSSF', 'County Rates'],
  },
  GH: {
    electricity: ['ECG', 'NEDCo'],
    airtime:     ['MTN Ghana', 'Vodafone Ghana', 'AirtelTigo'],
    tv:          ['DStv Ghana', 'GOtv Ghana', 'StarTimes Ghana'],
    internet:    ['Surfline', 'Vodafone Broadband', 'MTN Fibre'],
    water:       ['Ghana Water Company'],
    government:  ['GRA Tax', 'SSNIT', 'DVLA'],
  },
  ZA: {
    electricity: ['Eskom', 'City Power', 'Tshwane Electricity', 'Cape Town Electricity'],
    airtime:     ['Vodacom', 'MTN', 'Cell C', 'Telkom Mobile'],
    tv:          ['DStv', 'OpenView', 'StarSat'],
    internet:    ['Telkom', 'Vumatel', 'Afrihost', 'Webafrica'],
    water:       ['Joburg Water', 'Cape Town Water', 'eThekwini Water'],
    government:  ['SARS Tax', 'TV Licence', 'Vehicle Renewal'],
  },
  EG: {
    electricity: ['EEHC', 'Cairo Electricity'],
    airtime:     ['Vodafone Egypt', 'Orange Egypt', 'Etisalat Egypt', 'WE'],
    tv:          ['OSN', 'beIN', 'Nilesat'],
    internet:    ['TE Data', 'Orange ADSL', 'Vodafone DSL'],
    water:       ['Cairo Water', 'Alexandria Water'],
    government:  ['Egyptian Tax Authority', 'Real Estate Tax'],
  },
  MA: {
    electricity: ['ONEE', 'Lydec', 'Redal'],
    airtime:     ['Maroc Telecom', 'Orange Maroc', 'inwi'],
    tv:          ['Canal+ Maroc', 'beIN Sports'],
    internet:    ['Maroc Telecom Fiber', 'Orange Fibre'],
    water:       ['ONEE Eau', 'Lydec', 'Redal'],
    government:  ['DGI Tax', 'CNSS'],
  },

  // ─────────── ASIA ───────────
  IN: {
    electricity: ['Tata Power', 'BSES Rajdhani', 'BSES Yamuna', 'MSEDCL', 'KSEB', 'TNEB', 'BESCOM', 'CESC'],
    airtime:     ['Jio', 'Airtel', 'Vi', 'BSNL'],
    tv:          ['Tata Play', 'Dish TV', 'Airtel Digital TV', 'Sun Direct', 'D2H'],
    internet:    ['Airtel Xstream', 'Jio Fiber', 'ACT Fibernet', 'Hathway', 'BSNL'],
    water:       ['DJB Delhi', 'BWSSB Bangalore', 'MCGM Mumbai', 'KWA Kerala'],
    government:  ['Income Tax', 'GST', 'Property Tax', 'Vehicle Tax', 'PAN Renewal'],
  },
  PK: {
    electricity: ['K-Electric', 'LESCO', 'IESCO', 'PESCO', 'GEPCO'],
    airtime:     ['Jazz', 'Zong', 'Telenor', 'Ufone'],
    tv:          ['PTCL Smart TV', 'StarTimes Pakistan'],
    internet:    ['PTCL', 'StormFiber', 'Nayatel', 'Wateen'],
    water:       ['KWSB Karachi', 'WASA Lahore', 'WASA Rawalpindi'],
    government:  ['FBR Tax', 'Property Tax', 'Vehicle Token'],
  },
  BD: {
    electricity: ['DESCO', 'DPDC', 'BPDB', 'WZPDCL'],
    airtime:     ['Grameenphone', 'Robi', 'Banglalink', 'Teletalk'],
    tv:          ['Akash DTH', 'Realview', 'Beximco'],
    internet:    ['BTCL', 'Link3', 'AmberIT', 'Carnival'],
    water:       ['WASA Dhaka', 'WASA Chittagong'],
    government:  ['NBR Tax', 'BRTA Vehicle'],
  },
  ID: {
    electricity: ['PLN'],
    airtime:     ['Telkomsel', 'XL Axiata', 'Indosat Ooredoo', 'Tri', 'Smartfren'],
    tv:          ['Indihome TV', 'Transvision', 'K-Vision', 'MNC Vision'],
    internet:    ['IndiHome', 'First Media', 'Biznet', 'MyRepublic'],
    water:       ['PAM Jaya', 'PDAM Surabaya', 'PDAM Bandung'],
    government:  ['DJP Tax', 'BPJS', 'PBB'],
  },
  PH: {
    electricity: ['Meralco', 'Visayan Electric', 'Davao Light'],
    airtime:     ['Globe', 'Smart', 'DITO', 'Sun Cellular'],
    tv:          ['Cignal TV', 'Sky Cable', 'GSAT'],
    internet:    ['PLDT Home', 'Globe At Home', 'Converge', 'Sky Fiber'],
    water:       ['Maynilad', 'Manila Water'],
    government:  ['BIR Tax', 'SSS', 'PhilHealth'],
  },
  TH: {
    electricity: ['MEA Bangkok', 'PEA Provincial'],
    airtime:     ['AIS', 'TrueMove H', 'dtac', 'NT'],
    tv:          ['TrueVisions', 'AIS Play', 'GMM Z'],
    internet:    ['TrueOnline', 'AIS Fibre', '3BB', 'NT'],
    water:       ['MWA Bangkok', 'PWA Provincial'],
    government:  ['Revenue Department', 'Social Security'],
  },
  VN: {
    electricity: ['EVN HCMC', 'EVN Hanoi', 'EVN Central'],
    airtime:     ['Viettel', 'Vinaphone', 'Mobifone', 'Vietnamobile'],
    tv:          ['K+ Vietnam', 'VTVcab', 'SCTV'],
    internet:    ['VNPT', 'Viettel Fiber', 'FPT Telecom'],
    water:       ['Sawaco HCMC', 'Hawacom Hanoi'],
    government:  ['Tax General Department', 'Social Insurance'],
  },
  MY: {
    electricity: ['TNB', 'SESB Sabah', 'SEB Sarawak'],
    airtime:     ['Maxis', 'Celcom', 'Digi', 'U Mobile', 'Yes'],
    tv:          ['Astro', 'Unifi TV', 'NJOI'],
    internet:    ['Unifi', 'Maxis Fibre', 'TIME Fibre', 'Celcom Home'],
    water:       ['Air Selangor', 'PBA Penang', 'SAJ Johor'],
    government:  ['LHDN Tax', 'EPF', 'SOCSO', 'JPJ Road Tax'],
  },
  SG: {
    electricity: ['SP Group', 'Geneco', 'Tuas Power', 'Sembcorp'],
    airtime:     ['Singtel', 'StarHub', 'M1', 'Circles.Life'],
    tv:          ['Singtel TV', 'StarHub TV'],
    internet:    ['Singtel Fibre', 'StarHub Fibre', 'M1 Fibre', 'MyRepublic'],
    water:       ['PUB Singapore'],
    government:  ['IRAS Tax', 'CPF', 'HDB'],
  },
  CN: {
    electricity: ['State Grid', 'China Southern Power'],
    airtime:     ['China Mobile', 'China Unicom', 'China Telecom'],
    tv:          ['CCTV', 'iQIYI', 'Youku', 'Tencent Video'],
    internet:    ['China Telecom', 'China Unicom Broadband', 'China Mobile Broadband'],
    water:       ['Beijing Waterworks', 'Shanghai Waterworks'],
    government:  ['State Tax Administration', 'Social Insurance'],
  },
  JP: {
    electricity: ['TEPCO', 'KEPCO', 'Chubu Electric', 'Tohoku Electric'],
    airtime:     ['NTT Docomo', 'au by KDDI', 'SoftBank', 'Rakuten Mobile'],
    tv:          ['NHK', 'SKY PerfecTV!', 'WOWOW'],
    internet:    ['NTT Flets', 'au Hikari', 'SoftBank Hikari', 'NURO'],
    water:       ['Tokyo Waterworks', 'Osaka Waterworks'],
    government:  ['NTA Tax', 'Pension', 'Health Insurance'],
  },
  KR: {
    electricity: ['KEPCO'],
    airtime:     ['SK Telecom', 'KT', 'LG U+'],
    tv:          ['KT Olleh TV', 'SK Btv', 'LG U+ TV'],
    internet:    ['KT', 'SK Broadband', 'LG U+'],
    water:       ['K-water', 'Seoul Waterworks'],
    government:  ['NTS Tax', 'Health Insurance'],
  },
  AE: {
    electricity: ['DEWA Dubai', 'ADDC Abu Dhabi', 'SEWA Sharjah'],
    airtime:     ['Etisalat', 'du'],
    tv:          ['OSN', 'beIN', 'StarzPlay'],
    internet:    ['Etisalat eLife', 'du Home'],
    water:       ['DEWA Dubai', 'ADWEA Abu Dhabi'],
    government:  ['FTA VAT', 'Vehicle Registration', 'Visa Renewal'],
  },
  SA: {
    electricity: ['Saudi Electricity Co.'],
    airtime:     ['STC', 'Mobily', 'Zain KSA'],
    tv:          ['OSN', 'beIN', 'Shahid VIP'],
    internet:    ['STC Fiber', 'Mobily Home', 'Zain Fiber'],
    water:       ['NWC Saudi'],
    government:  ['ZATCA Tax', 'GOSI', 'Absher Fees'],
  },
  TR: {
    electricity: ['BEDAŞ', 'AYEDAŞ', 'Enerjisa', 'CK Boğaziçi'],
    airtime:     ['Turkcell', 'Vodafone TR', 'Türk Telekom'],
    tv:          ['Digiturk', 'D-Smart', 'Tivibu'],
    internet:    ['Türk Telekom', 'Superonline', 'Vodafone Net'],
    water:       ['İSKİ Istanbul', 'ASKİ Ankara'],
    government:  ['Gelir İdaresi (Tax)', 'SGK'],
  },

  // ─────────── NORTH AMERICA ───────────
  US: {
    electricity: ['Con Edison', 'PG&E', 'Duke Energy', 'Florida Power & Light', 'Southern California Edison'],
    airtime:     ['Verizon', 'AT&T', 'T-Mobile', 'Mint Mobile', 'Cricket'],
    tv:          ['Xfinity TV', 'DirecTV', 'Dish Network', 'YouTube TV', 'Hulu Live'],
    internet:    ['Xfinity', 'Spectrum', 'AT&T Fiber', 'Verizon Fios', 'Google Fiber'],
    water:       ['NYC Water', 'LA DWP', 'Chicago Water', 'Miami-Dade Water'],
    government:  ['IRS Federal Tax', 'State Tax', 'Property Tax', 'DMV'],
  },
  CA: {
    electricity: ['Hydro One', 'BC Hydro', 'Hydro-Québec', 'EPCOR', 'ENMAX'],
    airtime:     ['Rogers', 'Bell', 'Telus', 'Freedom Mobile', 'Fido'],
    tv:          ['Rogers TV', 'Bell Fibe TV', 'Telus Optik', 'Shaw Direct'],
    internet:    ['Rogers Internet', 'Bell Fibe', 'Telus PureFibre', 'Shaw Cable'],
    water:       ['Toronto Water', 'Vancouver Water', 'Montreal Water'],
    government:  ['CRA Tax', 'GST/HST', 'Property Tax'],
  },
  MX: {
    electricity: ['CFE'],
    airtime:     ['Telcel', 'Movistar', 'AT&T México', 'Unefon'],
    tv:          ['Sky México', 'Dish México', 'izzi'],
    internet:    ['Telmex Infinitum', 'Izzi', 'Totalplay', 'Megacable'],
    water:       ['SACMEX CDMX', 'SIAPA Guadalajara'],
    government:  ['SAT Tax', 'IMSS', 'Tenencia Vehicular'],
  },

  // ─────────── EUROPE ───────────
  GB: {
    electricity: ['British Gas', 'EDF Energy', 'E.ON', 'Octopus Energy', 'OVO Energy', 'Scottish Power'],
    airtime:     ['EE', 'O2', 'Vodafone UK', 'Three', 'Giffgaff'],
    tv:          ['Sky', 'Virgin Media', 'BT TV', 'NOW TV'],
    internet:    ['BT', 'Virgin Media', 'Sky Broadband', 'TalkTalk', 'Plusnet'],
    water:       ['Thames Water', 'Severn Trent', 'United Utilities', 'Anglian Water'],
    government:  ['HMRC Tax', 'Council Tax', 'TV Licence', 'DVLA'],
  },
  DE: {
    electricity: ['E.ON', 'RWE', 'EnBW', 'Vattenfall', 'Stadtwerke'],
    airtime:     ['Deutsche Telekom', 'Vodafone DE', 'O2', '1&1'],
    tv:          ['Sky Deutschland', 'Vodafone GigaTV', 'MagentaTV'],
    internet:    ['Telekom', 'Vodafone Kabel', '1&1 DSL', 'O2 DSL'],
    water:       ['Berliner Wasserbetriebe', 'Hamburg Wasser', 'Munich SWM'],
    government:  ['Finanzamt Tax', 'Rundfunkbeitrag', 'Krankenkasse'],
  },
  FR: {
    electricity: ['EDF', 'Engie', 'TotalEnergies', 'Eni France'],
    airtime:     ['Orange', 'SFR', 'Bouygues', 'Free Mobile'],
    tv:          ['Canal+', 'Orange TV', 'Free TV', 'SFR TV'],
    internet:    ['Orange Fibre', 'Free Fibre', 'SFR Fibre', 'Bouygues Fibre'],
    water:       ['Veolia', 'Suez', 'Eau de Paris'],
    government:  ['Impôts (Tax)', 'CAF', 'URSSAF'],
  },
  ES: {
    electricity: ['Iberdrola', 'Endesa', 'Naturgy', 'Repsol'],
    airtime:     ['Movistar', 'Vodafone ES', 'Orange ES', 'Yoigo'],
    tv:          ['Movistar+', 'DAZN', 'Orange TV'],
    internet:    ['Movistar Fibra', 'Vodafone Fibra', 'Orange Fibra', 'MásMóvil'],
    water:       ['Canal de Isabel II', 'Aigües de Barcelona'],
    government:  ['Agencia Tributaria', 'Seguridad Social'],
  },
  IT: {
    electricity: ['Enel Energia', 'Eni Plenitude', 'Edison', 'A2A'],
    airtime:     ['TIM', 'Vodafone IT', 'WindTre', 'iliad'],
    tv:          ['Sky Italia', 'DAZN', 'TIMVision'],
    internet:    ['TIM', 'Vodafone Fibra', 'WindTre Fibra', 'Fastweb'],
    water:       ['ACEA Roma', 'MM Milano', 'ABC Napoli'],
    government:  ['Agenzia Entrate (Tax)', 'INPS', 'Bollo Auto'],
  },
  NL: {
    electricity: ['Vattenfall NL', 'Essent', 'Eneco', 'Greenchoice'],
    airtime:     ['KPN', 'Vodafone NL', 'T-Mobile NL', 'Tele2'],
    tv:          ['Ziggo', 'KPN TV'],
    internet:    ['KPN', 'Ziggo', 'T-Mobile Thuis', 'Tele2'],
    water:       ['Vitens', 'Waternet', 'Evides'],
    government:  ['Belastingdienst', 'CJIB', 'DUO'],
  },

  // ─────────── OCEANIA ───────────
  AU: {
    electricity: ['Origin Energy', 'AGL', 'EnergyAustralia', 'Red Energy'],
    airtime:     ['Telstra', 'Optus', 'Vodafone AU', 'Boost Mobile'],
    tv:          ['Foxtel', 'Stan', 'Kayo Sports'],
    internet:    ['Telstra', 'Optus', 'TPG', 'iiNet', 'Aussie Broadband'],
    water:       ['Sydney Water', 'Yarra Valley Water', 'SA Water'],
    government:  ['ATO Tax', 'Medicare', 'Vehicle Registration'],
  },
  NZ: {
    electricity: ['Mercury', 'Contact Energy', 'Genesis', 'Meridian'],
    airtime:     ['Spark', 'Vodafone NZ', '2degrees', 'Skinny'],
    tv:          ['Sky NZ', 'TVNZ+', 'Neon'],
    internet:    ['Spark', 'Vodafone NZ', '2degrees Broadband', 'Slingshot'],
    water:       ['Watercare Auckland', 'Wellington Water'],
    government:  ['IRD Tax', 'ACC', 'NZTA'],
  },

  // ─────────── SOUTH AMERICA ───────────
  BR: {
    electricity: ['Enel', 'Light', 'CPFL', 'Cemig', 'Eletropaulo'],
    airtime:     ['Vivo', 'Claro', 'TIM Brasil', 'Oi'],
    tv:          ['Sky Brasil', 'Claro NET TV', 'Vivo TV'],
    internet:    ['Vivo Fibra', 'Claro NET', 'Oi Fibra', 'TIM Live'],
    water:       ['Sabesp SP', 'Cedae RJ', 'Copasa MG'],
    government:  ['Receita Federal', 'INSS', 'IPVA'],
  },
  AR: {
    electricity: ['Edenor', 'Edesur', 'EPEC', 'EDEA'],
    airtime:     ['Movistar AR', 'Claro AR', 'Personal'],
    tv:          ['DirecTV AR', 'Cablevisión Flow'],
    internet:    ['Fibertel', 'Telecentro', 'Movistar Fibra'],
    water:       ['AySA', 'ABSA'],
    government:  ['AFIP Tax', 'ANSES'],
  },
};

// Helper: get providers for a country, fallback to GENERIC
export function getProvidersForCountry(countryCode) {
  return BILL_PROVIDERS[countryCode?.toUpperCase()] || GENERIC;
}

// Helper: get providers for a category
export function getCategoryProviders(countryCode, categoryKey) {
  const country = getProvidersForCountry(countryCode);
  return country[categoryKey] || GENERIC[categoryKey] || [];
}
