import { useState, useEffect, useMemo } from 'react';
import { useOutletContext } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Plus, Trash2, Building2, ArrowRight, Loader2,
  AlertCircle, X
} from 'lucide-react';
import { banks } from '../lib/api';
import { COUNTRIES, getCountryName } from '../lib/countries';
import { getBankCodeConfig, validateBankCode, SWIFT_CONFIG } from '../lib/bankFields';

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.25, 0.1, 0.25, 1] } }
};
const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.08 } } };

export default function DashboardBanks() {
  const { profile } = useOutletContext();
  const defaultCountry = profile?.country || 'US';

  const emptyForm = useMemo(() => ({
    holderName: '', bankName: '', accountNumber: '',
    country: defaultCountry,
    bankCode: '', swift: '',
    branchName: '', bankAddress: '', nickname: '',
  }), [defaultCountry]);

  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);

  const codeCfg = getBankCodeConfig(form.country);

  const load = async () => {
    try {
      const { banks: data } = await banks.list();
      setList(data || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const update = (k, v) => setForm({ ...form, [k]: v });

  const handleAdd = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.holderName || !form.bankName || !form.accountNumber) {
      return setError('Holder name, bank name and account number are required');
    }
    const codeCheck = validateBankCode(form.bankCode, form.country);
    if (!codeCheck.valid) return setError(`${codeCfg.label}: ${codeCheck.error}`);

    if (form.swift && !SWIFT_CONFIG.pattern.test(form.swift)) {
      return setError('Invalid SWIFT/BIC format (8 or 11 characters)');
    }

    setSaving(true);
    try {
      await banks.add({
        holderName: form.holderName,
        bankName: form.bankName,
        accountNumber: form.accountNumber,
        country: form.country,
        bankCode: form.bankCode,
        bankCodeType: codeCfg.type,
        swift: form.swift || null,
        branchName: form.branchName,
        bankAddress: form.bankAddress,
        nickname: form.nickname,
      });
      setForm(emptyForm);
      setShowForm(false);
      await load();
    } catch (err) {
      setError(err.message || 'Failed to add bank');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Remove this linked bank?')) return;
    setDeleting(id);
    try {
      await banks.remove(id);
      setList(list.filter((b) => b.id !== id));
    } catch (err) {
      alert(err.message || 'Failed to delete');
    } finally { setDeleting(null); }
  };

  return (
    <div className="max-w-xl mx-auto px-1 pb-12 relative">
      <div className="absolute -top-20 right-0 w-72 h-72 rounded-full bg-gold/[0.04] blur-3xl pointer-events-none" />

      <motion.div initial="hidden" animate="visible" variants={stagger} className="relative z-10">
        <motion.div variants={fadeUp} className="flex items-center gap-4 mb-6 mt-2">
          <div className="w-10 h-px bg-gold" />
          <p className="text-gold font-semibold tracking-[0.3em] text-[10px] uppercase">Bank Accounts</p>
        </motion.div>

        <motion.h2 variants={fadeUp} className="text-navy font-semibold text-3xl sm:text-4xl leading-tight tracking-tight mb-3">
          Your linked<br />
          <span className="text-gold">bank accounts.</span>
        </motion.h2>
        <motion.p variants={fadeUp} className="text-navy/60 text-sm font-light mb-10 leading-relaxed">
          Securely connect external accounts for fast withdrawals and wire transfers.
        </motion.p>

        {!showForm && (
          <motion.button
            variants={fadeUp}
            onClick={() => setShowForm(true)}
            className="w-full mb-8 bg-white border-2 border-navy/40 text-navy font-bold py-4 text-xs tracking-[0.3em] uppercase hover:border-gold hover:bg-gold/5 transition-all flex items-center justify-center gap-3"
          >
            <Plus className="w-4 h-4" /> Add Bank Account
          </motion.button>
        )}

        {showForm && (
          <motion.form
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            onSubmit={handleAdd}
            className="mb-10 space-y-7 border border-navy/15 p-6 bg-white"
          >
            <div className="flex items-center justify-between">
              <p className="text-navy font-bold text-sm tracking-[0.2em] uppercase">New Bank Account</p>
              <button type="button" onClick={() => { setShowForm(false); setError(''); setForm(emptyForm); }}
                className="text-navy/50 hover:text-navy"><X className="w-4 h-4" /></button>
            </div>

            <Field label="Account Holder Name" value={form.holderName} onChange={(v) => update('holderName', v)} required />
            <Field label="Bank Name" value={form.bankName} onChange={(v) => update('bankName', v)} required />
            <Field label="Account Number / IBAN" value={form.accountNumber} onChange={(v) => update('accountNumber', v)} required mono />

            {/* Country selector */}
            <SelectField
              label="Bank Country"
              value={form.country}
              onChange={(v) => { update('country', v); update('bankCode', ''); }}
              options={COUNTRIES.map((c) => ({ value: c.code, label: c.name }))}
            />

            {/* Adaptive bank code field */}
            <Field
              label={codeCfg.label}
              value={form.bankCode}
              onChange={(v) => update('bankCode', v.toUpperCase())}
              hint={codeCfg.hint}
              mono
              placeholder={codeCfg.placeholder}
            />

            {/* SWIFT - always optional */}
            <Field
              label={SWIFT_CONFIG.label}
              value={form.swift}
              onChange={(v) => update('swift', v.toUpperCase())}
              hint={SWIFT_CONFIG.hint}
              mono
              placeholder={SWIFT_CONFIG.placeholder}
            />

            <Field label="Branch Name" value={form.branchName} onChange={(v) => update('branchName', v)} />
            <Field label="Bank Address" value={form.bankAddress} onChange={(v) => update('bankAddress', v)} />
            <Field label="Nickname (optional)" value={form.nickname} onChange={(v) => update('nickname', v)} hint="e.g. My HDFC savings" />

            {error && (
              <div className="bg-red-50/80 border-l-2 border-red-500 px-4 py-3 text-sm text-red-800 font-light flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" /> {error}
              </div>
            )}

            <button
              type="submit"
              disabled={saving}
              className="group relative w-full bg-gold text-navy font-bold py-4 text-xs tracking-[0.3em] uppercase overflow-hidden transition-all hover:bg-[#d4ae2f] active:scale-[0.99] shadow-lg shadow-gold/20 disabled:opacity-60"
            >
              <span className="relative z-10 flex items-center justify-center gap-3">
                {saving ? (<><Loader2 className="w-3.5 h-3.5 animate-spin" /> Saving</>)
                       : (<>Save Bank Account <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" /></>)}
              </span>
            </button>
          </motion.form>
        )}

        {loading ? (
          <p className="text-navy/40 text-xs tracking-[0.2em] uppercase font-semibold text-center py-12">Loading…</p>
        ) : list.length === 0 && !showForm ? (
          <div className="text-center py-12 border border-dashed border-navy/20">
            <Building2 className="w-8 h-8 text-navy/30 mx-auto mb-3" />
            <p className="text-navy/60 text-sm font-light">No banks linked yet</p>
          </div>
        ) : (
          <motion.div variants={stagger} className="space-y-3">
            {list.map((b) => (
              <motion.div key={b.id} variants={fadeUp} className="bg-white border border-navy/15 p-5 flex items-center gap-4">
                <div className="w-12 h-12 bg-gold/15 rounded-full flex items-center justify-center flex-shrink-0">
                  <Building2 className="w-5 h-5 text-gold" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-navy font-semibold text-sm">{b.nickname || b.bankName}</p>
                  <p className="text-navy/60 text-xs font-light truncate">{b.holderName}</p>
                  <p className="text-navy/50 font-mono text-[11px] mt-0.5 tracking-wider">
                    ••••{b.accountNumber.slice(-4)} · {getCountryName(b.country)}
                  </p>
                </div>
                <button
                  onClick={() => handleDelete(b.id)}
                  disabled={deleting === b.id}
                  className="text-navy/40 hover:text-red-600 transition-colors p-2"
                >
                  {deleting === b.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                </button>
              </motion.div>
            ))}
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}

function Field({ label, value, onChange, required, hint, mono, placeholder }) {
  const id = label.replace(/\s|\/|\(|\)/g, '-').toLowerCase();
  return (
    <div className="relative">
      <input
        id={id}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder || ' '}
        required={required}
        className={`peer w-full bg-transparent border-0 border-b-2 border-navy/40 px-0 py-3 text-navy text-base placeholder-navy/30 focus:outline-none focus:border-gold transition-colors ${mono ? 'font-mono tracking-wider' : ''}`}
      />
      <label
        htmlFor={id}
        className={`absolute left-0 -top-2 text-xs text-navy/80 tracking-[0.15em] uppercase font-semibold transition-all duration-300 ${placeholder ? '' : 'peer-placeholder-shown:top-3 peer-placeholder-shown:text-base peer-placeholder-shown:text-navy/50 peer-placeholder-shown:tracking-normal peer-placeholder-shown:normal-case peer-placeholder-shown:font-normal'} peer-focus:-top-2 peer-focus:text-xs peer-focus:text-gold peer-focus:tracking-[0.15em] peer-focus:uppercase peer-focus:font-semibold`}
      >
        {label}
      </label>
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
