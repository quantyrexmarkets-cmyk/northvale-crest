import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, ArrowLeft, Check, Lock, Eye, EyeOff, Copy } from 'lucide-react';
import { supabase } from '../lib/supabase';

const TOTAL_STEPS = 6;

const STEP_LABELS = [
  'Personal Profile',
  'Contact & Residence',
  'Account Preferences',
  'Identity Verification',
  'Account Security',
  'Welcome',
];

const COUNTRIES = [
  { code: 'AF', name: 'Afghanistan', nationality: 'Afghan' },
  { code: 'AL', name: 'Albania', nationality: 'Albanian' },
  { code: 'DZ', name: 'Algeria', nationality: 'Algerian' },
  { code: 'AD', name: 'Andorra', nationality: 'Andorran' },
  { code: 'AO', name: 'Angola', nationality: 'Angolan' },
  { code: 'AG', name: 'Antigua and Barbuda', nationality: 'Antiguan' },
  { code: 'AR', name: 'Argentina', nationality: 'Argentine' },
  { code: 'AM', name: 'Armenia', nationality: 'Armenian' },
  { code: 'AU', name: 'Australia', nationality: 'Australian' },
  { code: 'AT', name: 'Austria', nationality: 'Austrian' },
  { code: 'AZ', name: 'Azerbaijan', nationality: 'Azerbaijani' },
  { code: 'BS', name: 'Bahamas', nationality: 'Bahamian' },
  { code: 'BH', name: 'Bahrain', nationality: 'Bahraini' },
  { code: 'BD', name: 'Bangladesh', nationality: 'Bangladeshi' },
  { code: 'BB', name: 'Barbados', nationality: 'Barbadian' },
  { code: 'BY', name: 'Belarus', nationality: 'Belarusian' },
  { code: 'BE', name: 'Belgium', nationality: 'Belgian' },
  { code: 'BZ', name: 'Belize', nationality: 'Belizean' },
  { code: 'BJ', name: 'Benin', nationality: 'Beninese' },
  { code: 'BT', name: 'Bhutan', nationality: 'Bhutanese' },
  { code: 'BO', name: 'Bolivia', nationality: 'Bolivian' },
  { code: 'BA', name: 'Bosnia and Herzegovina', nationality: 'Bosnian' },
  { code: 'BW', name: 'Botswana', nationality: 'Motswana' },
  { code: 'BR', name: 'Brazil', nationality: 'Brazilian' },
  { code: 'BN', name: 'Brunei', nationality: 'Bruneian' },
  { code: 'BG', name: 'Bulgaria', nationality: 'Bulgarian' },
  { code: 'BF', name: 'Burkina Faso', nationality: 'Burkinabe' },
  { code: 'BI', name: 'Burundi', nationality: 'Burundian' },
  { code: 'KH', name: 'Cambodia', nationality: 'Cambodian' },
  { code: 'CM', name: 'Cameroon', nationality: 'Cameroonian' },
  { code: 'CA', name: 'Canada', nationality: 'Canadian' },
  { code: 'CV', name: 'Cape Verde', nationality: 'Cape Verdean' },
  { code: 'CF', name: 'Central African Republic', nationality: 'Central African' },
  { code: 'TD', name: 'Chad', nationality: 'Chadian' },
  { code: 'CL', name: 'Chile', nationality: 'Chilean' },
  { code: 'CN', name: 'China', nationality: 'Chinese' },
  { code: 'CO', name: 'Colombia', nationality: 'Colombian' },
  { code: 'KM', name: 'Comoros', nationality: 'Comoran' },
  { code: 'CG', name: 'Congo', nationality: 'Congolese' },
  { code: 'CD', name: 'Congo (DRC)', nationality: 'Congolese' },
  { code: 'CR', name: 'Costa Rica', nationality: 'Costa Rican' },
  { code: 'CI', name: "Cote d'Ivoire", nationality: 'Ivorian' },
  { code: 'HR', name: 'Croatia', nationality: 'Croatian' },
  { code: 'CU', name: 'Cuba', nationality: 'Cuban' },
  { code: 'CY', name: 'Cyprus', nationality: 'Cypriot' },
  { code: 'CZ', name: 'Czech Republic', nationality: 'Czech' },
  { code: 'DK', name: 'Denmark', nationality: 'Danish' },
  { code: 'DJ', name: 'Djibouti', nationality: 'Djiboutian' },
  { code: 'DM', name: 'Dominica', nationality: 'Dominican' },
  { code: 'DO', name: 'Dominican Republic', nationality: 'Dominican' },
  { code: 'EC', name: 'Ecuador', nationality: 'Ecuadorian' },
  { code: 'EG', name: 'Egypt', nationality: 'Egyptian' },
  { code: 'SV', name: 'El Salvador', nationality: 'Salvadoran' },
  { code: 'GQ', name: 'Equatorial Guinea', nationality: 'Equatoguinean' },
  { code: 'ER', name: 'Eritrea', nationality: 'Eritrean' },
  { code: 'EE', name: 'Estonia', nationality: 'Estonian' },
  { code: 'SZ', name: 'Eswatini', nationality: 'Swazi' },
  { code: 'ET', name: 'Ethiopia', nationality: 'Ethiopian' },
  { code: 'FJ', name: 'Fiji', nationality: 'Fijian' },
  { code: 'FI', name: 'Finland', nationality: 'Finnish' },
  { code: 'FR', name: 'France', nationality: 'French' },
  { code: 'GA', name: 'Gabon', nationality: 'Gabonese' },
  { code: 'GM', name: 'Gambia', nationality: 'Gambian' },
  { code: 'GE', name: 'Georgia', nationality: 'Georgian' },
  { code: 'DE', name: 'Germany', nationality: 'German' },
  { code: 'GH', name: 'Ghana', nationality: 'Ghanaian' },
  { code: 'GR', name: 'Greece', nationality: 'Greek' },
  { code: 'GD', name: 'Grenada', nationality: 'Grenadian' },
  { code: 'GT', name: 'Guatemala', nationality: 'Guatemalan' },
  { code: 'GN', name: 'Guinea', nationality: 'Guinean' },
  { code: 'GW', name: 'Guinea-Bissau', nationality: 'Bissau-Guinean' },
  { code: 'GY', name: 'Guyana', nationality: 'Guyanese' },
  { code: 'HT', name: 'Haiti', nationality: 'Haitian' },
  { code: 'HN', name: 'Honduras', nationality: 'Honduran' },
  { code: 'HK', name: 'Hong Kong', nationality: 'Hong Konger' },
  { code: 'HU', name: 'Hungary', nationality: 'Hungarian' },
  { code: 'IS', name: 'Iceland', nationality: 'Icelandic' },
  { code: 'IN', name: 'India', nationality: 'Indian' },
  { code: 'ID', name: 'Indonesia', nationality: 'Indonesian' },
  { code: 'IR', name: 'Iran', nationality: 'Iranian' },
  { code: 'IQ', name: 'Iraq', nationality: 'Iraqi' },
  { code: 'IE', name: 'Ireland', nationality: 'Irish' },
  { code: 'IL', name: 'Israel', nationality: 'Israeli' },
  { code: 'IT', name: 'Italy', nationality: 'Italian' },
  { code: 'JM', name: 'Jamaica', nationality: 'Jamaican' },
  { code: 'JP', name: 'Japan', nationality: 'Japanese' },
  { code: 'JO', name: 'Jordan', nationality: 'Jordanian' },
  { code: 'KZ', name: 'Kazakhstan', nationality: 'Kazakhstani' },
  { code: 'KE', name: 'Kenya', nationality: 'Kenyan' },
  { code: 'KI', name: 'Kiribati', nationality: 'I-Kiribati' },
  { code: 'KP', name: 'Korea (North)', nationality: 'North Korean' },
  { code: 'KR', name: 'Korea (South)', nationality: 'South Korean' },
  { code: 'KW', name: 'Kuwait', nationality: 'Kuwaiti' },
  { code: 'KG', name: 'Kyrgyzstan', nationality: 'Kyrgyzstani' },
  { code: 'LA', name: 'Laos', nationality: 'Laotian' },
  { code: 'LV', name: 'Latvia', nationality: 'Latvian' },
  { code: 'LB', name: 'Lebanon', nationality: 'Lebanese' },
  { code: 'LS', name: 'Lesotho', nationality: 'Mosotho' },
  { code: 'LR', name: 'Liberia', nationality: 'Liberian' },
  { code: 'LY', name: 'Libya', nationality: 'Libyan' },
  { code: 'LI', name: 'Liechtenstein', nationality: 'Liechtensteiner' },
  { code: 'LT', name: 'Lithuania', nationality: 'Lithuanian' },
  { code: 'LU', name: 'Luxembourg', nationality: 'Luxembourger' },
  { code: 'MO', name: 'Macao', nationality: 'Macanese' },
  { code: 'MG', name: 'Madagascar', nationality: 'Malagasy' },
  { code: 'MW', name: 'Malawi', nationality: 'Malawian' },
  { code: 'MY', name: 'Malaysia', nationality: 'Malaysian' },
  { code: 'MV', name: 'Maldives', nationality: 'Maldivian' },
  { code: 'ML', name: 'Mali', nationality: 'Malian' },
  { code: 'MT', name: 'Malta', nationality: 'Maltese' },
  { code: 'MH', name: 'Marshall Islands', nationality: 'Marshallese' },
  { code: 'MR', name: 'Mauritania', nationality: 'Mauritanian' },
  { code: 'MU', name: 'Mauritius', nationality: 'Mauritian' },
  { code: 'MX', name: 'Mexico', nationality: 'Mexican' },
  { code: 'FM', name: 'Micronesia', nationality: 'Micronesian' },
  { code: 'MD', name: 'Moldova', nationality: 'Moldovan' },
  { code: 'MC', name: 'Monaco', nationality: 'Monegasque' },
  { code: 'MN', name: 'Mongolia', nationality: 'Mongolian' },
  { code: 'ME', name: 'Montenegro', nationality: 'Montenegrin' },
  { code: 'MA', name: 'Morocco', nationality: 'Moroccan' },
  { code: 'MZ', name: 'Mozambique', nationality: 'Mozambican' },
  { code: 'MM', name: 'Myanmar', nationality: 'Burmese' },
  { code: 'NA', name: 'Namibia', nationality: 'Namibian' },
  { code: 'NR', name: 'Nauru', nationality: 'Nauruan' },
  { code: 'NP', name: 'Nepal', nationality: 'Nepalese' },
  { code: 'NL', name: 'Netherlands', nationality: 'Dutch' },
  { code: 'NZ', name: 'New Zealand', nationality: 'New Zealander' },
  { code: 'NI', name: 'Nicaragua', nationality: 'Nicaraguan' },
  { code: 'NE', name: 'Niger', nationality: 'Nigerien' },
  { code: 'NG', name: 'Nigeria', nationality: 'Nigerian' },
  { code: 'MK', name: 'North Macedonia', nationality: 'Macedonian' },
  { code: 'NO', name: 'Norway', nationality: 'Norwegian' },
  { code: 'OM', name: 'Oman', nationality: 'Omani' },
  { code: 'PK', name: 'Pakistan', nationality: 'Pakistani' },
  { code: 'PW', name: 'Palau', nationality: 'Palauan' },
  { code: 'PS', name: 'Palestine', nationality: 'Palestinian' },
  { code: 'PA', name: 'Panama', nationality: 'Panamanian' },
  { code: 'PG', name: 'Papua New Guinea', nationality: 'Papua New Guinean' },
  { code: 'PY', name: 'Paraguay', nationality: 'Paraguayan' },
  { code: 'PE', name: 'Peru', nationality: 'Peruvian' },
  { code: 'PH', name: 'Philippines', nationality: 'Filipino' },
  { code: 'PL', name: 'Poland', nationality: 'Polish' },
  { code: 'PT', name: 'Portugal', nationality: 'Portuguese' },
  { code: 'QA', name: 'Qatar', nationality: 'Qatari' },
  { code: 'RO', name: 'Romania', nationality: 'Romanian' },
  { code: 'RU', name: 'Russia', nationality: 'Russian' },
  { code: 'RW', name: 'Rwanda', nationality: 'Rwandan' },
  { code: 'KN', name: 'Saint Kitts and Nevis', nationality: 'Kittitian' },
  { code: 'LC', name: 'Saint Lucia', nationality: 'Saint Lucian' },
  { code: 'VC', name: 'Saint Vincent', nationality: 'Vincentian' },
  { code: 'WS', name: 'Samoa', nationality: 'Samoan' },
  { code: 'SM', name: 'San Marino', nationality: 'Sammarinese' },
  { code: 'ST', name: 'Sao Tome and Principe', nationality: 'Sao Tomean' },
  { code: 'SA', name: 'Saudi Arabia', nationality: 'Saudi Arabian' },
  { code: 'SN', name: 'Senegal', nationality: 'Senegalese' },
  { code: 'RS', name: 'Serbia', nationality: 'Serbian' },
  { code: 'SC', name: 'Seychelles', nationality: 'Seychellois' },
  { code: 'SL', name: 'Sierra Leone', nationality: 'Sierra Leonean' },
  { code: 'SG', name: 'Singapore', nationality: 'Singaporean' },
  { code: 'SK', name: 'Slovakia', nationality: 'Slovak' },
  { code: 'SI', name: 'Slovenia', nationality: 'Slovenian' },
  { code: 'SB', name: 'Solomon Islands', nationality: 'Solomon Islander' },
  { code: 'SO', name: 'Somalia', nationality: 'Somali' },
  { code: 'ZA', name: 'South Africa', nationality: 'South African' },
  { code: 'SS', name: 'South Sudan', nationality: 'South Sudanese' },
  { code: 'ES', name: 'Spain', nationality: 'Spanish' },
  { code: 'LK', name: 'Sri Lanka', nationality: 'Sri Lankan' },
  { code: 'SD', name: 'Sudan', nationality: 'Sudanese' },
  { code: 'SR', name: 'Suriname', nationality: 'Surinamese' },
  { code: 'SE', name: 'Sweden', nationality: 'Swedish' },
  { code: 'CH', name: 'Switzerland', nationality: 'Swiss' },
  { code: 'SY', name: 'Syria', nationality: 'Syrian' },
  { code: 'TW', name: 'Taiwan', nationality: 'Taiwanese' },
  { code: 'TJ', name: 'Tajikistan', nationality: 'Tajikistani' },
  { code: 'TZ', name: 'Tanzania', nationality: 'Tanzanian' },
  { code: 'TH', name: 'Thailand', nationality: 'Thai' },
  { code: 'TL', name: 'Timor-Leste', nationality: 'Timorese' },
  { code: 'TG', name: 'Togo', nationality: 'Togolese' },
  { code: 'TO', name: 'Tonga', nationality: 'Tongan' },
  { code: 'TT', name: 'Trinidad and Tobago', nationality: 'Trinidadian' },
  { code: 'TN', name: 'Tunisia', nationality: 'Tunisian' },
  { code: 'TR', name: 'Turkey', nationality: 'Turkish' },
  { code: 'TM', name: 'Turkmenistan', nationality: 'Turkmen' },
  { code: 'TV', name: 'Tuvalu', nationality: 'Tuvaluan' },
  { code: 'UG', name: 'Uganda', nationality: 'Ugandan' },
  { code: 'UA', name: 'Ukraine', nationality: 'Ukrainian' },
  { code: 'AE', name: 'United Arab Emirates', nationality: 'Emirati' },
  { code: 'GB', name: 'United Kingdom', nationality: 'British' },
  { code: 'US', name: 'United States', nationality: 'American' },
  { code: 'UY', name: 'Uruguay', nationality: 'Uruguayan' },
  { code: 'UZ', name: 'Uzbekistan', nationality: 'Uzbekistani' },
  { code: 'VU', name: 'Vanuatu', nationality: 'Ni-Vanuatu' },
  { code: 'VA', name: 'Vatican City', nationality: 'Vatican' },
  { code: 'VE', name: 'Venezuela', nationality: 'Venezuelan' },
  { code: 'VN', name: 'Vietnam', nationality: 'Vietnamese' },
  { code: 'YE', name: 'Yemen', nationality: 'Yemeni' },
  { code: 'ZM', name: 'Zambia', nationality: 'Zambian' },
  { code: 'ZW', name: 'Zimbabwe', nationality: 'Zimbabwean' },
];


const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.25, 0.1, 0.25, 1] } },
  exit: { opacity: 0, y: -20, transition: { duration: 0.3 } },
};

function getStepCircleClass(isComplete, isActive) {
  const base = 'w-8 h-8 rounded-full flex items-center justify-center border transition-all duration-500';
  if (isComplete) return base + ' bg-gold border-gold text-navy';
  if (isActive) return base + ' bg-cream border-cream text-navy';
  return base + ' bg-transparent border-cream/20 text-cream/40';
}

function getStepLabelClass(isComplete, isActive) {
  const base = 'text-sm tracking-wide transition-all duration-500';
  if (isActive) return base + ' text-cream font-semibold';
  if (isComplete) return base + ' text-gold font-medium';
  return base + ' text-cream/40 font-light';
}

export default function SignUp() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [accountId, setAccountId] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [copied, setCopied] = useState(false);

  const copyAccountId = () => {
    navigator.clipboard.writeText(accountId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    dob: '',
    nationality: '',
    email: '',
    phone: '',
    country: '',
    address_line1: '',
    city: '',
    postal_code: '',
    account_tier: 'standard',
    currency: 'USD',
    employment_status: '',
    id_document: null,
    id_type: 'passport',
    password: '',
    confirm_password: '',
    accept_terms: false,
  });

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setError('');
  };

  // Password strength calculator
  const getPasswordStrength = (pw) => {
    let score = 0;
    if (pw.length >= 8) score++;
    if (pw.length >= 12) score++;
    if (/[A-Z]/.test(pw)) score++;
    if (/[0-9]/.test(pw)) score++;
    if (/[^A-Za-z0-9]/.test(pw)) score++;
    return score;
  };

  const pwStrength = getPasswordStrength(form.password);
  const strengthLabel = ['', 'Weak', 'Fair', 'Good', 'Strong', 'Excellent'][pwStrength];
  const strengthColor = ['bg-navy/10', 'bg-red-400', 'bg-orange-400', 'bg-yellow-400', 'bg-green-400', 'bg-gold'][pwStrength];

  const validateStep = () => {
    switch (step) {
      case 1:
        if (!form.first_name || !form.last_name || !form.dob || !form.nationality) {
          setError('Please complete all fields to continue.');
          return false;
        }
        return true;
      case 2:
        if (!form.email || !form.phone || !form.country || !form.address_line1 || !form.city || !form.postal_code) {
          setError('Please complete all contact and address fields.');
          return false;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
          setError('Please enter a valid email address.');
          return false;
        }
        return true;
      case 3:
        if (!form.employment_status) {
          setError('Please select your employment status.');
          return false;
        }
        return true;
      case 4:
        if (!form.id_document) {
          setError('Please upload a valid identification document.');
          return false;
        }
        return true;
      case 5:
        if (form.password.length < 8) {
          setError('Password must be at least 8 characters.');
          return false;
        }
        if (form.password !== form.confirm_password) {
          setError('Passwords do not match.');
          return false;
        }
        if (!form.accept_terms) {
          setError('You must accept the terms to continue.');
          return false;
        }
        return true;
      default:
        return true;
    }
  };

  const nextStep = () => {
    if (!validateStep()) return;
    if (step < TOTAL_STEPS) setStep(step + 1);
  };

  const prevStep = () => {
    setError('');
    if (step > 1) setStep(step - 1);
  };

  const handleSubmit = async () => {
    if (!validateStep()) return;
    setError('');
    setLoading(true);

    try {
      // ── 1. Create auth user ──
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: form.email.trim().toLowerCase(),
        password: form.password,
        options: {
          data: {
            first_name: form.first_name,
            last_name: form.last_name,
          },
        },
      });

      if (authError) throw authError;
      if (!authData?.user) throw new Error('Account creation failed. Please try again.');

      const userId = authData.user.id;

      // ── 2. Upload KYC document to storage ──
      let documentUrl = null;
      if (form.id_document) {
        const fileExt = form.id_document.name.split('.').pop();
        const fileName = userId + '_' + Date.now() + '.' + fileExt;
        const filePath = 'kyc/' + fileName;

        const { error: uploadError } = await supabase.storage
          .from('kyc_documents')
          .upload(filePath, form.id_document, {
            cacheControl: '3600',
            upsert: false,
          });

        if (uploadError) {
          console.warn('Document upload failed:', uploadError.message);
          // Continue anyway — user can re-upload later
        } else {
          documentUrl = filePath;
        }
      }

      // ── 3. Create profile with auto-generated Account ID ──
      // Retry up to 3 times because auth.users may not be committed yet
      let newAccountId = null;
      let profileError = null;
      const profileParams = {
        p_user_id: userId,
        p_first_name: form.first_name,
        p_last_name: form.last_name,
        p_email: form.email.trim().toLowerCase(),
        p_phone: form.phone,
        p_dob: form.dob,
        p_nationality: form.nationality,
        p_country: form.country,
        p_address_line1: form.address_line1,
        p_city: form.city,
        p_postal_code: form.postal_code,
        p_employment_status: form.employment_status,
        p_account_tier: form.account_tier,
        p_currency: form.currency,
        p_language: 'en',
      };

      for (let attempt = 1; attempt <= 3; attempt++) {
        // Wait for auth user to be fully committed (longer each retry)
        await new Promise((resolve) => setTimeout(resolve, attempt * 800));

        const result = await supabase.rpc('create_profile_with_account_id', profileParams);
        newAccountId = result.data;
        profileError = result.error;

        if (!profileError && newAccountId) break;
        console.warn('Profile creation attempt ' + attempt + ' failed:', profileError?.message);
      }

      if (profileError) throw profileError;
      if (!newAccountId) throw new Error('Account ID generation failed after retries.');

      // ── 4. Create KYC submission record ──
      if (documentUrl) {
        await supabase.from('kyc_submissions').insert({
          user_id: userId,
          document_type: form.id_type,
          document_url: documentUrl,
          status: 'pending',
          submitted_at: new Date().toISOString(),
        });
      }

      // ── 5. Success! Show Account ID ──
      setAccountId(newAccountId);
      setStep(6);
    } catch (err) {
      console.error('Signup error:', err);
      setError(
        err.message?.includes('already registered')
          ? 'An account with this email already exists. Please sign in instead.'
          : err.message || 'Something went wrong. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const progressPercent = (step / TOTAL_STEPS) * 100;

  return (
    <div className="min-h-screen flex bg-cream">

      {/* LEFT PANEL */}
      <div className="hidden lg:flex lg:w-[45%] relative flex-col justify-between overflow-hidden bg-navy">

        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-br from-navy via-[#0d1830] to-[#050a18]" />
          <div className="absolute -top-40 -right-40 w-[600px] h-[600px] rounded-full bg-gold/[0.08] blur-[120px]" />
          <div className="absolute -bottom-40 -left-20 w-[500px] h-[500px] rounded-full bg-gold/[0.04] blur-[100px]" />
          <svg className="absolute inset-0 w-full h-full opacity-[0.025]" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="luxgrid2" width="80" height="80" patternUnits="userSpaceOnUse">
                <path d="M 80 0 L 0 0 0 80" fill="none" stroke="#faf8f3" strokeWidth="0.4"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#luxgrid2)" />
          </svg>
          <div className="absolute top-12 right-12 w-20 h-20 border-t border-r border-gold/30" />
          <div className="absolute bottom-12 left-12 w-20 h-20 border-b border-l border-gold/30" />
        </div>

        <div className="relative z-10 p-14 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 bg-gradient-to-br from-gold to-[#a68420] rounded-full flex items-center justify-center shadow-md shadow-gold/20">
              <span className="text-navy font-black text-xs tracking-tight">CB</span>
            </div>
            <div>
              <p className="text-cream font-bold text-sm leading-none tracking-tight">CrownBridge<span className="text-gold">Pro</span></p>
              <p className="text-cream/40 text-[8px] tracking-[0.25em] uppercase mt-1 font-semibold">Private Banking</p>
            </div>
          </Link>
          <Link to="/signin" className="text-cream/50 hover:text-gold text-xs tracking-[0.2em] uppercase font-semibold transition-colors">
            Sign In →
          </Link>
        </div>

        <div className="relative z-10 px-14 flex-1 flex flex-col justify-center">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-px bg-gold" />
            <span className="text-gold font-semibold tracking-[0.3em] text-[10px] uppercase">
              Member Onboarding
            </span>
          </div>

          <h1 className="text-cream font-light text-4xl xl:text-5xl leading-[1.1] tracking-tight mb-12"
            style={{ fontFamily: '"Playfair Display", Georgia, serif' }}>
            Begin your<br />
            <span className="italic text-gold">private banking</span><br />
            journey.
          </h1>

          <div className="space-y-5">
            {STEP_LABELS.map((label, i) => {
              const stepNum = i + 1;
              const isActive = step === stepNum;
              const isComplete = step > stepNum;
              return (
                <div key={label} className="flex items-center gap-4">
                  <div className={getStepCircleClass(isComplete, isActive)}>
                    {isComplete ? (
                      <Check className="w-4 h-4" strokeWidth={3} />
                    ) : (
                      <span className="text-xs font-bold">{stepNum}</span>
                    )}
                  </div>
                  <span className={getStepLabelClass(isComplete, isActive)}>
                    {label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="relative z-10 px-14 pb-14">
          <div className="h-px bg-gradient-to-r from-transparent via-cream/15 to-transparent mb-6" />
          <div className="flex items-center gap-2 text-cream/40 text-[10px] tracking-[0.2em] uppercase font-semibold">
            <Lock className="w-3 h-3" />
            <span>Encrypted · FCA Regulated · SOC 2 Certified</span>
          </div>
        </div>
      </div>

      {/* RIGHT PANEL */}
      <div className="w-full lg:w-[55%] flex flex-col bg-cream relative">

        <div className="lg:hidden flex items-center justify-between px-6 pt-8 pb-2 relative z-10">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-7 h-7 bg-gradient-to-br from-gold to-[#a68420] rounded-full flex items-center justify-center">
              <span className="text-navy font-black text-[10px]">CB</span>
            </div>
            <div>
              <p className="text-navy font-bold text-xs leading-none">CrownBridge<span className="text-gold">Pro</span></p>
              <p className="text-navy/60 text-[7px] tracking-[0.25em] uppercase mt-0.5 font-semibold">Private Banking</p>
            </div>
          </Link>
          <Link to="/signin" className="text-navy/70 hover:text-gold text-xs tracking-[0.2em] uppercase font-bold transition-colors">
            Sign In →
          </Link>
        </div>

        <div className="lg:hidden px-6 pt-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-navy/70 text-[10px] font-semibold tracking-[0.2em] uppercase">
              Step {step} of {TOTAL_STEPS}
            </span>
            <span className="text-gold text-[10px] font-bold tracking-wide">
              {STEP_LABELS[step - 1]}
            </span>
          </div>
          <div className="h-1 bg-navy/10 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gold rounded-full"
              initial={{ width: 0 }}
              animate={{ width: progressPercent + '%' }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
            />
          </div>
        </div>

        <div className="flex-1 flex flex-col justify-center px-6 py-12 sm:px-12 xl:px-20 relative z-10">
          <div className="w-full max-w-xl mx-auto">

            <div className="mb-8">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-px bg-gold" />
                <p className="text-gold font-semibold tracking-[0.3em] text-[10px] uppercase">
                  Step {step} · {STEP_LABELS[step - 1]}
                </p>
              </div>
              <h2 className="text-navy font-semibold text-2xl sm:text-3xl leading-tight tracking-tight">
                {step === 1 && 'Tell us about yourself'}
                {step === 2 && 'Where can we reach you?'}
                {step === 3 && 'Choose your preferences'}
                {step === 4 && 'Verify your identity'}
                {step === 5 && 'Secure your account'}
                {step === 6 && (
                  <>Welcome to <span className="text-gold">CrownBridgePro</span></>
                )}
              </h2>
              <p className="text-navy/60 mt-3 text-sm font-light">
                {step === 1 && 'Begin with your basic personal details.'}
                {step === 2 && 'Help us keep you informed and verified.'}
                {step === 3 && 'Customize your banking experience.'}
                {step === 4 && 'Upload a government-issued ID for KYC compliance.'}
                {step === 5 && 'Create a strong password to protect your wealth.'}
                {step === 6 && 'Your private account has been created successfully.'}
              </p>
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-6 bg-red-50/80 border-l-2 border-red-500 px-4 py-3 text-sm text-red-800 font-light"
              >
                {error}
              </motion.div>
            )}

            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                variants={fadeUp}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="min-h-[280px]"
              >
                {step === 1 && (
                  <div className="space-y-7">
                    {/* First Name + Last Name */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <div className="relative">
                        <input
                          type="text"
                          id="first_name"
                          value={form.first_name}
                          onChange={(e) => updateField('first_name', e.target.value)}
                          placeholder=" "
                          className="peer w-full bg-transparent border-0 border-b-2 border-navy/40 px-0 py-3 text-navy text-base font-normal placeholder-transparent focus:outline-none focus:border-gold transition-colors duration-300"
                        />
                        <label
                          htmlFor="first_name"
                          className="absolute left-0 -top-2 text-xs text-navy/80 tracking-[0.15em] uppercase font-semibold transition-all duration-300 peer-placeholder-shown:top-3 peer-placeholder-shown:text-base peer-placeholder-shown:text-navy/50 peer-placeholder-shown:tracking-normal peer-placeholder-shown:normal-case peer-placeholder-shown:font-normal peer-focus:-top-2 peer-focus:text-xs peer-focus:text-gold peer-focus:tracking-[0.15em] peer-focus:uppercase peer-focus:font-semibold"
                        >
                          First Name
                        </label>
                      </div>

                      <div className="relative">
                        <input
                          type="text"
                          id="last_name"
                          value={form.last_name}
                          onChange={(e) => updateField('last_name', e.target.value)}
                          placeholder=" "
                          className="peer w-full bg-transparent border-0 border-b-2 border-navy/40 px-0 py-3 text-navy text-base font-normal placeholder-transparent focus:outline-none focus:border-gold transition-colors duration-300"
                        />
                        <label
                          htmlFor="last_name"
                          className="absolute left-0 -top-2 text-xs text-navy/80 tracking-[0.15em] uppercase font-semibold transition-all duration-300 peer-placeholder-shown:top-3 peer-placeholder-shown:text-base peer-placeholder-shown:text-navy/50 peer-placeholder-shown:tracking-normal peer-placeholder-shown:normal-case peer-placeholder-shown:font-normal peer-focus:-top-2 peer-focus:text-xs peer-focus:text-gold peer-focus:tracking-[0.15em] peer-focus:uppercase peer-focus:font-semibold"
                        >
                          Last Name
                        </label>
                      </div>
                    </div>

                    {/* Date of Birth */}
                    <div className="relative">
                      <label
                        htmlFor="dob"
                        className="absolute left-0 -top-2 text-xs text-navy/80 tracking-[0.15em] uppercase font-semibold"
                      >
                        Date of Birth
                      </label>
                      <input
                        type="date"
                        id="dob"
                        value={form.dob}
                        onChange={(e) => updateField('dob', e.target.value)}
                        max={new Date(new Date().setFullYear(new Date().getFullYear() - 18)).toISOString().split('T')[0]}
                        className="w-full bg-transparent border-0 border-b-2 border-navy/40 px-0 py-3 text-navy text-base font-normal focus:outline-none focus:border-gold transition-colors duration-300"
                      />
                      <p className="mt-2 text-[10px] text-navy/50 tracking-wide font-light">
                        You must be 18 or older to open an account
                      </p>
                    </div>

                    {/* Nationality */}
                    <div className="relative">
                      <label
                        htmlFor="nationality"
                        className="absolute left-0 -top-2 text-xs text-navy/80 tracking-[0.15em] uppercase font-semibold"
                      >
                        Nationality
                      </label>
                      <select
                        id="nationality"
                        value={form.nationality}
                        onChange={(e) => updateField('nationality', e.target.value)}
                        className={'w-full bg-transparent border-0 border-b-2 border-navy/40 px-0 py-3 text-base font-normal focus:outline-none focus:border-gold transition-colors duration-300 appearance-none cursor-pointer ' + (form.nationality ? 'text-navy' : 'text-navy/50')}
                      >
                        <option value="">Select your nationality</option>
                        {COUNTRIES.map((c) => (
                          <option key={c.code} value={c.code}>{c.nationality}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}
                {step === 2 && (
                  <div className="space-y-7">
                    {/* Email */}
                    <div className="relative">
                      <input
                        type="email"
                        id="email"
                        value={form.email}
                        onChange={(e) => updateField('email', e.target.value)}
                        placeholder=" "
                        className="peer w-full bg-transparent border-0 border-b-2 border-navy/40 px-0 py-3 text-navy text-base font-normal placeholder-transparent focus:outline-none focus:border-gold transition-colors duration-300"
                      />
                      <label
                        htmlFor="email"
                        className="absolute left-0 -top-2 text-xs text-navy/80 tracking-[0.15em] uppercase font-semibold transition-all duration-300 peer-placeholder-shown:top-3 peer-placeholder-shown:text-base peer-placeholder-shown:text-navy/50 peer-placeholder-shown:tracking-normal peer-placeholder-shown:normal-case peer-placeholder-shown:font-normal peer-focus:-top-2 peer-focus:text-xs peer-focus:text-gold peer-focus:tracking-[0.15em] peer-focus:uppercase peer-focus:font-semibold"
                      >
                        Email Address
                      </label>
                    </div>

                    {/* Phone */}
                    <div className="relative">
                      <input
                        type="tel"
                        id="phone"
                        value={form.phone}
                        onChange={(e) => updateField('phone', e.target.value)}
                        placeholder=" "
                        className="peer w-full bg-transparent border-0 border-b-2 border-navy/40 px-0 py-3 text-navy text-base font-normal placeholder-transparent focus:outline-none focus:border-gold transition-colors duration-300"
                      />
                      <label
                        htmlFor="phone"
                        className="absolute left-0 -top-2 text-xs text-navy/80 tracking-[0.15em] uppercase font-semibold transition-all duration-300 peer-placeholder-shown:top-3 peer-placeholder-shown:text-base peer-placeholder-shown:text-navy/50 peer-placeholder-shown:tracking-normal peer-placeholder-shown:normal-case peer-placeholder-shown:font-normal peer-focus:-top-2 peer-focus:text-xs peer-focus:text-gold peer-focus:tracking-[0.15em] peer-focus:uppercase peer-focus:font-semibold"
                      >
                        Phone Number
                      </label>
                    </div>

                    {/* Country */}
                    <div className="relative">
                      <label
                        htmlFor="country"
                        className="absolute left-0 -top-2 text-xs text-navy/80 tracking-[0.15em] uppercase font-semibold"
                      >
                        Country of Residence
                      </label>
                      <select
                        id="country"
                        value={form.country}
                        onChange={(e) => updateField('country', e.target.value)}
                        className={'w-full bg-transparent border-0 border-b-2 border-navy/40 px-0 py-3 text-base font-normal focus:outline-none focus:border-gold transition-colors duration-300 appearance-none cursor-pointer ' + (form.country ? 'text-navy' : 'text-navy/50')}
                      >
                        <option value="">Select your country</option>
                        {COUNTRIES.map((c) => (
                          <option key={c.code} value={c.code}>{c.name}</option>
                        ))}
                      </select>
                    </div>

                    {/* Address Line 1 */}
                    <div className="relative">
                      <input
                        type="text"
                        id="address_line1"
                        value={form.address_line1}
                        onChange={(e) => updateField('address_line1', e.target.value)}
                        placeholder=" "
                        className="peer w-full bg-transparent border-0 border-b-2 border-navy/40 px-0 py-3 text-navy text-base font-normal placeholder-transparent focus:outline-none focus:border-gold transition-colors duration-300"
                      />
                      <label
                        htmlFor="address_line1"
                        className="absolute left-0 -top-2 text-xs text-navy/80 tracking-[0.15em] uppercase font-semibold transition-all duration-300 peer-placeholder-shown:top-3 peer-placeholder-shown:text-base peer-placeholder-shown:text-navy/50 peer-placeholder-shown:tracking-normal peer-placeholder-shown:normal-case peer-placeholder-shown:font-normal peer-focus:-top-2 peer-focus:text-xs peer-focus:text-gold peer-focus:tracking-[0.15em] peer-focus:uppercase peer-focus:font-semibold"
                      >
                        Residential Address
                      </label>
                    </div>

                    {/* City + Postal Code */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <div className="relative">
                        <input
                          type="text"
                          id="city"
                          value={form.city}
                          onChange={(e) => updateField('city', e.target.value)}
                          placeholder=" "
                          className="peer w-full bg-transparent border-0 border-b-2 border-navy/40 px-0 py-3 text-navy text-base font-normal placeholder-transparent focus:outline-none focus:border-gold transition-colors duration-300"
                        />
                        <label
                          htmlFor="city"
                          className="absolute left-0 -top-2 text-xs text-navy/80 tracking-[0.15em] uppercase font-semibold transition-all duration-300 peer-placeholder-shown:top-3 peer-placeholder-shown:text-base peer-placeholder-shown:text-navy/50 peer-placeholder-shown:tracking-normal peer-placeholder-shown:normal-case peer-placeholder-shown:font-normal peer-focus:-top-2 peer-focus:text-xs peer-focus:text-gold peer-focus:tracking-[0.15em] peer-focus:uppercase peer-focus:font-semibold"
                        >
                          City
                        </label>
                      </div>

                      <div className="relative">
                        <input
                          type="text"
                          id="postal_code"
                          value={form.postal_code}
                          onChange={(e) => updateField('postal_code', e.target.value)}
                          placeholder=" "
                          className="peer w-full bg-transparent border-0 border-b-2 border-navy/40 px-0 py-3 text-navy text-base font-normal placeholder-transparent focus:outline-none focus:border-gold transition-colors duration-300"
                        />
                        <label
                          htmlFor="postal_code"
                          className="absolute left-0 -top-2 text-xs text-navy/80 tracking-[0.15em] uppercase font-semibold transition-all duration-300 peer-placeholder-shown:top-3 peer-placeholder-shown:text-base peer-placeholder-shown:text-navy/50 peer-placeholder-shown:tracking-normal peer-placeholder-shown:normal-case peer-placeholder-shown:font-normal peer-focus:-top-2 peer-focus:text-xs peer-focus:text-gold peer-focus:tracking-[0.15em] peer-focus:uppercase peer-focus:font-semibold"
                        >
                          Postal Code
                        </label>
                      </div>
                    </div>
                  </div>
                )}
                {step === 3 && (
                  <div className="space-y-8">
                    {/* Account Tier — Premium card selector */}
                    <div>
                      <p className="text-xs text-navy/80 tracking-[0.15em] uppercase font-semibold mb-4">
                        Account Tier
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {[
                          { value: 'standard', name: 'Standard', desc: 'Essential banking', badge: null },
                          { value: 'premier', name: 'Premier', desc: 'Enhanced privileges', badge: 'Popular' },
                          { value: 'private', name: 'Private', desc: 'Concierge service', badge: 'Elite' },
                        ].map((tier) => {
                          const isSelected = form.account_tier === tier.value;
                          const cardClass = isSelected
                            ? 'relative border-2 border-gold bg-gold/5 p-4 cursor-pointer transition-all duration-300'
                            : 'relative border-2 border-navy/15 bg-white p-4 cursor-pointer transition-all duration-300 hover:border-navy/40';
                          return (
                            <div
                              key={tier.value}
                              onClick={() => updateField('account_tier', tier.value)}
                              className={cardClass}
                            >
                              {tier.badge && (
                                <span className="absolute -top-2 right-3 bg-navy text-cream text-[9px] tracking-[0.15em] uppercase font-bold px-2 py-0.5">
                                  {tier.badge}
                                </span>
                              )}
                              <div className="flex items-center justify-between mb-2">
                                <p className="text-navy font-bold text-sm tracking-wide">{tier.name}</p>
                                <div className={isSelected ? 'w-4 h-4 rounded-full border-2 border-gold bg-gold flex items-center justify-center' : 'w-4 h-4 rounded-full border-2 border-navy/30'}>
                                  {isSelected && (
                                    <svg className="w-2.5 h-2.5 text-navy" viewBox="0 0 12 12" fill="none">
                                      <path d="M2 6l3 3 5-6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                                    </svg>
                                  )}
                                </div>
                              </div>
                              <p className="text-navy/60 text-[11px] font-light leading-relaxed">{tier.desc}</p>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Currency */}
                    <div className="relative">
                      <label
                        htmlFor="currency"
                        className="absolute left-0 -top-2 text-xs text-navy/80 tracking-[0.15em] uppercase font-semibold"
                      >
                        Preferred Currency
                      </label>
                      <select
                        id="currency"
                        value={form.currency}
                        onChange={(e) => updateField('currency', e.target.value)}
                        className="w-full bg-transparent border-0 border-b-2 border-navy/40 px-0 py-3 text-navy text-base font-normal focus:outline-none focus:border-gold transition-colors duration-300 appearance-none cursor-pointer"
                      >
                        <option value="USD">USD — US Dollar</option>
                        <option value="EUR">EUR — Euro</option>
                        <option value="GBP">GBP — British Pound</option>
                        <option value="CHF">CHF — Swiss Franc</option>
                        <option value="JPY">JPY — Japanese Yen</option>
                        <option value="CAD">CAD — Canadian Dollar</option>
                        <option value="AUD">AUD — Australian Dollar</option>
                        <option value="SGD">SGD — Singapore Dollar</option>
                        <option value="HKD">HKD — Hong Kong Dollar</option>
                        <option value="AED">AED — UAE Dirham</option>
                        <option value="INR">INR — Indian Rupee</option>
                        <option value="CNY">CNY — Chinese Yuan</option>
                      </select>
                    </div>

                    {/* Employment Status */}
                    <div className="relative">
                      <label
                        htmlFor="employment_status"
                        className="absolute left-0 -top-2 text-xs text-navy/80 tracking-[0.15em] uppercase font-semibold"
                      >
                        Employment Status
                      </label>
                      <select
                        id="employment_status"
                        value={form.employment_status}
                        onChange={(e) => updateField('employment_status', e.target.value)}
                        className={'w-full bg-transparent border-0 border-b-2 border-navy/40 px-0 py-3 text-base font-normal focus:outline-none focus:border-gold transition-colors duration-300 appearance-none cursor-pointer ' + (form.employment_status ? 'text-navy' : 'text-navy/50')}
                      >
                        <option value="">Select your status</option>
                        <option value="employed">Employed</option>
                        <option value="self_employed">Self-Employed</option>
                        <option value="business_owner">Business Owner</option>
                        <option value="executive">Executive / C-Suite</option>
                        <option value="investor">Private Investor</option>
                        <option value="retired">Retired</option>
                        <option value="student">Student</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                  </div>
                )}
                {step === 4 && (
                  <div className="space-y-7">
                    {/* ID Type selector */}
                    <div>
                      <p className="text-xs text-navy/80 tracking-[0.15em] uppercase font-semibold mb-4">
                        Document Type
                      </p>
                      <div className="grid grid-cols-3 gap-3">
                        {[
                          { value: 'passport', label: 'Passport' },
                          { value: 'national_id', label: 'National ID' },
                          { value: 'drivers_license', label: 'Driver License' },
                        ].map((doc) => {
                          const isSelected = form.id_type === doc.value;
                          const docClass = isSelected
                            ? 'border-2 border-gold bg-gold/5 py-3 text-center cursor-pointer transition-all duration-300'
                            : 'border-2 border-navy/15 bg-white py-3 text-center cursor-pointer transition-all duration-300 hover:border-navy/40';
                          return (
                            <div
                              key={doc.value}
                              onClick={() => updateField('id_type', doc.value)}
                              className={docClass}
                            >
                              <p className="text-navy font-semibold text-xs tracking-wide">{doc.label}</p>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* File upload zone */}
                    <div>
                      <p className="text-xs text-navy/80 tracking-[0.15em] uppercase font-semibold mb-3">
                        Upload Document
                      </p>
                      <label
                        htmlFor="id_document"
                        className="block border-2 border-dashed border-navy/25 hover:border-gold bg-white p-8 cursor-pointer transition-all duration-300 text-center group"
                      >
                        <input
                          id="id_document"
                          type="file"
                          accept="image/jpeg,image/png,image/jpg,application/pdf"
                          onChange={(e) => {
                            const file = e.target.files[0];
                            if (file) {
                              if (file.size > 5 * 1024 * 1024) {
                                setError('File size must be less than 5MB');
                                return;
                              }
                              updateField('id_document', file);
                            }
                          }}
                          className="hidden"
                        />
                        {form.id_document ? (
                          <div className="space-y-2">
                            <div className="w-12 h-12 mx-auto bg-gold/15 rounded-full flex items-center justify-center">
                              <svg className="w-6 h-6 text-gold" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7"/>
                              </svg>
                            </div>
                            <p className="text-navy font-semibold text-sm">{form.id_document.name}</p>
                            <p className="text-navy/50 text-xs font-light">
                              {(form.id_document.size / 1024).toFixed(1)} KB · Click to change
                            </p>
                          </div>
                        ) : (
                          <div className="space-y-3">
                            <div className="w-12 h-12 mx-auto bg-navy/5 group-hover:bg-gold/10 rounded-full flex items-center justify-center transition-colors">
                              <svg className="w-6 h-6 text-navy/40 group-hover:text-gold transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"/>
                              </svg>
                            </div>
                            <p className="text-navy font-semibold text-sm">Click to upload document</p>
                            <p className="text-navy/50 text-xs font-light leading-relaxed">
                              Accepted formats: JPG, PNG, PDF · Maximum 5MB
                            </p>
                          </div>
                        )}
                      </label>
                    </div>

                    {/* KYC notice */}
                    <div className="bg-navy/[0.03] border-l-2 border-gold px-4 py-3">
                      <p className="text-xs text-navy/70 font-light leading-relaxed">
                        <span className="font-semibold text-navy">Compliance Notice:</span> Your document will be securely reviewed by our compliance team within 24-48 hours. All data is encrypted and stored in accordance with GDPR and FCA regulations.
                      </p>
                    </div>
                  </div>
                )}
                {step === 5 && (
                  <div className="space-y-7">
                    {/* Password */}
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        id="password"
                        value={form.password}
                        onChange={(e) => updateField('password', e.target.value)}
                        placeholder=" "
                        className="peer w-full bg-transparent border-0 border-b-2 border-navy/40 px-0 py-3 pr-10 text-navy text-base font-normal placeholder-transparent focus:outline-none focus:border-gold transition-colors duration-300"
                      />
                      <label
                        htmlFor="password"
                        className="absolute left-0 -top-2 text-xs text-navy/80 tracking-[0.15em] uppercase font-semibold transition-all duration-300 peer-placeholder-shown:top-3 peer-placeholder-shown:text-base peer-placeholder-shown:text-navy/50 peer-placeholder-shown:tracking-normal peer-placeholder-shown:normal-case peer-placeholder-shown:font-normal peer-focus:-top-2 peer-focus:text-xs peer-focus:text-gold peer-focus:tracking-[0.15em] peer-focus:uppercase peer-focus:font-semibold"
                      >
                        Create Password
                      </label>
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-0 top-3 text-navy/60 hover:text-gold transition-colors"
                        tabIndex={-1}
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>

                      {/* Password strength indicator */}
                      {form.password && (
                        <div className="mt-3 space-y-2">
                          <div className="flex gap-1">
                            {[1, 2, 3, 4, 5].map((i) => {
                              const segClass = i <= pwStrength
                                ? 'flex-1 h-1 rounded-full transition-all ' + strengthColor
                                : 'flex-1 h-1 rounded-full bg-navy/10 transition-all';
                              return <div key={i} className={segClass} />;
                            })}
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] text-navy/60 tracking-wide">
                              Password strength: <span className="font-semibold text-navy">{strengthLabel}</span>
                            </span>
                            <span className="text-[10px] text-navy/40">
                              {form.password.length} chars
                            </span>
                          </div>
                        </div>
                      )}

                      {/* Requirements hints */}
                      <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5">
                        {[
                          { check: form.password.length >= 8, label: '8+ characters' },
                          { check: /[A-Z]/.test(form.password), label: 'Uppercase letter' },
                          { check: /[0-9]/.test(form.password), label: 'Number' },
                          { check: /[^A-Za-z0-9]/.test(form.password), label: 'Special character' },
                        ].map((req) => {
                          const iconClass = req.check ? 'text-green-600' : 'text-navy/30';
                          return (
                            <div key={req.label} className="flex items-center gap-1.5">
                              <Check className={'w-3 h-3 ' + iconClass} strokeWidth={3} />
                              <span className={req.check ? 'text-[10px] text-navy/70' : 'text-[10px] text-navy/40'}>
                                {req.label}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Confirm Password */}
                    <div className="relative">
                      <input
                        type={showConfirmPassword ? 'text' : 'password'}
                        id="confirm_password"
                        value={form.confirm_password}
                        onChange={(e) => updateField('confirm_password', e.target.value)}
                        placeholder=" "
                        className="peer w-full bg-transparent border-0 border-b-2 border-navy/40 px-0 py-3 pr-10 text-navy text-base font-normal placeholder-transparent focus:outline-none focus:border-gold transition-colors duration-300"
                      />
                      <label
                        htmlFor="confirm_password"
                        className="absolute left-0 -top-2 text-xs text-navy/80 tracking-[0.15em] uppercase font-semibold transition-all duration-300 peer-placeholder-shown:top-3 peer-placeholder-shown:text-base peer-placeholder-shown:text-navy/50 peer-placeholder-shown:tracking-normal peer-placeholder-shown:normal-case peer-placeholder-shown:font-normal peer-focus:-top-2 peer-focus:text-xs peer-focus:text-gold peer-focus:tracking-[0.15em] peer-focus:uppercase peer-focus:font-semibold"
                      >
                        Confirm Password
                      </label>
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-0 top-3 text-navy/60 hover:text-gold transition-colors"
                        tabIndex={-1}
                      >
                        {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                      {form.confirm_password && form.password === form.confirm_password && (
                        <p className="mt-2 text-[10px] text-green-700 font-semibold flex items-center gap-1">
                          <Check className="w-3 h-3" strokeWidth={3} /> Passwords match
                        </p>
                      )}
                    </div>

                    {/* Terms acceptance */}
                    <div className="pt-4 border-t border-navy/10">
                      <label className="flex items-start gap-3 cursor-pointer group">
                        <div className="relative mt-0.5 flex-shrink-0">
                          <input
                            type="checkbox"
                            checked={form.accept_terms}
                            onChange={(e) => updateField('accept_terms', e.target.checked)}
                            className="sr-only peer"
                          />
                          <div className="w-4 h-4 border-2 border-navy/50 group-hover:border-gold peer-checked:bg-gold peer-checked:border-gold transition-all flex items-center justify-center">
                            {form.accept_terms && (
                              <svg className="w-3 h-3 text-navy" viewBox="0 0 12 12" fill="none">
                                <path d="M2 6l3 3 5-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                              </svg>
                            )}
                          </div>
                        </div>
                        <span className="text-xs text-navy/70 font-light leading-relaxed">
                          I agree to the{' '}
                          <Link to="/terms" className="text-navy font-semibold border-b border-gold hover:text-gold transition-colors">Terms of Service</Link>,{' '}
                          <Link to="/privacy" className="text-navy font-semibold border-b border-gold hover:text-gold transition-colors">Privacy Policy</Link>, and consent to identity verification and compliance checks in accordance with FCA regulations.
                        </span>
                      </label>
                    </div>
                  </div>
                )}
                {step === 6 && (
                  <div className="space-y-8">
                    {/* Success animation */}
                    <div className="flex justify-center">
                      <motion.div
                        initial={{ scale: 0, rotate: -180 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ duration: 0.6, ease: [0.34, 1.56, 0.64, 1] }}
                        className="w-20 h-20 bg-gradient-to-br from-gold to-[#a68420] rounded-full flex items-center justify-center shadow-xl shadow-gold/30"
                      >
                        <Check className="w-10 h-10 text-navy" strokeWidth={3} />
                      </motion.div>
                    </div>

                    {/* Account ID reveal */}
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.4, duration: 0.6 }}
                      className="bg-navy text-cream p-6 sm:p-8 relative overflow-hidden"
                    >
                      <div className="absolute -top-20 -right-20 w-40 h-40 rounded-full bg-gold/10 blur-3xl" />
                      <div className="absolute top-6 right-6 w-12 h-12 border-t border-r border-gold/30" />
                      <div className="absolute bottom-6 left-6 w-12 h-12 border-b border-l border-gold/30" />

                      <div className="relative z-10 text-center space-y-4">
                        <p className="text-gold font-semibold tracking-[0.3em] text-[10px] uppercase">
                          Your Private Account ID
                        </p>
                        <p className="text-cream font-bold text-2xl sm:text-3xl tracking-[0.15em] font-mono">
                          {accountId || 'CB-XXXX-XXXX-XXXX'}
                        </p>
                        <button
                          onClick={copyAccountId}
                          className="inline-flex items-center gap-2 text-cream/70 hover:text-gold text-xs tracking-[0.2em] uppercase font-semibold transition-colors mt-2"
                        >
                          {copied ? (
                            <>
                              <Check className="w-3.5 h-3.5" strokeWidth={3} />
                              Copied to clipboard
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              Copy Account ID
                            </>
                          )}
                        </button>
                      </div>
                    </motion.div>

                    {/* Important notice */}
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.8, duration: 0.6 }}
                      className="bg-gold/[0.08] border-l-2 border-gold px-5 py-4"
                    >
                      <p className="text-xs text-navy/80 font-semibold tracking-wide uppercase mb-2">
                        Important — Please Save Your Account ID
                      </p>
                      <p className="text-xs text-navy/70 font-light leading-relaxed">
                        This is your unique identifier for signing in. We recommend storing it securely alongside your password. You may also sign in with your registered email address.
                      </p>
                    </motion.div>

                    {/* Next steps */}
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 1.0, duration: 0.6 }}
                      className="space-y-3"
                    >
                      <p className="text-xs text-navy/80 tracking-[0.15em] uppercase font-semibold">
                        What Happens Next
                      </p>
                      <div className="space-y-2.5">
                        {[
                          'Our compliance team will review your documents within 24-48 hours',
                          'You will receive a confirmation email once verified',
                          'Begin using your account immediately for basic services',
                        ].map((text, i) => (
                          <div key={i} className="flex items-start gap-3">
                            <div className="w-5 h-5 rounded-full bg-gold/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                              <span className="text-gold font-bold text-[10px]">{i + 1}</span>
                            </div>
                            <p className="text-xs text-navy/70 font-light leading-relaxed">{text}</p>
                          </div>
                        ))}
                      </div>
                    </motion.div>

                    {/* CTA buttons */}
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 1.2, duration: 0.6 }}
                      className="space-y-3 pt-4"
                    >
                      <button
                        onClick={() => navigate('/dashboard')}
                        className="group relative w-full bg-gold text-navy font-bold py-4 text-xs tracking-[0.3em] uppercase overflow-hidden transition-all duration-300 hover:bg-[#d4ae2f] active:scale-[0.99] shadow-lg shadow-gold/20"
                      >
                        <span className="relative z-10 flex items-center justify-center gap-3">
                          Access Your Dashboard
                          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                        </span>
                        <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/30 to-white/0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                      </button>
                      <Link
                        to="/signin"
                        className="w-full inline-flex items-center justify-center gap-3 bg-white border-2 border-navy/40 text-navy font-bold py-4 text-xs tracking-[0.3em] uppercase hover:border-navy hover:bg-navy/5 transition-all duration-300"
                      >
                        Return to Sign In
                      </Link>
                    </motion.div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            {step < 6 && (
              <div className="flex items-center gap-3 mt-10 pt-6 border-t border-navy/10">
                {step > 1 && (
                  <button
                    type="button"
                    onClick={prevStep}
                    className="flex items-center gap-2 px-6 py-3.5 text-navy/70 font-semibold text-xs tracking-[0.2em] uppercase hover:text-navy transition-colors"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Back
                  </button>
                )}
                <button
                  type="button"
                  onClick={step === 5 ? handleSubmit : nextStep}
                  disabled={loading}
                  className="group relative flex-1 bg-gold text-navy font-bold py-4 text-xs tracking-[0.3em] uppercase overflow-hidden transition-all duration-300 hover:bg-[#d4ae2f] active:scale-[0.99] shadow-lg shadow-gold/20 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  <span className="relative z-10 flex items-center justify-center gap-3">
                    {loading ? 'Processing...' : step === 5 ? 'Create Account' : 'Continue'}
                    {!loading && <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />}
                  </span>
                  <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/30 to-white/0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                </button>
              </div>
            )}

            {step < 6 && (
              <p className="text-center mt-8 text-navy/60 text-xs font-light">
                Already a member?{' '}
                <Link to="/signin" className="text-navy font-semibold border-b border-gold hover:text-gold transition-colors">
                  Sign in to your account
                </Link>
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
