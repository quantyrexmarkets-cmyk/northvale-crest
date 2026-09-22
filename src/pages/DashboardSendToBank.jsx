import { useState, useEffect, useMemo } from 'react';
import { useOutletContext, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight, AlertCircle, Building2, Loader2, Send, Clock, Plus, ShieldCheck
} from 'lucide-react';
import { banks, externalTransfers, fees as feesApi } from '../lib/api';
import FeeBlockerPanel from '../components/FeeBlockerPanel';
import { COUNTRIES, getCountryName } from '../lib/countries';
import { getBankCodeConfig, validateBankCode, SWIFT_CONFIG } from '../lib/bankFields';

const CURRENCY_SYMBOLS = {
  USD: '$', EUR: '€', GBP: '£', INR: '₹', JPY: '¥',
  CAD: 'C$', AUD: 'A$', CHF: 'CHF', CNY: '¥',
};

const fadeUp = { hidden: { opacity: 0, y: 24 }, visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.25, 0.1, 0.25, 1] } } };
const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.1 } } };

export default function DashboardSendToBank() {
  const { profile } = useOutletContext();
  const navigate = useNavigate();
  const currency = profile?.currency || 'USD';
  const symbol = CURRENCY_SYMBOLS[currency] || currency;
  const defaultCountry = profile?.country || 'US';

  const emptyManual = useMemo(() => ({
    holderName: '', bankName: '', accountNumber: '',
    country: defaultCountry, bankCode: '', swift: '',
    branchName: '', bankAddress: '',
  }), [defaultCountry]);

  const [step, setStep] = useState(1);
  const [mode, setMode] = useState('linked');
  const [linkedBanks, setLinkedBanks] = useState([]);
  const [selectedBankId, setSelectedBankId] = useState('');
  const [manual, setManual] = useState(emptyManual);
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');

  // Tax Code & Regulatory State
  const [taxCode, setTaxCode] = useState('');
  const [taxCountry, setTaxCountry] = useState(defaultCountry);
  const [taxConfirmed, setTaxConfirmed] = useState(true);

  const [loading, setLoading] = useState(false);
  const [loadingBanks, setLoadingBanks] = useState(true);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const codeCfg = getBankCodeConfig(manual.country);

  useEffect(() => {
    banks.list()
      .then(({ banks: data }) => setLinkedBanks(data || []))
      .catch(() => {})
      .finally(() => setLoadingBanks(false));
  }, []);

  const selectedBank = linkedBanks.find((b) => b.id === selectedBankId);
  const activeDetails = mode === 'linked' ? selectedBank : manual;
  const updateManual = (k, v) => setManual({ ...manual, [k]: v });

  const handleContinueFromSelect = () => {
    setError('');
    if (mode === 'linked' && !selectedBankId) return setError('Select a linked bank');
    if (mode === 'manual') {
      if (!manual.holderName || !manual.bankName || !manual.accountNumber) {
        return setError('Holder name, bank name and account number are required');
      }
      const cc = validateBankCode(manual.bankCode, manual.country);
      if (!cc.valid) return setError(`${codeCfg.label}: ${cc.error}`);
      if (manual.swift && !SWIFT_CONFIG.pattern.test(manual.swift)) {
        return setError('Invalid SWIFT/BIC format');
      }
    }
    setStep(2);
  };

  const handleContinueFromAmount = () => {
    setError('');
    if (!amount || Number(amount) <= 0) return setError('Enter a valid amount');
    setStep(3);
  };

  const handleContinueFromTax = () => {
    setError('');
    if (!taxCode || taxCode.trim().length < 4) {
      return setError('Please enter a valid government tax code / tax identification number');
    }
    if (!taxConfirmed) {
      return setError('You must acknowledge the tax compliance declaration to proceed');
    }
    setStep(4);
  };

  const [pendingFees, setPendingFees] = useState([]);
  const [feesChecked, setFeesChecked] = useState(false);

  useEffect(() => {
    feesApi.list()
      .then(({ pending }) => setPendingFees(pending || []))
      .catch(() => setPendingFees([]))
      .finally(() => setFeesChecked(true));
  }, []);

  const handleSubmit = async () => {
    setError('');
    setLoading(true);
    try {
      const payload = {
        amount: Number(amount),
        reason,
        taxCode: taxCode.trim().toUpperCase(),
        taxCountry,
        ...(mode === 'linked'
          ? { linkedBankId: selectedBankId }
          : {
              holderName: manual.holderName,
              bankName: manual.bankName,
              accountNumber: manual.accountNumber,
              country: manual.country,
              bankCode: manual.bankCode,
              bankCodeType: codeCfg.type,
              swift: manual.swift || null,
              branchName: manual.branchName,
              bankAddress: manual.bankAddress,
            }),
      };
      const res = await externalTransfers.send(payload);
      feesApi.list().then(({ pending }) => setPendingFees(pending || [])).catch(() => {});
      setResult(res);
      setStep(5);
    } catch (err) {
      setError(err.message || 'Transfer failed');
    } finally { setLoading(false); }
  };

  const reset = () => {
    setStep(1); setMode('linked'); setSelectedBankId(''); setManual(emptyManual);
    setAmount(''); setReason(''); setTaxCode(''); setTaxConfirmed(true);
    setError(''); setResult(null);
  };

  const STEP_LABELS = ['Bank', 'Amount', 'Tax Code', 'Review', 'Submitted'];
  const totalSteps = 4;
  const currentLabel = STEP_LABELS[Math.min(step - 1, 4)];

  if (feesChecked && pendingFees.length > 0) {
    return (
      <div className="max-w-xl mx-auto px-1 pb-12 relative">
        <div className="absolute -top-20 right-0 w-72 h-72 rounded-full bg-gold/[0.04] blur-3xl pointer-events-none" />
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white border border-navy/10 rounded-2xl p-8 mb-6 shadow-sm relative overflow-hidden"
        >
          <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-gold/40 via-gold to-gold/40" />
          <div className="flex flex-col items-center text-center">
            <div className="w-16 h-16 rounded-full bg-gold/10 border border-gold/30 flex items-center justify-center mb-5">
              <svg className="w-7 h-7 text-gold" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <p className="text-[10px] tracking-[0.3em] uppercase text-gold font-bold mb-3">Service Restricted</p>
            <h2 className="text-navy font-semibold text-2xl sm:text-3xl tracking-tight mb-3">
              Transfers Temporarily<br />Unavailable
            </h2>
            <p className="text-navy/60 text-sm font-light leading-relaxed max-w-md mb-6">
              Source of funds verification is pending on your account. International transfers are restricted until the required compliance review is completed.
            </p>
            <div className="w-full max-w-sm border-t border-navy/10 pt-5 mt-2 grid grid-cols-2 gap-4 text-left">
              <div>
                <p className="text-[9px] tracking-[0.25em] uppercase text-navy/40 font-semibold mb-1">Reference</p>
                <p className="text-navy text-xs font-mono tracking-tight">CRB-COMP-{new Date().getFullYear()}</p>
              </div>
              <div>
                <p className="text-[9px] tracking-[0.25em] uppercase text-navy/40 font-semibold mb-1">Status</p>
                <p className="text-red-700 text-xs font-semibold">Pending Verification</p>
              </div>
            </div>
          </div>
        </motion.div>
        <FeeBlockerPanel balance={profile?.balance} currency={profile?.currency} onAllCleared={() => setPendingFees([])} />
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto px-1 pb-12 relative">
      <div className="absolute -top-20 right-0 w-72 h-72 rounded-full bg-gold/[0.04] blur-3xl pointer-events-none" />

      {step <= 4 && (
        <>
          <div className="flex items-end justify-between mb-3 mt-2">
            <p className="text-navy/60 text-[10px] tracking-[0.3em] uppercase font-semibold">Step {step} of {totalSteps}</p>
            <p className="text-gold text-xs font-bold tracking-wide">{currentLabel}</p>
          </div>
          <div className="h-[3px] bg-navy/10 rounded-full overflow-hidden mb-10">
            <motion.div className="h-full bg-gold" initial={{ width: 0 }} animate={{ width: `${(step / totalSteps) * 100}%` }} transition={{ duration: 0.5 }} />
          </div>
        </>
      )}

      <motion.div initial="hidden" animate="visible" variants={stagger} className="relative z-10">
        {step <= 4 && (
          <motion.div variants={fadeUp} className="flex items-center gap-4 mb-6">
            <div className="w-10 h-px bg-gold" />
            <p className="text-gold font-semibold tracking-[0.3em] text-[10px] uppercase">Step {step} · {currentLabel}</p>
          </motion.div>
        )}

        {/* STEP 1: SELECT BANK */}
        {step === 1 && (
          <>
            <motion.h2 variants={fadeUp} className="text-navy font-semibold text-3xl sm:text-4xl leading-tight tracking-tight mb-3">
              Send to a<br />
              <span className="text-gold">bank account.</span>
            </motion.h2>
            <motion.p variants={fadeUp} className="text-navy/60 text-sm font-light mb-8 leading-relaxed">
              External transfers are reviewed within 24 hours.
            </motion.p>

            <motion.div variants={fadeUp} className="grid grid-cols-2 gap-0 border-b border-navy/15 mb-8">
              {[
                { value: 'linked', label: 'Linked Banks' },
                { value: 'manual', label: 'Enter Manually' },
              ].map((m) => (
                <button
                  key={m.value}
                  onClick={() => { setMode(m.value); setError(''); }}
                  className={`py-3 text-xs tracking-[0.2em] uppercase font-semibold border-b-2 transition-colors ${
                    mode === m.value ? 'text-gold border-gold' : 'text-navy/50 border-transparent hover:text-navy'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </motion.div>

            {mode === 'linked' && (
              <motion.div variants={fadeUp} className="space-y-3 mb-6">
                {loadingBanks ? (
                  <p className="text-navy/40 text-xs tracking-[0.2em] uppercase font-semibold text-center py-12">Loading…</p>
                ) : linkedBanks.length === 0 ? (
                  <div className="text-center py-10 border border-dashed border-navy/20">
                    <Building2 className="w-7 h-7 text-navy/30 mx-auto mb-3" />
                    <p className="text-navy/60 text-sm font-light mb-4">No linked banks yet</p>
                    <Link to="/dashboard/banks" className="inline-flex items-center gap-2 text-gold text-xs tracking-[0.2em] uppercase font-bold border-b border-gold pb-0.5">
                      <Plus className="w-3.5 h-3.5" /> Add a Bank
                    </Link>
                  </div>
                ) : linkedBanks.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setSelectedBankId(b.id)}
                    className={`w-full text-left bg-white border p-4 flex items-center gap-3 transition-all ${
                      selectedBankId === b.id ? 'border-gold shadow-lg shadow-gold/10' : 'border-navy/15 hover:border-navy/40'
                    }`}
                  >
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${selectedBankId === b.id ? 'bg-gold' : 'bg-gold/15'}`}>
                      <Building2 className={`w-4 h-4 ${selectedBankId === b.id ? 'text-navy' : 'text-gold'}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-navy font-semibold text-sm truncate">{b.nickname || b.bankName}</p>
                      <p className="text-navy/60 text-xs font-light truncate">{b.holderName}</p>
                      <p className="text-navy/50 font-mono text-[11px] mt-0.5 tracking-wider">
                        ••••{b.accountNumber.slice(-4)} · {getCountryName(b.country)}
                      </p>
                    </div>
                  </button>
                ))}
              </motion.div>
            )}

            {mode === 'manual' && (
              <motion.div variants={fadeUp} className="space-y-7 mb-6">
                <Field label="Account Holder Name" value={manual.holderName} onChange={(v) => updateManual('holderName', v)} required />
                <Field label="Bank Name" value={manual.bankName} onChange={(v) => updateManual('bankName', v)} required />
                <Field label="Account Number / IBAN" value={manual.accountNumber} onChange={(v) => updateManual('accountNumber', v)} required mono />

                <SelectField
                  label="Bank Country"
                  value={manual.country}
                  onChange={(v) => { updateManual('country', v); updateManual('bankCode', ''); }}
                  options={COUNTRIES.map((c) => ({ value: c.code, label: c.name }))}
                />

                <Field
                  label={codeCfg.label}
                  value={manual.bankCode}
                  onChange={(v) => updateManual('bankCode', v.toUpperCase())}
                  hint={codeCfg.hint}
                  placeholder={codeCfg.placeholder}
                  mono
                />

                <Field
                  label={SWIFT_CONFIG.label}
                  value={manual.swift}
                  onChange={(v) => updateManual('swift', v.toUpperCase())}
                  hint={SWIFT_CONFIG.hint}
                  placeholder={SWIFT_CONFIG.placeholder}
                  mono
                />
              </motion.div>
            )}

            {error && <ErrorBox text={error} />}

            <button
              type="button"
              onClick={handleContinueFromSelect}
              className="group relative w-full bg-gold text-navy font-bold py-4 text-xs tracking-[0.3em] uppercase hover:bg-[#d4ae2f] shadow-lg shadow-gold/20 transition-all"
            >
              <span className="flex items-center justify-center gap-3">
                Continue <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </span>
            </button>
          </>
        )}

        {/* STEP 2: AMOUNT */}
        {step === 2 && (
          <>
            <motion.h2 variants={fadeUp} className="text-navy font-semibold text-3xl sm:text-4xl leading-tight tracking-tight mb-10">
              How much<br />
              <span className="text-gold">to send?</span>
            </motion.h2>

            <motion.div variants={fadeUp} className="space-y-8 mb-8">
              <Field label={`Amount (${currency})`} type="number" value={amount} onChange={setAmount} required big />
              <Field label="Reason" value={reason} onChange={setReason} hint="Brief description for compliance" />
            </motion.div>

            {error && <ErrorBox text={error} />}

            <div className="grid grid-cols-2 gap-3">
              <button onClick={() => setStep(1)} className="bg-white border-2 border-navy/40 text-navy font-bold py-4 text-xs tracking-[0.3em] uppercase hover:border-navy hover:bg-navy/5 transition-all">← Back</button>
              <button onClick={handleContinueFromAmount} className="bg-gold text-navy font-bold py-4 text-xs tracking-[0.3em] uppercase hover:bg-[#d4ae2f] shadow-lg shadow-gold/20 transition-all flex items-center justify-center gap-2">
                Continue <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </>
        )}

        {/* STEP 3: TAX CODE CONFIRMATION */}
        {step === 3 && (
          <>
            <motion.div variants={fadeUp} className="flex items-center gap-3 mb-2">
              <div className="w-8 h-8 rounded-full bg-gold/10 border border-gold/30 flex items-center justify-center">
                <ShieldCheck className="w-4 h-4 text-gold" />
              </div>
              <span className="text-gold text-[10px] tracking-[0.25em] uppercase font-bold">Regulatory Compliance</span>
            </motion.div>

            <motion.h2 variants={fadeUp} className="text-navy font-semibold text-3xl sm:text-4xl leading-tight tracking-tight mb-3">
              Government<br />
              <span className="text-gold">Tax Code Confirmation.</span>
            </motion.h2>
            <motion.p variants={fadeUp} className="text-navy/60 text-sm font-light mb-8 leading-relaxed">
              Enter your official government tax identification code for cross-border tax confirmation and regulatory clearance.
            </motion.p>

            <motion.div variants={fadeUp} className="bg-white border border-navy/15 rounded-xl p-5 mb-8 space-y-6 shadow-sm">
              <Field
                label="Government Tax Identification Code / Tax Code"
                value={taxCode}
                onChange={(v) => setTaxCode(v.toUpperCase())}
                required
                mono
                placeholder="e.g. TIN / PAN / SSN / CPF / Tax Reg Code"
                hint="Your personal or business tax identification code required for regulatory clearance."
              />

              <SelectField
                label="Country of Tax Residence"
                value={taxCountry}
                onChange={setTaxCountry}
                options={COUNTRIES.map((c) => ({ value: c.code, label: c.name }))}
              />

              <div className="pt-2 border-t border-navy/10">
                <label className="flex items-start gap-3 cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={taxConfirmed}
                    onChange={(e) => setTaxConfirmed(e.target.checked)}
                    className="mt-1 w-4 h-4 text-gold rounded border-navy/30 focus:ring-gold cursor-pointer"
                  />
                  <span className="text-xs text-navy/70 leading-relaxed font-light group-hover:text-navy transition-colors">
                    I certify that this tax code is accurate and authorized for international cross-border remittance compliance.
                  </span>
                </label>
              </div>
            </motion.div>

            {error && <ErrorBox text={error} />}

            <div className="grid grid-cols-2 gap-3">
              <button onClick={() => setStep(2)} className="bg-white border-2 border-navy/40 text-navy font-bold py-4 text-xs tracking-[0.3em] uppercase hover:border-navy hover:bg-navy/5 transition-all">← Back</button>
              <button onClick={handleContinueFromTax} className="bg-gold text-navy font-bold py-4 text-xs tracking-[0.3em] uppercase hover:bg-[#d4ae2f] shadow-lg shadow-gold/20 transition-all flex items-center justify-center gap-2">
                Continue <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </>
        )}

        {/* STEP 4: REVIEW & CONFIRM */}
        {step === 4 && (
          <>
            <motion.h2 variants={fadeUp} className="text-navy font-semibold text-3xl sm:text-4xl leading-tight tracking-tight mb-3">
              Review<br />
              <span className="text-gold">your transfer.</span>
            </motion.h2>
            <motion.p variants={fadeUp} className="text-navy/60 text-sm font-light mb-8 leading-relaxed">
              Funds are held until compliance approves. Approval within 24 hours.
            </motion.p>

            <motion.div variants={fadeUp} className="border-l-2 border-gold pl-6 mb-8">
              <p className="text-navy/60 text-[10px] tracking-[0.25em] uppercase font-semibold mb-2">Amount</p>
              <p className="text-navy font-semibold text-5xl tracking-tight">
                {symbol} {Number(amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </p>
              <p className="text-navy/50 text-[10px] tracking-[0.25em] uppercase font-semibold mt-2">{currency}</p>
            </motion.div>

            <motion.div variants={fadeUp} className="space-y-4 mb-8">
              <Row label="Recipient" value={activeDetails.holderName} />
              <Row label="Bank" value={activeDetails.bankName} />
              <Row label="Account" value={activeDetails.accountNumber} mono />
              {activeDetails.bankCode && <Row label={getBankCodeConfig(activeDetails.country || (mode === 'linked' ? activeDetails.country : manual.country)).label} value={activeDetails.bankCode} mono />}
              {activeDetails.swift && <Row label="SWIFT/BIC" value={activeDetails.swift} mono />}
              {activeDetails.country && <Row label="Country" value={getCountryName(activeDetails.country)} />}
              {taxCode && <Row label="Government Tax Code" value={taxCode} mono bold />}
              {taxCountry && <Row label="Tax Residence" value={getCountryName(taxCountry)} />}
              {reason && <Row label="Reason" value={reason} />}
            </motion.div>

            {error && <ErrorBox text={error} />}

            <div className="grid grid-cols-2 gap-3">
              <button onClick={() => setStep(3)} disabled={loading} className="bg-white border-2 border-navy/40 text-navy font-bold py-4 text-xs tracking-[0.3em] uppercase hover:border-navy hover:bg-navy/5 transition-all">← Back</button>
              <button onClick={handleSubmit} disabled={loading || pendingFees.length > 0} className="bg-gold text-navy font-bold py-4 text-xs tracking-[0.3em] uppercase hover:bg-[#d4ae2f] shadow-lg shadow-gold/20 transition-all flex items-center justify-center gap-2 disabled:opacity-60">
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Send className="w-3.5 h-3.5" /> Submit</>}
              </button>
            </div>
          </>
        )}

        {/* STEP 5: SUCCESS / SUBMITTED */}
        {step === 5 && result && (
          <>
            <motion.div variants={fadeUp} className="flex flex-col items-center text-center mb-10">
              <motion.div
                initial={{ scale: 0, rotate: -90 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ delay: 0.2, type: 'spring', damping: 12 }}
                className="w-20 h-20 mb-6 bg-gradient-to-br from-gold to-[#a68420] rounded-full flex items-center justify-center shadow-2xl shadow-gold/30"
              >
                <Clock className="w-9 h-9 text-navy" strokeWidth={2.5} />
              </motion.div>

              <h2 className="text-navy font-semibold text-3xl sm:text-4xl leading-tight tracking-tight mb-3">
                Transfer<br />
                <span className="text-gold">submitted.</span>
              </h2>
              <p className="text-navy/60 text-sm font-light leading-relaxed max-w-sm">
                Your wire transfer is pending compliance review. You'll be notified upon approval.
              </p>
            </motion.div>

            <motion.div variants={fadeUp} className="space-y-4 mb-10">
              <Row label="Amount" value={`${symbol} ${Number(result.amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}`} bold />
              <Row label="Status" value="Pending Review" badge />
              <Row label="Bank" value={result.bankDetails.bankName} />
              <Row label="Recipient" value={result.bankDetails.holderName} />
              {taxCode && <Row label="Tax Code Verified" value={taxCode} mono />}
              <div className="flex justify-between items-baseline pt-2 border-t border-navy/15">
                <span className="text-gold text-[10px] tracking-[0.25em] uppercase font-semibold">Available Balance</span>
                <span className="text-gold font-bold text-lg tracking-tight">{symbol} {Number(result.newBalance).toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
              </div>
            </motion.div>

            <div className="grid grid-cols-2 gap-3">
              <button onClick={reset} className="bg-white border-2 border-navy/40 text-navy font-bold py-4 text-xs tracking-[0.3em] uppercase hover:border-navy hover:bg-navy/5 transition-all">New Transfer</button>
              <button onClick={() => navigate('/dashboard')} className="group bg-gold text-navy font-bold py-4 text-xs tracking-[0.3em] uppercase hover:bg-[#d4ae2f] shadow-lg shadow-gold/20 transition-all flex items-center justify-center gap-2">
                Done <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
}

function Field({ label, value, onChange, required, hint, mono, type = 'text', big, placeholder }) {
  const id = label.replace(/\s|\(|\)|\//g, '-').toLowerCase();
  return (
    <div className="relative">
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder || ' '}
        required={required}
        step={type === 'number' ? '0.01' : undefined}
        className={`peer w-full bg-transparent border-0 border-b-2 border-navy/40 px-0 py-3 text-navy text-base placeholder-navy/30 focus:outline-none focus:border-gold transition-colors ${big ? 'text-2xl font-bold tracking-tight' : ''} ${mono ? 'font-mono tracking-wider' : ''}`}
      />
      <label htmlFor={id} className={`absolute left-0 -top-2 text-xs text-navy/80 tracking-[0.15em] uppercase font-semibold transition-all duration-300 ${placeholder ? '' : 'peer-placeholder-shown:top-3 peer-placeholder-shown:text-base peer-placeholder-shown:text-navy/50 peer-placeholder-shown:tracking-normal peer-placeholder-shown:normal-case peer-placeholder-shown:font-normal'} peer-focus:-top-2 peer-focus:text-xs peer-focus:text-gold peer-focus:tracking-[0.15em] peer-focus:uppercase peer-focus:font-semibold`}>{label}</label>
      {hint && <p className="mt-2 text-[10px] text-navy/50 tracking-wide font-light">{hint}</p>}
    </div>
  );
}

function SelectField({ label, value, onChange, options }) {
  const id = label.replace(/\s/g, '-').toLowerCase();
  return (
    <div className="relative">
      <label htmlFor={id} className="block text-xs text-navy/80 tracking-[0.15em] uppercase font-semibold mb-2">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-transparent border-0 border-b-2 border-navy/40 px-0 py-3 text-navy text-base focus:outline-none focus:border-gold transition-colors appearance-none cursor-pointer"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </div>
  );
}

function Row({ label, value, mono, bold, badge }) {
  return (
    <div className="flex justify-between items-center pb-4 border-b border-navy/15">
      <span className="text-navy/50 text-[10px] tracking-[0.25em] uppercase font-semibold">{label}</span>
      {badge ? (
        <span className="px-3 py-1 bg-gold/15 border border-gold/30 text-gold text-[10px] tracking-[0.2em] uppercase font-bold">{value}</span>
      ) : (
        <span className={`text-navy text-right ml-4 ${mono ? 'font-mono text-xs tracking-wider' : 'text-sm'} ${bold ? 'font-bold' : 'font-semibold'}`}>{value}</span>
      )}
    </div>
  );
}

function ErrorBox({ text }) {
  return (
    <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="mb-6 bg-red-50/80 border-l-2 border-red-500 px-4 py-3 text-sm text-red-800 font-light flex items-start gap-2.5">
      <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" /> {text}
    </motion.div>
  );
}
