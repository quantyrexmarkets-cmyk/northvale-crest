import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Plus, Trash2, Building2, ArrowRight, Loader2,
  AlertCircle, CheckCircle2, X
} from 'lucide-react';
import { banks } from '../lib/api';

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.25, 0.1, 0.25, 1] } }
};
const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.08 } } };

const EMPTY_FORM = {
  holderName: '', bankName: '', accountNumber: '',
  ifsc: '', routingNumber: '', swift: '',
  branchName: '', bankAddress: '', country: '', nickname: '',
};

export default function DashboardBanks() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);

  const load = async () => {
    try {
      const { banks: data } = await banks.list();
      setList(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.holderName || !form.bankName || !form.accountNumber) {
      return setError('Holder name, bank name and account number are required');
    }
    setSaving(true);
    try {
      await banks.add(form);
      setForm(EMPTY_FORM);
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
    } finally {
      setDeleting(null);
    }
  };

  const update = (k, v) => setForm({ ...form, [k]: v });

  return (
    <div className="max-w-xl mx-auto px-1 pb-12 relative">
      <div className="absolute -top-20 right-0 w-72 h-72 rounded-full bg-gold/[0.04] blur-3xl pointer-events-none" />

      {/* Header */}
      <motion.div initial="hidden" animate="visible" variants={stagger} className="relative z-10">
        <motion.div variants={fadeUp} className="flex items-center gap-4 mb-6 mt-2">
          <div className="w-10 h-px bg-gold" />
          <p className="text-gold font-semibold tracking-[0.3em] text-[10px] uppercase">My Banks</p>
        </motion.div>

        <motion.h2 variants={fadeUp} className="text-navy font-semibold text-3xl sm:text-4xl leading-tight tracking-tight mb-3">
          Your linked<br />
          <span className="text-gold">bank accounts.</span>
        </motion.h2>
        <motion.p variants={fadeUp} className="text-navy/60 text-sm font-light mb-10 leading-relaxed">
          Securely connect external accounts for fast withdrawals and wire transfers.
        </motion.p>

        {/* Add button */}
        {!showForm && (
          <motion.button
            variants={fadeUp}
            onClick={() => setShowForm(true)}
            className="w-full mb-8 bg-white border-2 border-navy/40 text-navy font-bold py-4 text-xs tracking-[0.3em] uppercase hover:border-gold hover:bg-gold/5 transition-all flex items-center justify-center gap-3"
          >
            <Plus className="w-4 h-4" /> Add Bank Account
          </motion.button>
        )}

        {/* Add form */}
        {showForm && (
          <motion.form
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            onSubmit={handleAdd}
            className="mb-10 space-y-7 border border-navy/15 rounded-none p-6 bg-white"
          >
            <div className="flex items-center justify-between">
              <p className="text-navy font-bold text-sm tracking-[0.2em] uppercase">New Bank Account</p>
              <button type="button" onClick={() => { setShowForm(false); setError(''); setForm(EMPTY_FORM); }}
                className="text-navy/50 hover:text-navy"><X className="w-4 h-4" /></button>
            </div>

            <Field label="Account Holder Name" value={form.holderName} onChange={(v) => update('holderName', v)} required />
            <Field label="Bank Name" value={form.bankName} onChange={(v) => update('bankName', v)} required />
            <Field label="Account Number / IBAN" value={form.accountNumber} onChange={(v) => update('accountNumber', v)} required mono />

            <div className="grid grid-cols-2 gap-5">
              <Field label="IFSC (India)" value={form.ifsc} onChange={(v) => update('ifsc', v.toUpperCase())} mono />
              <Field label="Routing # (US)" value={form.routingNumber} onChange={(v) => update('routingNumber', v)} mono />
            </div>
            <Field label="SWIFT / BIC" value={form.swift} onChange={(v) => update('swift', v.toUpperCase())} mono />

            <Field label="Branch Name" value={form.branchName} onChange={(v) => update('branchName', v)} />
            <Field label="Bank Address" value={form.bankAddress} onChange={(v) => update('bankAddress', v)} />
            <Field label="Country" value={form.country} onChange={(v) => update('country', v)} />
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

        {/* List */}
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
              <motion.div
                key={b.id}
                variants={fadeUp}
                className="bg-white border border-navy/15 p-5 flex items-center gap-4"
              >
                <div className="w-12 h-12 bg-gold/15 rounded-full flex items-center justify-center flex-shrink-0">
                  <Building2 className="w-5 h-5 text-gold" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-navy font-semibold text-sm">{b.nickname || b.bankName}</p>
                  <p className="text-navy/60 text-xs font-light truncate">{b.holderName}</p>
                  <p className="text-navy/50 font-mono text-[11px] mt-0.5 tracking-wider">
                    ••••{b.accountNumber.slice(-4)}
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

function Field({ label, value, onChange, required, hint, mono }) {
  const id = label.replace(/\s/g, '-').toLowerCase();
  return (
    <div className="relative">
      <input
        id={id}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder=" "
        required={required}
        className={`peer w-full bg-transparent border-0 border-b-2 border-navy/40 px-0 py-3 text-navy text-base placeholder-transparent focus:outline-none focus:border-gold transition-colors ${mono ? 'font-mono tracking-wider' : ''}`}
      />
      <label
        htmlFor={id}
        className="absolute left-0 -top-2 text-xs text-navy/80 tracking-[0.15em] uppercase font-semibold transition-all duration-300 peer-placeholder-shown:top-3 peer-placeholder-shown:text-base peer-placeholder-shown:text-navy/50 peer-placeholder-shown:tracking-normal peer-placeholder-shown:normal-case peer-placeholder-shown:font-normal peer-focus:-top-2 peer-focus:text-xs peer-focus:text-gold peer-focus:tracking-[0.15em] peer-focus:uppercase peer-focus:font-semibold"
      >
        {label}
      </label>
      {hint && <p className="mt-2 text-[10px] text-navy/50 tracking-wide font-light">{hint}</p>}
    </div>
  );
}
