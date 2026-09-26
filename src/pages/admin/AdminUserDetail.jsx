import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft, Loader2, ShieldCheck, X, Plus, Trash2, AlertCircle,
  CheckCircle2, XCircle, UserX, UserCheck, Wallet, Lock, FileText, Eye, EyeOff, Copy, Check
} from 'lucide-react';
import { admin } from '../../lib/api';
import { COMPLIANCE_FEES, FEE_ORDER, isAccountFee } from '../../lib/feeTypes';

const fmt = (n) => Number(n || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function AdminUserDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Modals
  const [showBalanceModal, setShowBalanceModal] = useState(false);
  const [showFeeModal, setShowFeeModal] = useState(false);
  const [showKycModal, setShowKycModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteEmailInput, setDeleteEmailInput] = useState('');

  // Form states
  const [balMode, setBalMode] = useState('credit');
  const [balAmount, setBalAmount] = useState('');
  const [balReason, setBalReason] = useState('');
  const [balMerchant, setBalMerchant] = useState('');
  const [busy, setBusy] = useState(false);

  const [feeType, setFeeType] = useState('funds_authentication');
  const [feeAmount, setFeeAmount] = useState('');
  const [feeReason, setFeeReason] = useState('');

  const [kycDecision, setKycDecision] = useState('approved');
  const [kycNote, setKycNote] = useState('');

  // Security card state
  const [pwRevealed, setPwRevealed] = useState(false);
  const [pwCopied, setPwCopied] = useState(false);
  const [taxCodeInput, setTaxCodeInput] = useState('');
  const [taxCodeSaving, setTaxCodeSaving] = useState(false);
  const [taxCodeSuccess, setTaxCodeSavingSuccess] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const d = await admin.userDetail(id);
      setData(d);
      setTaxCodeInput(d?.user?.taxCode || '');
      // default fee amount
      setFeeAmount(COMPLIANCE_FEES.funds_authentication.defaultAmount.toString());
    } catch (e) {
      setError(e.message || 'Failed to load');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [id]);

  if (loading) {
    return <div className="flex justify-center py-20"><Loader2 className="w-6 h-6 text-gold animate-spin" /></div>;
  }
  if (error || !data) {
    return <div className="text-red-400 text-sm text-center py-20">{error || 'User not found'}</div>;
  }

  
  const handleSaveTaxCode = async (newCode) => {
    setTaxCodeSaving(true);
    setTaxCodeSavingSuccess(false);
    try {
      await admin.updateTaxCode({ userId: user.id, taxCode: newCode.trim().toUpperCase() });
      setTaxCodeSavingSuccess(true);
      setTimeout(() => setTaxCodeSavingSuccess(false), 2000);
      await load();
    } catch (e) {
      alert(e.message || 'Failed to update tax code');
    } finally {
      setTaxCodeSaving(false);
    }
  };

  const generateRandomTaxCode = async () => {
    const prefix = user?.country || 'US';
    const rand1 = Math.floor(1000 + Math.random() * 9000);
    const rand2 = Math.floor(1000 + Math.random() * 9000);
    const generated = `TAX-${prefix}-${rand1}-${rand2}`;
    setTaxCodeInput(generated);
    await handleSaveTaxCode(generated);
  };

  const { user, account, kycDocs, recentTransactions } = data;
  const currency = account?.currency || 'USD';

  const handleBalance = async () => {
    setBusy(true);
    try {
      await admin.balanceAdjust({
        targetUserId: user.id,
        amount: Number(balAmount),
        mode: balMode,
        reason: balReason,
        merchant: balMerchant,
      });
      setShowBalanceModal(false);
      setBalAmount(''); setBalReason('');
      await load();
    } catch (e) {
      alert(e.message);
    } finally {
      setBusy(false);
    }
  };

  const handleFeeEnable = async () => {
    setBusy(true);
    try {
      await admin.feeEnable({
        targetUserId: user.id,
        feeType,
        amount: Number(feeAmount),
        currency,
        reason: feeReason,
      });
      setShowFeeModal(false);
      setFeeAmount(COMPLIANCE_FEES.funds_authentication.defaultAmount.toString());
      setFeeReason('');
      setFeeType('funds_authentication');
      await load();
    } catch (e) {
      alert(e.message);
    } finally {
      setBusy(false);
    }
  };

  const handleFeeRemove = async (type, enabledAt) => {
    if (!confirm(`Remove ${type.replace(/_/g, ' ')} fee?`)) return;
    try {
      await admin.feeRemove({ targetUserId: user.id, feeType: type, feeEnabledAt: enabledAt });
      await load();
    } catch (e) { alert(e.message); }
  };

  const handleKyc = async () => {
    setBusy(true);
    try {
      await admin.kycDecide({ targetUserId: user.id, decision: kycDecision, note: kycNote });
      setShowKycModal(false);
      setKycNote('');
      await load();
    } catch (e) { alert(e.message); } finally { setBusy(false); }
  };

  const handleSuspend = async () => {
    const newStatus = user.status === 'active' ? 'suspended' : 'active';
    if (!confirm(`${newStatus === 'suspended' ? 'Suspend' : 'Reactivate'} this user?`)) return;
    try {
      await admin.userStatus({ targetUserId: user.id, status: newStatus });
      await load();
    } catch (e) { alert(e.message); }
  };

  const handleDelete = async () => {
    if (deleteEmailInput.trim().toLowerCase() !== user.email.toLowerCase()) {
      alert('Email does not match');
      return;
    }
    setBusy(true);
    try {
      await admin.deleteUser(user.id, deleteEmailInput.trim().toLowerCase());
      navigate('/admin/users');
    } catch (e) {
      alert(e.message);
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Back */}
      <Link to="/admin/users" className="inline-flex items-center gap-1.5 text-cream/50 hover:text-cream text-xs font-bold tracking-[0.2em] uppercase">
        <ChevronLeft className="w-3.5 h-3.5" /> All Users
      </Link>

      {/* PROFILE CARD */}
      <div className="bg-gradient-to-br from-[#070d1c] to-[#0a1226] border border-cream/10 rounded-xl p-6">
        <div className="flex items-start gap-4">
          <div className="w-14 h-14 rounded-full bg-gold/15 border border-gold/30 flex items-center justify-center font-bold text-base text-gold flex-shrink-0 overflow-hidden">
            {user.avatarUrl ? (
              <img src={user.avatarUrl} alt="" className="w-full h-full object-cover" />
            ) : (
              ((user.firstName || '?')[0] + (user.lastName || '')[0]).toUpperCase()
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-cream font-bold text-xl">{user.firstName} {user.lastName}</h1>
              {user.role === 'admin' && (
                <span className="px-2 py-0.5 text-[9px] font-bold tracking-wider uppercase bg-gold/20 text-gold rounded">Admin</span>
              )}
              {user.status === 'suspended' && (
                <span className="px-2 py-0.5 text-[9px] font-bold tracking-wider uppercase bg-red-500/20 text-red-400 rounded">Suspended</span>
              )}
            </div>
            <p className="text-cream/60 text-sm mt-1">{user.email}</p>
            <div className="flex items-center gap-3 mt-2 flex-wrap text-[11px] text-cream/40 font-mono tracking-wider">
              <span>{account?.accountId || '—'}</span>
              <span>·</span>
              <span>{user.country || '—'}</span>
              <span>·</span>
              <span>{user.phone || 'No phone'}</span>
            </div>
          </div>
        </div>

        {/* Balance + actions */}
        <div className="mt-5 pt-5 border-t border-cream/10 flex items-end justify-between flex-wrap gap-4">
          <div>
            <p className="text-cream/40 text-[10px] tracking-[0.25em] uppercase font-bold">Account Balance</p>
            <p className="text-gold text-3xl font-bold mt-1 tracking-tight">{currency} {fmt(account?.balance)}</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setShowBalanceModal(true)}
              className="px-4 py-2.5 bg-gold hover:bg-gold/90 text-navy text-[10px] font-bold tracking-[0.2em] uppercase rounded flex items-center gap-1.5"
            >
              <Wallet className="w-3.5 h-3.5" /> Adjust Balance
            </button>
            <button
              onClick={handleSuspend}
              className={`px-4 py-2.5 text-[10px] font-bold tracking-[0.2em] uppercase rounded flex items-center gap-1.5 ${
                user.status === 'active'
                  ? 'bg-red-500/15 text-red-400 hover:bg-red-500/25 border border-red-500/30'
                  : 'bg-green-500/15 text-green-400 hover:bg-green-500/25 border border-green-500/30'
              }`}
            >
              {user.status === 'active' ? <><UserX className="w-3.5 h-3.5" /> Suspend</> : <><UserCheck className="w-3.5 h-3.5" /> Reactivate</>}
            </button>
            {user.role !== 'admin' && (
              <button
                onClick={() => setShowDeleteModal(true)}
                className="px-4 py-2.5 bg-red-500/15 text-red-400 hover:bg-red-500/25 border border-red-500/30 text-[10px] font-bold tracking-[0.2em] uppercase rounded flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" /> Delete
              </button>
            )}
          </div>
        </div>
      </div>

      {/* SECURITY SECTION */}
      <div className="bg-[#070d1c] border border-cream/10 rounded-xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <Lock className="w-4 h-4 text-gold" />
          <h2 className="text-cream font-bold text-sm tracking-wide">Security</h2>
        </div>
        <div>
          <p className="text-cream/40 text-[10px] tracking-[0.25em] uppercase font-bold mb-2">Account Password</p>
          {user.password ? (
            <div className="flex items-center gap-2 bg-cream/5 border border-cream/10 rounded-lg px-4 py-3">
              <p className="flex-1 text-cream font-mono text-sm tracking-wide truncate select-all">
                {pwRevealed ? user.password : '••••••••••••'}
              </p>
              <button
                type="button"
                onClick={() => setPwRevealed(v => !v)}
                className="p-2 text-cream/60 hover:text-gold hover:bg-cream/5 rounded transition-colors"
                title={pwRevealed ? 'Hide password' : 'Reveal password'}
              >
                {pwRevealed ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(user.password);
                    setPwCopied(true);
                    setTimeout(() => setPwCopied(false), 1500);
                  } catch {}
                }}
                className="p-2 text-cream/60 hover:text-gold hover:bg-cream/5 rounded transition-colors"
                title="Copy password"
              >
                {pwCopied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 bg-amber-500/10 border border-amber-500/30 rounded-lg px-4 py-3">
              <AlertCircle className="w-4 h-4 text-amber-400 flex-shrink-0" />
              <p className="text-amber-300/90 text-xs">
                Password not available — user signed up before plaintext storage was enabled. Ask user to reset password.
              </p>
            </div>
          )}
        </div>
      </div>

      
      {/* GOVERNMENT TAX CODE SECTION */}
      <div className="bg-[#070d1c] border border-cream/10 rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-gold" />
            <h2 className="text-cream font-bold text-sm tracking-wide">Government Tax Code Verification</h2>
          </div>
          {user.taxCode && (
            <span className="px-2.5 py-0.5 bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[10px] tracking-wider uppercase font-bold rounded">
              Active Validation
            </span>
          )}
        </div>

        <p className="text-cream/60 text-xs font-light mb-4 leading-relaxed">
          Assigned government tax identification code for regulatory clearance. When set, transfers from this account must match this tax code.
        </p>

        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={taxCodeInput}
              onChange={(e) => setTaxCodeInput(e.target.value.toUpperCase())}
              placeholder="e.g. TAX-US-9821-4410"
              className="flex-1 bg-cream/5 border border-cream/15 rounded-lg px-4 py-2.5 text-cream font-mono text-sm tracking-wider uppercase focus:outline-none focus:border-gold transition-colors"
            />
            <button
              type="button"
              onClick={generateRandomTaxCode}
              className="px-3 py-2.5 bg-cream/10 hover:bg-cream/20 text-cream text-xs font-semibold rounded-lg transition-colors border border-cream/10 shrink-0"
              title="Generate random tax code"
            >
              ⚡ Auto-Generate
            </button>
          </div>

          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={() => handleSaveTaxCode(taxCodeInput)}
              disabled={taxCodeSaving}
              className="px-5 py-2 bg-gold hover:bg-[#d4ae2f] text-navy font-bold text-xs tracking-wider uppercase rounded-lg transition-all flex items-center gap-2 disabled:opacity-50"
            >
              {taxCodeSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
              {taxCodeSuccess ? 'Saved!' : 'Save Tax Code'}
            </button>

            {user.taxCode && (
              <button
                type="button"
                onClick={() => { setTaxCodeInput(''); handleSaveTaxCode(''); }}
                disabled={taxCodeSaving}
                className="text-red-400 hover:text-red-300 text-xs font-semibold transition-colors"
              >
                Clear Tax Code
              </button>
            )}
          </div>
        </div>
      </div>


      {/* KYC SECTION */}
      <div className="bg-[#070d1c] border border-cream/10 rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-gold" />
            <h2 className="text-cream font-bold text-sm tracking-wide">KYC Status</h2>
            <span className={`px-2 py-0.5 text-[9px] font-bold tracking-wider uppercase rounded border ${
              user.kycStatus === 'approved' ? 'bg-green-500/15 text-green-400 border-green-500/30' :
              (user.kycStatus === 'pending' || user.kycStatus === 'submitted') ? 'bg-amber-500/15 text-amber-400 border-amber-500/30' :
              user.kycStatus === 'rejected' ? 'bg-red-500/15 text-red-400 border-red-500/30' :
              'bg-cream/5 text-cream/40 border-cream/10'
            }`}>
              {({approved:'Approved',pending:'Under Review',submitted:'Under Review',rejected:'Rejected',not_submitted:'Not Submitted'})[user.kycStatus] || 'Not Submitted'}
            </span>
          </div>
                    {(user.kycStatus === 'pending' || user.kycStatus === 'submitted') && (
            <button
              onClick={() => setShowKycModal(true)}
              className="text-gold hover:text-gold/80 text-[10px] font-bold tracking-[0.2em] uppercase"
            >
              Review
            </button>
          )}
          {user.kycStatus === 'approved' && (
            <div className="flex items-center gap-1.5 text-green-400 text-[10px] font-bold tracking-[0.2em] uppercase">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Verified
            </div>
          )}
          {user.kycStatus === 'rejected' && (
            <button
              onClick={() => setShowKycModal(true)}
              className="text-cream/40 hover:text-red-400 text-[10px] font-bold tracking-[0.2em] uppercase transition"
            >
              Re-review
            </button>
          )}
          {(!user.kycStatus || user.kycStatus === 'not_submitted') && (
            <span className="text-cream/30 text-[10px] font-bold tracking-[0.2em] uppercase">
              Awaiting user
            </span>
          )}
        </div>
        {kycDocs.length > 0 ? (
          <div className="grid grid-cols-2 gap-2">
            {kycDocs.map(d => (
              <a key={d.id} href={d.url} target="_blank" rel="noreferrer"
                className="bg-cream/5 border border-cream/10 hover:border-gold/30 rounded p-3 transition-colors">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-gold flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-cream text-xs font-semibold truncate capitalize">{d.type}</p>
                    <p className="text-cream/40 text-[10px]">{new Date(d.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
              </a>
            ))}
          </div>
        ) : (
          <p className="text-cream/40 text-xs">No documents submitted</p>
        )}
      </div>

      {/* COMPLIANCE FEES SECTION */}
      <div className="bg-[#070d1c] border border-cream/10 rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-gold" />
            <h2 className="text-cream font-bold text-sm tracking-wide">Compliance Fees</h2>
            <span className="text-cream/40 text-xs">({user.feesRequired?.filter(f => f.status === 'pending').length || 0} pending)</span>
          </div>
          <button
            onClick={() => setShowFeeModal(true)}
            className="px-3 py-1.5 bg-gold/15 text-gold hover:bg-gold/25 border border-gold/30 text-[10px] font-bold tracking-[0.2em] uppercase rounded flex items-center gap-1.5"
          >
            <Plus className="w-3 h-3" /> Enable Fee
          </button>
        </div>
        {user.feesRequired && user.feesRequired.length > 0 ? (
          <div className="space-y-2">
            {user.feesRequired.map((f, i) => {
              const meta = COMPLIANCE_FEES[f.type];
              return (
                <div key={i} className="bg-cream/5 border border-cream/10 rounded p-3 flex items-center justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-cream text-xs font-bold">{meta?.short || f.type}</p>
                      <span className={`px-1.5 py-0.5 text-[9px] font-bold tracking-wider uppercase rounded ${
                        f.status === 'paid' ? 'bg-green-500/20 text-green-400' : 'bg-amber-500/20 text-amber-400'
                      }`}>
                        {f.status}
                      </span>
                    </div>
                    <p className="text-gold text-xs font-bold mt-0.5">{f.currency} {fmt(f.amount)}</p>
                    {f.reason && <p className="text-cream/50 text-[10px] mt-1 italic">"{f.reason}"</p>}
                  </div>
                  {f.status === 'pending' && (
                    <button
                      onClick={() => handleFeeRemove(f.type, f.enabledAt)}
                      className="p-2 text-red-400/60 hover:text-red-400 hover:bg-red-500/10 rounded transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-cream/40 text-xs">No fees enabled</p>
        )}
      </div>

      {/* RECENT TRANSACTIONS */}
      <div className="bg-[#070d1c] border border-cream/10 rounded-xl p-6">
        <h2 className="text-cream font-bold text-sm tracking-wide mb-4">Recent Transactions</h2>
        {recentTransactions.length === 0 ? (
          <p className="text-cream/40 text-xs">No transactions yet</p>
        ) : (
          <div className="divide-y divide-cream/5">
            {recentTransactions.map((t) => (
              <div key={t.id} className="py-3 flex items-center justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <p className="text-cream text-xs font-semibold truncate">{t.merchant || t.note || 'Transaction'}</p>
                  <p className="text-cream/40 text-[10px] mt-0.5">{new Date(t.createdAt).toLocaleString()}</p>
                </div>
                <p className={`text-xs font-bold ${t.type === 'credit' ? 'text-green-400' : 'text-red-400'}`}>
                  {t.type === 'credit' ? '+' : '−'}{t.currency} {fmt(t.amount)}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ═══════════ MODALS ═══════════ */}

      {/* Balance modal */}
      <AnimatePresence>
        {showBalanceModal && (
          <Modal onClose={() => !busy && setShowBalanceModal(false)} title="Adjust Balance">
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-2">
                <button onClick={() => setBalMode('credit')}
                  className={`p-3 rounded text-xs font-bold tracking-wider uppercase transition-colors ${balMode === 'credit' ? 'bg-green-500/20 text-green-400 border border-green-500/40' : 'bg-cream/5 text-cream/40 border border-cream/10'}`}>
                  Credit (+)
                </button>
                <button onClick={() => setBalMode('debit')}
                  className={`p-3 rounded text-xs font-bold tracking-wider uppercase transition-colors ${balMode === 'debit' ? 'bg-red-500/20 text-red-400 border border-red-500/40' : 'bg-cream/5 text-cream/40 border border-cream/10'}`}>
                  Debit (−)
                </button>
              </div>
              <input type="number" value={balAmount} onChange={(e) => setBalAmount(e.target.value)}
                placeholder={`Amount (${currency})`}
                className="w-full bg-cream/5 border border-cream/10 focus:border-gold/40 rounded p-3 text-cream text-sm focus:outline-none"
              />
              <input type="text" value={balMerchant} onChange={(e) => setBalMerchant(e.target.value)}
                placeholder="Merchant label (optional — e.g. Salary, Wire from Chase)"
                className="w-full bg-cream/5 border border-cream/10 focus:border-gold/40 rounded p-3 text-cream text-sm focus:outline-none"
              />
              <textarea value={balReason} onChange={(e) => setBalReason(e.target.value)}
                placeholder="Reason / note (optional)" rows={2}
                className="w-full bg-cream/5 border border-cream/10 focus:border-gold/40 rounded p-3 text-cream text-sm focus:outline-none resize-none"
              />
              <div className="flex gap-2">
                <button onClick={() => setShowBalanceModal(false)} disabled={busy}
                  className="flex-1 py-3 text-cream/60 hover:text-cream text-xs font-bold tracking-[0.2em] uppercase">Cancel</button>
                <button onClick={handleBalance} disabled={busy || !balAmount}
                  className="flex-1 py-3 bg-gold hover:bg-gold/90 disabled:opacity-50 text-navy text-xs font-bold tracking-[0.2em] uppercase rounded">
                  {busy ? 'Processing...' : 'Confirm'}
                </button>
              </div>
            </div>
          </Modal>
        )}
      </AnimatePresence>

      {/* Fee enable modal */}
      <AnimatePresence>
        {showFeeModal && (
          <Modal onClose={() => !busy && setShowFeeModal(false)} title="Enable Compliance Fee">
            <div className="space-y-4">
              <div>
                <label className="text-cream/40 text-[10px] tracking-[0.2em] uppercase font-bold">Fee Type</label>
                <select value={feeType}
                  onChange={(e) => { setFeeType(e.target.value); setFeeAmount(COMPLIANCE_FEES[e.target.value]?.defaultAmount.toString() || ''); }}
                  className="w-full mt-1 bg-cream/5 border border-cream/10 focus:border-gold/40 rounded p-3 text-cream text-sm focus:outline-none">
                  {FEE_ORDER.filter(k => isAccountFee(k)).map(k => <option key={k} value={k} className="bg-[#0a1226]">{COMPLIANCE_FEES[k].name}</option>)}
                </select>
                {COMPLIANCE_FEES[feeType] && (
                  <p className="text-cream/50 text-[10px] mt-2 leading-relaxed">{COMPLIANCE_FEES[feeType].description}</p>
                )}
              </div>
              <div>
                <label className="text-cream/40 text-[10px] tracking-[0.2em] uppercase font-bold">Amount ({currency})</label>
                <input type="number" value={feeAmount} onChange={(e) => setFeeAmount(e.target.value)}
                  className="w-full mt-1 bg-cream/5 border border-cream/10 focus:border-gold/40 rounded p-3 text-cream text-sm focus:outline-none"
                />
              </div>
              <textarea value={feeReason} onChange={(e) => setFeeReason(e.target.value)}
                placeholder="Internal reason (optional)" rows={2}
                className="w-full bg-cream/5 border border-cream/10 focus:border-gold/40 rounded p-3 text-cream text-sm focus:outline-none resize-none"
              />
              <div className="flex gap-2">
                <button onClick={() => setShowFeeModal(false)} disabled={busy}
                  className="flex-1 py-3 text-cream/60 hover:text-cream text-xs font-bold tracking-[0.2em] uppercase">Cancel</button>
                <button onClick={handleFeeEnable} disabled={busy || !feeAmount}
                  className="flex-1 py-3 bg-gold hover:bg-gold/90 disabled:opacity-50 text-navy text-xs font-bold tracking-[0.2em] uppercase rounded">
                  {busy ? 'Enabling...' : 'Enable Fee'}
                </button>
              </div>
            </div>
          </Modal>
        )}
      </AnimatePresence>

      {/* KYC modal */}
      <AnimatePresence>
        {showKycModal && (
          <Modal onClose={() => !busy && setShowKycModal(false)} title="KYC Decision">
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-2">
                <button onClick={() => setKycDecision('approved')}
                  className={`p-3 rounded text-xs font-bold tracking-wider uppercase flex items-center justify-center gap-2 ${kycDecision === 'approved' ? 'bg-green-500/20 text-green-400 border border-green-500/40' : 'bg-cream/5 text-cream/40 border border-cream/10'}`}>
                  <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                </button>
                <button onClick={() => setKycDecision('rejected')}
                  className={`p-3 rounded text-xs font-bold tracking-wider uppercase flex items-center justify-center gap-2 ${kycDecision === 'rejected' ? 'bg-red-500/20 text-red-400 border border-red-500/40' : 'bg-cream/5 text-cream/40 border border-cream/10'}`}>
                  <XCircle className="w-3.5 h-3.5" /> Reject
                </button>
              </div>
              <textarea value={kycNote} onChange={(e) => setKycNote(e.target.value)}
                placeholder={kycDecision === 'rejected' ? 'Reason for rejection (shown to user)' : 'Internal note (optional)'} rows={3}
                className="w-full bg-cream/5 border border-cream/10 focus:border-gold/40 rounded p-3 text-cream text-sm focus:outline-none resize-none"
              />
              <div className="flex gap-2">
                <button onClick={() => setShowKycModal(false)} disabled={busy}
                  className="flex-1 py-3 text-cream/60 hover:text-cream text-xs font-bold tracking-[0.2em] uppercase">Cancel</button>
                <button onClick={handleKyc} disabled={busy}
                  className="flex-1 py-3 bg-gold hover:bg-gold/90 disabled:opacity-50 text-navy text-xs font-bold tracking-[0.2em] uppercase rounded">
                  {busy ? 'Saving...' : 'Submit Decision'}
                </button>
              </div>
            </div>
          </Modal>
        )}
      </AnimatePresence>

      {/* Delete user modal */}
      <AnimatePresence>
        {showDeleteModal && (
          <Modal onClose={() => !busy && setShowDeleteModal(false)} title="Permanently Delete User">
            <div className="space-y-4">
              <div className="bg-red-500/10 border border-red-500/30 rounded p-3">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-red-400 text-xs font-bold tracking-wide">This cannot be undone</p>
                    <p className="text-cream/60 text-[11px] mt-1 leading-relaxed">
                      All data for <span className="text-cream font-mono">{user.email}</span> will be permanently deleted:
                      accounts, transactions, KYC docs, notifications, linked banks, loans — everything.
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <label className="text-cream/40 text-[10px] tracking-[0.2em] uppercase font-bold">
                  Type the email to confirm
                </label>
                <input
                  type="email"
                  value={deleteEmailInput}
                  onChange={(e) => setDeleteEmailInput(e.target.value)}
                  placeholder={user.email}
                  autoComplete="off"
                  className="w-full mt-1 bg-cream/5 border border-cream/10 focus:border-red-500/40 rounded p-3 text-cream text-sm focus:outline-none font-mono"
                />
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => { setShowDeleteModal(false); setDeleteEmailInput(''); }}
                  disabled={busy}
                  className="flex-1 py-3 text-cream/60 hover:text-cream text-xs font-bold tracking-[0.2em] uppercase"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDelete}
                  disabled={busy || deleteEmailInput.trim().toLowerCase() !== user.email.toLowerCase()}
                  className="flex-1 py-3 bg-red-500 hover:bg-red-600 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold tracking-[0.2em] uppercase rounded"
                >
                  {busy ? 'Deleting...' : 'Delete Forever'}
                </button>
              </div>
            </div>
          </Modal>
        )}
      </AnimatePresence>
    </div>
  );
}

function Modal({ children, onClose, title }) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-4">
      <motion.div initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-[#0a1226] border border-cream/10 rounded-xl max-w-md w-full overflow-hidden shadow-2xl">
        <div className="px-5 py-4 border-b border-cream/10 flex items-center justify-between">
          <h3 className="text-cream font-bold text-sm tracking-wide">{title}</h3>
          <button onClick={onClose} className="p-1.5 text-cream/40 hover:text-cream hover:bg-cream/5 rounded">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </motion.div>
    </motion.div>
  );
}
