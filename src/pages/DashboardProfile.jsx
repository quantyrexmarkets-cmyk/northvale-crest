import { useState, useEffect, useRef } from 'react';
import { useNavigate, useOutletContext, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User, Mail, Phone, MapPin, Calendar, Flag, Globe,
  Shield, KeyRound, Eye, EyeOff, Camera, Loader2,
  Check, X, AlertCircle, LogOut, ChevronRight, Pencil,
  CheckCircle2, Clock, ShieldCheck, Bell
} from 'lucide-react';
import { auth, security } from '../lib/api';
import { COUNTRIES, getCountryName } from '../lib/countries';

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.25, 0.1, 0.25, 1] } }
};
const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.08 } } };

export default function DashboardProfile() {
  const navigate = useNavigate();
  const { profile: ctxProfile } = useOutletContext();
  const [profile, setProfile] = useState(null);
  const [account, setAccount] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [searchParams, setSearchParams] = useSearchParams();

  useEffect(() => {
    if (searchParams.get('verify') === '1') {
      navigate('/dashboard/verify-identity');
      // Clean URL so it doesn't reopen on refresh
      const next = new URLSearchParams(searchParams);
      next.delete('verify');
      setSearchParams(next, { replace: true });
    }
  }, [searchParams, setSearchParams]);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [show2FAModal, setShow2FAModal] = useState(false);
  const [emailNotifPref, setEmailNotifPref] = useState(true);
  const [emailNotifSaving, setEmailNotifSaving] = useState(false);

  // Sync preferences from profile when it loads
  useEffect(() => {
    if (profile) {
      setEmailNotifPref(profile.emailNotifications !== false);
    }
  }, [profile]);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const fileInputRef = useRef(null);

  const refresh = async () => {
    setLoading(true);
    try {
      const data = await auth.me();
      setProfile(data.user);
      setAccount(data.account);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { refresh(); }, []);

  const showToast = (kind, text) => {
    setToast({ kind, text });
    setTimeout(() => setToast(null), 3000);
  };

  const handleFieldSave = async (field, value) => {
    try {
      await auth.update({ [field]: value });
      setProfile({ ...profile, [field]: value });
      showToast('success', 'Updated');
    } catch (err) {
      showToast('error', err.message || 'Update failed');
      throw err;
    }
  };

  const handleAvatarUpload = async (file) => {
    if (!file) return;
    setUploadingAvatar(true);
    try {
      const { avatarUrl } = await auth.uploadAvatar(file);
      setProfile({ ...profile, avatarUrl });
      showToast('success', 'Avatar updated');
    } catch (err) {
      showToast('error', err.message || 'Upload failed');
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSignOut = () => {
    auth.logout();
    navigate('/signin');
  };

  if (loading || !profile) {
    return <p className="text-navy/40 text-xs tracking-[0.2em] uppercase font-semibold text-center py-20">Loading profile…</p>;
  }

  const initials = ((profile.firstName?.[0] || '') + (profile.lastName?.[0] || '')).toUpperCase() || 'CB';
  const fullName = `${profile.firstName || ''} ${profile.lastName || ''}`.trim();

  return (
    <div className="max-w-2xl mx-auto pb-12 overflow-x-hidden">

      {/* ═════ HEADER (compact, no hero) ═════ */}
      <motion.div initial="hidden" animate="visible" variants={stagger} className="px-1">

        {/* ═════ AVATAR + IDENTITY ═════ */}
        <motion.div variants={fadeUp} className="flex items-center gap-5 mb-10 pb-8 border-b border-navy/15">
          <div className="relative flex-shrink-0">
            <button
              onClick={() => fileInputRef.current?.click()}
              className="group relative w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden bg-gradient-to-br from-gold to-[#a68420] flex items-center justify-center shadow-lg shadow-gold/20 cursor-pointer"
              title="Change avatar"
            >
              {profile.avatarUrl ? (
                <img src={profile.avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                <span className="text-navy font-black text-2xl sm:text-3xl tracking-tight">{initials}</span>
              )}
              <div className="absolute inset-0 bg-navy/0 group-hover:bg-navy/40 transition-colors flex items-center justify-center">
                {uploadingAvatar ? (
                  <Loader2 className="w-5 h-5 text-cream animate-spin" />
                ) : (
                  <Camera className="w-5 h-5 text-cream opacity-0 group-hover:opacity-100 transition-opacity" />
                )}
              </div>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={(e) => handleAvatarUpload(e.target.files?.[0])}
              className="hidden"
            />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-navy font-semibold text-xl sm:text-2xl tracking-tight truncate">{fullName || 'Unnamed'}</p>
            <p className="text-navy/60 text-xs sm:text-sm font-light truncate mt-0.5">{profile.email}</p>
            <p className="text-gold font-mono text-[11px] tracking-wider mt-1.5">{account?.accountId}</p>
          </div>
        </motion.div>

        {/* ═════ SECTION: ACCOUNT INFO ═════ */}
        <Section title="Account Information">
          <EditableRow icon={User}     label="First Name"   value={profile.firstName} onSave={(v) => handleFieldSave('firstName', v)} />
          <EditableRow icon={User}     label="Last Name"    value={profile.lastName}  onSave={(v) => handleFieldSave('lastName', v)} />
          <ReadOnlyRow icon={Mail}     label="Email"        value={profile.email}     locked />
          <EditableRow icon={Phone}    label="Phone"        value={profile.phone}     onSave={(v) => handleFieldSave('phone', v)} placeholder="Add phone" />
          <EditableSelectRow icon={Globe} label="Country" value={profile.country}
            onSave={(v) => handleFieldSave('country', v)}
            options={COUNTRIES.map(c => ({ value: c.code, label: c.name }))}
            display={getCountryName(profile.country)}
          />
          <ReadOnlyRow icon={Calendar} label="Date of Birth" value={profile.dob ? new Date(profile.dob).toLocaleDateString() : '—'} locked />
          <ReadOnlyRow icon={Flag}     label="Nationality"  value={profile.nationality || '—'} locked />
          <EditableRow icon={MapPin}   label="Address"      value={profile.addressLine1} onSave={(v) => handleFieldSave('addressLine1', v)} placeholder="Add address" />
        </Section>

        {/* ═════ SECTION: SECURITY ═════ */}
        <Section title="Security">
          <ActionRow
            icon={KeyRound}
            label="Password"
            value="••••••••"
            actionLabel="Change"
            onClick={() => setShowPasswordModal(true)}
          />
          <ActionRow
            icon={ShieldCheck}
            label="Two-Factor Authentication"
            value={profile.twoFactorEnabled ? "Enabled · Email codes" : "Not enabled"}
            actionLabel={profile.twoFactorEnabled ? "Disable" : "Enable"}
            onClick={() => setShow2FAModal(true)}
          />
          <InfoRow
            icon={Clock}
            label="Member since"
            value={profile.createdAt ? new Date(profile.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' }) : '—'}
          />
        </Section>

        {/* ═════ SECTION: KYC ═════ */}
        <Section title="Identity Verification">
          <KycRow status={profile.kycStatus} onVerify={() => navigate('/dashboard/verify-identity')} />
        </Section>

        {/* ═════ SECTION: PREFERENCES ═════ */}
        <Section title="Preferences">
          <InfoRow icon={Globe} label="Account Currency" value={`${account?.currency} · ${profile.country || '—'}`} />
          <ToggleRow
            icon={Bell}
            label="Email Notifications"
            description="Receive account activity and transaction alerts"
            checked={emailNotifPref}
            disabled={emailNotifSaving}
            onChange={async (next) => {
              setEmailNotifPref(next);
              setEmailNotifSaving(true);
              try {
                await security.updatePreferences({ emailNotifications: next });
                showToast('success', next ? 'Email notifications enabled' : 'Email notifications disabled');
              } catch (e) {
                setEmailNotifPref(!next);
                showToast('error', e?.message || 'Could not update preference');
              } finally {
                setEmailNotifSaving(false);
              }
            }}
          />
        </Section>

        {/* ═════ DANGER ZONE ═════ */}
        <Section title="" danger>
          <button
            onClick={handleSignOut}
            className="w-full px-4 py-4 flex items-center justify-between hover:bg-navy/[0.02] transition-colors group"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-navy/[0.04] flex items-center justify-center">
                <LogOut className="w-4 h-4 text-navy/70" />
              </div>
              <p className="text-navy font-semibold text-sm">Sign out</p>
            </div>
            <ChevronRight className="w-4 h-4 text-navy/40 group-hover:text-gold transition-colors" />
          </button>
        </Section>

      </motion.div>

      {/* ═════ 2FA MODAL ═════ */}
      <AnimatePresence>
        {show2FAModal && (
          <TwoFactorModal
            enabled={profile.twoFactorEnabled === true}
            onClose={() => setShow2FAModal(false)}
            onSuccess={(newState) => {
              setProfile({ ...profile, twoFactorEnabled: newState });
              setShow2FAModal(false);
              showToast('success', newState ? 'Two-factor authentication enabled' : 'Two-factor authentication disabled');
            }}
          />
        )}
      </AnimatePresence>

      {/* ═════ TOAST ═════ */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 30 }}
            className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-md shadow-xl border flex items-center gap-2.5 text-sm font-semibold ${
              toast.kind === 'success'
                ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                : 'bg-red-50 border-red-300 text-red-800'
            }`}
          >
            {toast.kind === 'success' ? <Check className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
            {toast.text}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ═════ PASSWORD MODAL ═════ */}
      <AnimatePresence>
        {showPasswordModal && (
          <PasswordModal
            onClose={() => setShowPasswordModal(false)}
            onSuccess={() => {
              setShowPasswordModal(false);
              showToast('success', 'Password changed successfully');
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

/* ═════════════ COMPONENTS ═════════════ */

function Section({ title, children, danger }) {
  return (
    <div className="mb-8">
      {title && (
        <div className="flex items-center gap-3 mb-3 px-1">
          <div className="w-6 h-px bg-gold/40" />
          <p className="text-navy/70 text-[10px] tracking-[0.3em] uppercase font-semibold">{title}</p>
        </div>
      )}
      <div className={`bg-white border ${danger ? 'border-navy/15' : 'border-navy/10'} rounded-md divide-y divide-navy/10 overflow-hidden`}>
        {children}
      </div>
    </div>
  );
}

function RowFrame({ icon: Icon, label, locked, children }) {
  return (
    <div className="px-4 py-3.5">
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-full bg-navy/[0.04] flex items-center justify-center flex-shrink-0 mt-0.5">
          <Icon className="w-4 h-4 text-navy/70" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <p className="text-navy/60 text-[10px] tracking-[0.2em] uppercase font-semibold">{label}</p>
            {locked && (
              <span className="text-navy/40 text-[9px] tracking-wider uppercase font-semibold">Locked</span>
            )}
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}

function ReadOnlyRow({ icon, label, value, locked }) {
  return (
    <RowFrame icon={icon} label={label} locked={locked}>
      <p className="text-navy text-sm font-medium mt-1 truncate">{value || '—'}</p>
    </RowFrame>
  );
}

function InfoRow({ icon, label, value }) {
  return (
    <RowFrame icon={icon} label={label}>
      <p className="text-navy text-sm font-medium mt-1 truncate">{value || '—'}</p>
    </RowFrame>
  );
}

function EditableRow({ icon, label, value, onSave, placeholder }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value || '');
  const [saving, setSaving] = useState(false);

  const save = async () => {
    if (draft === (value || '')) {
      setEditing(false);
      return;
    }
    setSaving(true);
    try {
      await onSave(draft);
      setEditing(false);
    } catch {
      // toast handled in parent
    } finally {
      setSaving(false);
    }
  };

  const cancel = () => {
    setDraft(value || '');
    setEditing(false);
  };

  return (
    <RowFrame icon={icon} label={label}>
      {editing ? (
        <div className="flex items-center gap-2 mt-1">
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            autoFocus
            className="flex-1 min-w-0 bg-transparent border-b border-gold py-1 text-navy text-sm font-medium focus:outline-none"
          />
          <button
            onClick={save}
            disabled={saving}
            className="p-1.5 text-gold hover:bg-gold/10 rounded-md transition-colors disabled:opacity-50"
            title="Save"
          >
            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
          </button>
          <button
            onClick={cancel}
            disabled={saving}
            className="p-1.5 text-navy/40 hover:bg-navy/5 rounded-md transition-colors"
            title="Cancel"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ) : (
        <button
          onClick={() => { setDraft(value || ''); setEditing(true); }}
          className="flex items-center gap-2 mt-1 group w-full text-left"
        >
          <span className={`text-sm truncate ${value ? 'text-navy font-medium' : 'text-navy/40 italic'}`}>
            {value || placeholder || '—'}
          </span>
          <Pencil className="w-3 h-3 text-navy/30 group-hover:text-gold transition-colors flex-shrink-0" />
        </button>
      )}
    </RowFrame>
  );
}

function EditableSelectRow({ icon, label, value, display, options, onSave }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value || '');
  const [saving, setSaving] = useState(false);

  const save = async (v) => {
    setSaving(true);
    try {
      await onSave(v);
      setEditing(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <RowFrame icon={icon} label={label}>
      {editing ? (
        <div className="flex items-center gap-2 mt-1">
          <select
            value={draft}
            onChange={(e) => { setDraft(e.target.value); save(e.target.value); }}
            autoFocus
            disabled={saving}
            className="flex-1 min-w-0 bg-transparent border-b border-gold py-1 text-navy text-sm font-medium focus:outline-none appearance-none cursor-pointer"
          >
            <option value="">—</option>
            {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
          {saving && <Loader2 className="w-3.5 h-3.5 text-gold animate-spin" />}
          <button onClick={() => setEditing(false)} className="p-1.5 text-navy/40 hover:bg-navy/5 rounded-md">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ) : (
        <button onClick={() => setEditing(true)} className="flex items-center gap-2 mt-1 group w-full text-left">
          <span className={`text-sm truncate ${value ? 'text-navy font-medium' : 'text-navy/40 italic'}`}>
            {display || '—'}
          </span>
          <Pencil className="w-3 h-3 text-navy/30 group-hover:text-gold transition-colors flex-shrink-0" />
        </button>
      )}
    </RowFrame>
  );
}

function ActionRow({ icon: Icon, label, value, actionLabel, onClick, badge, badgeColor = 'gold' }) {
  const badgeClass = {
    gold: 'bg-gold/15 border-gold/40 text-gold',
    navy: 'bg-navy/10 border-navy/30 text-navy/70',
    green: 'bg-emerald-50 border-emerald-300 text-emerald-700',
  }[badgeColor];
  return (
    <button onClick={onClick} disabled={!onClick} className="w-full px-4 py-3.5 flex items-center gap-3 hover:bg-navy/[0.02] transition-colors text-left disabled:cursor-default disabled:hover:bg-transparent">
      <div className="w-9 h-9 rounded-full bg-navy/[0.04] flex items-center justify-center flex-shrink-0">
        <Icon className="w-4 h-4 text-navy/70" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-navy/60 text-[10px] tracking-[0.2em] uppercase font-semibold">{label}</p>
        <p className="text-navy text-sm font-medium mt-1 truncate">{value}</p>
      </div>
      {badge ? (
        <span className={`px-2 py-1 text-[9px] tracking-wider uppercase font-bold border rounded ${badgeClass}`}>{badge}</span>
      ) : (
        actionLabel && (
          <span className="text-gold text-[10px] tracking-wider uppercase font-bold flex items-center gap-1">
            {actionLabel} <ChevronRight className="w-3 h-3" />
          </span>
        )
      )}
    </button>
  );
}

function KycRow({ status, onVerify }) {
  const cfg = {
    pending: { icon: Clock, color: 'text-amber-700 bg-amber-50 border-amber-300', label: 'Under Review', desc: 'Your documents are being reviewed by compliance (24–48 hrs).' },
    submitted: { icon: Clock, color: 'text-amber-700 bg-amber-50 border-amber-300', label: 'Under Review', desc: 'Documents submitted, compliance review in progress.' },
    verified: { icon: CheckCircle2, color: 'text-emerald-700 bg-emerald-50 border-emerald-300', label: 'Verified', desc: 'Your identity is fully verified.' },
    approved: { icon: CheckCircle2, color: 'text-emerald-700 bg-emerald-50 border-emerald-300', label: 'Verified', desc: 'Your identity is fully verified.' },
    rejected: { icon: AlertCircle, color: 'text-red-700 bg-red-50 border-red-300', label: 'Rejected', desc: 'Verification was not approved. Please re-submit clearer documents to complete verification.' },
    not_submitted: { icon: Clock, color: 'text-navy/60 bg-navy/5 border-navy/20', label: 'Not Submitted', desc: 'Submit a government-issued ID to unlock full account features.' },
  }[status] || { icon: Clock, color: 'text-navy/60 bg-navy/5 border-navy/20', label: 'Not Submitted', desc: 'Submit a government-issued ID to unlock full account features.' };
  const Icon = cfg.icon;

  const canVerify = status === 'not_submitted' || status === 'rejected' || status === 'not_started' || status === 'none' || !status;

  return (
    <div className="px-4 py-4">
      <div className="flex items-start gap-3">
        <div className={`w-10 h-10 rounded-full border flex items-center justify-center flex-shrink-0 ${cfg.color}`}>
          <Icon className="w-4 h-4" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="text-navy font-semibold text-sm">KYC Status</p>
            <span className={`px-2 py-0.5 text-[9px] tracking-wider uppercase font-bold border rounded ${cfg.color}`}>{cfg.label}</span>
          </div>
          {cfg.desc && <p className="text-navy/60 text-xs font-light mt-1 leading-relaxed">{cfg.desc}</p>}
            {canVerify && onVerify && (
              <button
                onClick={onVerify}
                className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 bg-gold hover:bg-gold/90 text-navy text-[10px] font-bold tracking-[0.2em] uppercase rounded transition shadow-sm"
              >
                {status === 'rejected' ? 'Re-Submit Identity' : 'Verify Identity'}
                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7"/></svg>
              </button>
            )}
            {(status === 'submitted' || status === 'pending') && (
              <p className="text-navy/50 text-[10px] mt-2 italic flex items-center gap-1">
                <Clock className="w-3 h-3 text-gold" /> No action needed — compliance review in progress.
              </p>
            )}
        </div>
      </div>
    </div>
  );
}

/* ═════════════ PASSWORD MODAL ═════════════ */
function PasswordModal({ onClose, onSuccess }) {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (next.length < 8) return setError('New password must be at least 8 characters');
    if (next !== confirm) return setError('Passwords do not match');
    setLoading(true);
    try {
      await auth.changePassword(current, next);
      onSuccess();
    } catch (err) {
      setError(err.message || 'Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 bg-navy/80 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.25, ease: [0.25, 0.1, 0.25, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="bg-cream w-full max-w-md rounded-md shadow-2xl overflow-hidden"
      >
        <div className="px-6 py-4 bg-navy text-cream flex items-center justify-between">
          <div className="flex items-center gap-3">
            <KeyRound className="w-4 h-4 text-gold" />
            <p className="text-cream font-bold text-sm">Change Password</p>
          </div>
          <button onClick={onClose} className="text-cream/60 hover:text-gold">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={submit} className="p-6 space-y-5">
          <PwdField label="Current Password" value={current} onChange={setCurrent} show={showPwd} />
          <PwdField label="New Password"     value={next}    onChange={setNext}    show={showPwd} hint="Minimum 8 characters" />
          <PwdField label="Confirm Password" value={confirm} onChange={setConfirm} show={showPwd} />

          <button
            type="button"
            onClick={() => setShowPwd(!showPwd)}
            className="text-navy/60 hover:text-gold text-[11px] tracking-wider uppercase font-bold flex items-center gap-1.5"
          >
            {showPwd ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            {showPwd ? 'Hide' : 'Show'} passwords
          </button>

          {error && (
            <div className="bg-red-50 border-l-2 border-red-500 px-3 py-2 text-sm text-red-800 font-light flex items-start gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" /> {error}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3 pt-2">
            <button type="button" onClick={onClose} disabled={loading} className="px-5 py-3 bg-white border border-navy/20 rounded-md text-navy text-[11px] tracking-[0.2em] uppercase font-bold hover:border-navy hover:bg-navy/5 transition-all">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="px-5 py-3 bg-gold rounded-md text-navy text-[11px] tracking-[0.2em] uppercase font-bold hover:bg-[#d4ae2f] shadow-lg shadow-gold/20 transition-all flex items-center justify-center gap-2 disabled:opacity-60">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Update Password'}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}

function PwdField({ label, value, onChange, show, hint }) {
  return (
    <div>
      <label className="block text-[10px] text-navy/70 tracking-[0.2em] uppercase font-semibold mb-2">{label}</label>
      <input
        type={show ? 'text' : 'password'}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required
        className="w-full bg-transparent border-b-2 border-navy/30 py-2 text-navy text-base font-medium tracking-wider focus:outline-none focus:border-gold transition-colors"
      />
      {hint && <p className="mt-1.5 text-[10px] text-navy/50 font-light">{hint}</p>}
    </div>
  );
}

/* ═══════════════════════════════════════════════
   ToggleRow — Email notifications switch
═══════════════════════════════════════════════ */
function ToggleRow({ icon: Icon, label, description, checked, disabled, onChange }) {
  return (
    <div className="w-full px-4 py-3.5 flex items-center gap-3">
      <div className="w-10 h-10 rounded-full bg-navy/5 flex items-center justify-center flex-shrink-0">
        <Icon className="w-4 h-4 text-navy" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-navy/50">{label}</p>
        <p className="text-navy text-sm font-semibold mt-0.5">{description}</p>
      </div>
      <button
        onClick={() => !disabled && onChange(!checked)}
        disabled={disabled}
        className={`relative inline-flex h-6 w-11 flex-shrink-0 items-center rounded-full transition-colors ${
          checked ? 'bg-gold' : 'bg-navy/20'
        } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
      >
        <span
          className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
            checked ? 'translate-x-5' : 'translate-x-0.5'
          }`}
        />
      </button>
    </div>
  );
}

/* ═══════════════════════════════════════════════
   TwoFactorModal — enable/disable 2FA
═══════════════════════════════════════════════ */
function TwoFactorModal({ enabled, onClose, onSuccess }) {
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!password) { setError('Password required'); return; }
    setSubmitting(true);
    setError('');
    try {
      if (enabled) {
        await security.disable2FA(password);
        onSuccess(false);
      } else {
        await security.enable2FA(password);
        onSuccess(true);
      }
    } catch (err) {
      setError(err?.message || 'Action failed');
      setSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 bg-navy/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 40 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-cream w-full max-w-md rounded-t-2xl sm:rounded-md shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="px-5 py-4 bg-navy text-cream flex items-center justify-between">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-4 h-4 text-gold" />
            <div>
              <p className="text-cream font-bold text-sm tracking-wide">
                {enabled ? 'Disable Two-Factor' : 'Enable Two-Factor'}
              </p>
              <p className="text-cream/50 text-[10px] tracking-wider uppercase">Security · Email Codes</p>
            </div>
          </div>
          <button onClick={onClose} disabled={submitting} className="p-1.5 text-cream/60 hover:text-cream hover:bg-cream/10 rounded transition">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-5 py-5 space-y-4">
          <div className={`p-3.5 rounded border ${enabled ? 'bg-red-50 border-red-200' : 'bg-gold/10 border-gold/40'}`}>
            <p className="text-navy text-[11px] font-light leading-relaxed">
              {enabled
                ? 'You will no longer receive a verification code by email each time you sign in. We recommend keeping 2FA enabled for stronger account security.'
                : 'When enabled, every sign-in will require a 6-digit verification code sent to your email address. This protects your account if your password is compromised.'}
            </p>
          </div>

          <div>
            <label className="block text-[10px] font-bold tracking-[0.2em] uppercase text-navy/50 mb-2">Confirm Password</label>
            <div className="relative">
              <input
                type={showPwd ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoFocus
                placeholder="Enter your account password"
                className="w-full px-3 py-2.5 pr-10 bg-white border border-navy/20 focus:border-gold focus:outline-none rounded text-navy text-sm font-light"
                disabled={submitting}
              />
              <button
                type="button"
                onClick={() => setShowPwd(!showPwd)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-navy/40 hover:text-navy"
                tabIndex={-1}
              >
                {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && (
            <div className="flex items-start gap-2 bg-red-50 border border-red-200 px-3 py-2.5 rounded">
              <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-red-700 text-xs leading-relaxed">{error}</p>
            </div>
          )}

          <div className="flex items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="px-4 py-2.5 text-navy/70 hover:text-navy text-xs font-bold tracking-[0.2em] uppercase disabled:opacity-40"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || !password}
              className={`flex-1 py-2.5 text-xs font-bold tracking-[0.2em] uppercase rounded flex items-center justify-center gap-2 disabled:opacity-50 transition ${
                enabled ? 'bg-red-600 hover:bg-red-700 text-white' : 'bg-gold hover:bg-gold/90 text-navy'
              }`}
            >
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : (enabled ? 'Disable 2FA' : 'Enable 2FA')}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}
