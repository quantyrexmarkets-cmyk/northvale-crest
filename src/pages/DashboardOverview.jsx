import { useState, useEffect } from 'react';
import { useOutletContext, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Grid3x3, Bell, Send, ArrowUpRight, ArrowDownRight,
  ArrowLeftRight, FileText, HandCoins, MoreHorizontal,
  Eye, EyeOff, Plus, Inbox, AlertCircle, Copy, Check
} from 'lucide-react';
import { accounts as accountsApi, transactions as transactionsApi } from '../lib/api';
import TransactionReceiptModal from '../components/TransactionReceiptModal';
import PendingFeesBanner from '../components/PendingFeesBanner';

const CURRENCY_SYMBOLS = {
  // Major
  USD: '$', EUR: '€', GBP: '£', JPY: '¥', CHF: 'CHF',
  // Asia
  INR: '₹', CNY: '¥', HKD: 'HK$', SGD: 'S$', KRW: '₩',
  THB: '฿', VND: '₫', IDR: 'Rp', MYR: 'RM', PHP: '₱',
  PKR: '₨', BDT: '৳', LKR: 'Rs', NPR: '₨',
  // Americas
  CAD: 'C$', AUD: 'A$', NZD: 'NZ$', BRL: 'R$', MXN: 'Mex$',
  ARS: '$', CLP: '$', COP: '$', PEN: 'S/',
  // Middle East
  AED: 'د.إ', SAR: '﷼', QAR: '﷼', KWD: 'د.ك', BHD: '.د.ب',
  OMR: '﷼', ILS: '₪', TRY: '₺', EGP: 'E£',
  // Africa
  ZAR: 'R', NGN: '₦', KES: 'KSh', GHS: '₵', UGX: 'USh',
  TZS: 'TSh', MAD: 'د.م.', DZD: 'د.ج', TND: 'د.ت',
  // Europe (non-EUR)
  NOK: 'kr', SEK: 'kr', DKK: 'kr', PLN: 'zł', CZK: 'Kč',
  HUF: 'Ft', RON: 'lei', BGN: 'лв', HRK: 'kn', RUB: '₽',
  UAH: '₴',
  // Crypto/Other
  XAU: 'oz', XAG: 'oz',
};

function formatCurrency(amount, currency = 'USD') {
  const symbol = CURRENCY_SYMBOLS[currency] || currency + ' ';
  const num = Number(amount || 0);
  const [whole, decimal] = num.toFixed(2).split('.');
  const wholeFormatted = Number(whole).toLocaleString('en-US');
  return { symbol, whole: wholeFormatted, decimal };
}

function getInitials(name) {
  if (!name) return 'NC';
  const parts = name.split(' ').filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return name.slice(0, 2).toUpperCase();
}

function getAvatarColor(name) {
  const colors = [
    'bg-emerald-50 text-emerald-700',
    'bg-sky-50 text-sky-700',
    'bg-violet-50 text-violet-700',
    'bg-rose-50 text-rose-700',
    'bg-amber-50 text-amber-700',
    'bg-teal-50 text-teal-700',
  ];
  const hash = (name || 'X').charCodeAt(0) % colors.length;
  return colors[hash];
}

export default function DashboardOverview() {
  const { profile } = useOutletContext();
  const [accounts, setAccounts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [selectedTx, setSelectedTx] = useState(null);
  const [loading, setLoading] = useState(true);
  const [hideBalance, setHideBalance] = useState(false);
  const [copied, setCopied] = useState(false);
  const [txFilter, setTxFilter] = useState('all');

  useEffect(() => {
    const loadData = async () => {
      if (!profile?.id) return;
      try {
        const [accRes, txRes] = await Promise.all([
          accountsApi.list(),
          transactionsApi.list({ limit: 5 }),
        ]);

        // Map backend → frontend field names
        const mappedAccounts = (accRes.accounts || []).map((a) => ({
          id: a.id,
          account_number: a.accountId,
          currency: a.currency,
          balance: a.balance,
          type: a.type,
          is_active: a.status === 'active',
          created_at: a.createdAt,
        }));

        const mappedTx = (txRes.transactions || []).map((t) => ({
          id: t.id,
          type: t.type,
          amount: t.amount,
          merchant: t.merchant,
          note: t.note,
        }));

        setAccounts(mappedAccounts);
        setTransactions(mappedTx);
      } catch (err) {
        console.error('Load dashboard data error:', err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [profile]);

  const primaryAccount = accounts[0];
  const totalBalance = accounts.reduce((sum, acc) => sum + Number(acc.balance || 0), 0);
  const primaryCurrency = profile?.currency || primaryAccount?.currency || 'USD';
  const bal = formatCurrency(totalBalance, primaryCurrency);

  // Calculate income/expense from transactions
  const income = transactions.filter(t => t.type === 'credit' || t.type === 'deposit').reduce((s, t) => s + Number(t.amount || 0), 0);
  const expense = transactions.filter(t => t.type === 'debit' || t.type === 'withdrawal' || t.type === 'transfer').reduce((s, t) => s + Number(t.amount || 0), 0);

  const accountNumber = primaryAccount?.account_number || '0000 0000 000';
  const formattedAccountNum = accountNumber.startsWith('NC-') ? accountNumber : accountNumber.replace(/(.{4})/g, '$1 ').trim();

  const kycStatus = profile?.kycStatus;
  const kycNotStarted = !kycStatus || kycStatus === 'none' || kycStatus === 'not_started' || kycStatus === 'not_submitted';
  const kycSubmitted = kycStatus === 'submitted' || kycStatus === 'pending' || kycStatus === 'pending_review' || kycStatus === 'under_review';
  const kycRejected = kycStatus === 'rejected';
  const kycVerified = kycStatus === 'approved' || kycStatus === 'verified';
  const showKycBanner = kycNotStarted || kycSubmitted || kycRejected;

  const copyAccount = async () => {
    if (!accountNumber || accountNumber === '0000 0000 000') return;
    try {
      await navigator.clipboard.writeText(accountNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Copy failed:', err);
    }
  };

  return (
    <>
    <div className="w-full min-w-0 max-w-md mx-auto lg:max-w-2xl space-y-5 pb-8 overflow-hidden">

      {/* ═══════ TOP GREETING ═══════ */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <p className="text-navy/60 text-xs font-light">Hi {profile?.first_name || 'Member'}</p>
          <p className="text-navy font-bold text-2xl tracking-tight mt-0.5">Welcome Back</p>
        </div>
        <div className="w-12 h-12 rounded-full overflow-hidden flex items-center justify-center bg-gradient-to-br from-gold to-[#a68420] shadow-lg shadow-gold/30 flex-shrink-0">
          {profile?.avatar_url ? (
            <img src={profile.avatar_url} alt="" className="w-full h-full object-cover" />
          ) : (
            <span className="text-navy font-black text-sm tracking-tight">
              {getInitials((profile?.first_name || '') + ' ' + (profile?.last_name || ''))}
            </span>
          )}
        </div>
      </motion.div>

      {/* ═══════ COMPLIANCE FEES BANNER ═══════ */}
      <PendingFeesBanner currency={primaryCurrency} />

      {/* ═══════ KYC BANNER (if pending) ═══════ */}
      {showKycBanner && (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className={`border-l-2 px-4 py-3 ${
            kycRejected
              ? 'bg-red-50 border-red-500'
              : kycSubmitted
                ? 'bg-gold/[0.08] border-gold'
                : 'bg-navy/[0.04] border-navy'
          }`}
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className={`w-4 h-4 flex-shrink-0 mt-0.5 ${
              kycRejected ? 'text-red-600' : kycSubmitted ? 'text-gold' : 'text-navy'
            }`} />
            <div className="flex-1 min-w-0">
              <p className="text-navy/80 text-[11px] font-light leading-relaxed">
                {kycNotStarted && (
                  <>
                    <span className="font-semibold">Verify your identity to unlock full access.</span>{' '}
                    Submit a government-issued ID and a selfie to start banking with no limits.
                  </>
                )}
                {kycSubmitted && (
                  <>
                    <span className="font-semibold">KYC documents submitted.</span>{' '}
                          Your identity documents are being reviewed by our compliance team. This typically takes 1–3 business days.
                  </>
                )}
                {kycRejected && (
                  <>
                    <span className="font-semibold text-red-700">Verification was not approved.</span>{' '}
                    Please re-submit clearer documents to complete verification.
                  </>
                )}
              </p>
              {(kycNotStarted || kycRejected) && (
                <Link
                  to="/dashboard/verify-identity"
                  className="inline-flex items-center gap-1.5 mt-2.5 px-3 py-1.5 bg-navy hover:bg-navy/90 text-cream text-[10px] font-bold tracking-[0.2em] uppercase rounded transition"
                >
                  Verify Identity
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7"/>
                  </svg>
                </Link>
              )}
            </div>
          </div>
        </motion.div>
      )}

      {/* ═══════ BALANCE CARD (Navy with gold) ═══════ */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="relative bg-gradient-to-br from-navy via-[#0d1830] to-[#050a18] text-cream rounded-3xl p-6 overflow-hidden shadow-xl shadow-navy/20"
      >
        {/* Decorative glows */}
        <div className="absolute -top-20 right-0 w-60 h-60 rounded-full bg-gold/10 blur-3xl pointer-events-none overflow-hidden" />
        <div className="absolute -bottom-20 left-0 w-40 h-40 rounded-full bg-gold/5 blur-3xl pointer-events-none overflow-hidden" />

        <div className="relative z-10">
          {/* Top row: label + currency badge */}
          <div className="flex items-start justify-between mb-3">
            <p className="text-cream/60 text-[10px] tracking-[0.25em] uppercase font-semibold">
              Account Balance
            </p>
            <div className="px-2.5 py-1 bg-gold/15 border border-gold/30 rounded-md">
              <p className="text-gold text-[10px] font-bold tracking-wide">{primaryCurrency} {CURRENCY_SYMBOLS[primaryCurrency]}</p>
            </div>
          </div>

          {/* Big balance */}
          <div className="flex items-end gap-2 mb-6">
            {hideBalance ? (
              <p className="text-cream font-semibold text-2xl sm:text-3xl lg:text-4xl tracking-tight break-all">••••••</p>
            ) : (
              <p className="text-cream font-semibold text-4xl tracking-tight">
                {bal.symbol} {bal.whole}<span className="text-gold font-normal">.{bal.decimal}</span>
              </p>
            )}
            <button
              onClick={() => setHideBalance(!hideBalance)}
              className="mb-1.5 text-cream/40 hover:text-gold transition-colors"
            >
              {hideBalance ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
            </button>
          </div>

          {/* Bottom: account number + Send button */}
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-cream/40 text-[9px] tracking-[0.25em] uppercase font-semibold">Account No.</p>
              <div className="flex items-center gap-2 mt-1">
                <p className="text-cream font-mono text-xs sm:text-sm font-semibold tracking-wide sm:tracking-wider truncate">{formattedAccountNum}</p>
                <button
                  onClick={copyAccount}
                  title={copied ? 'Copied!' : 'Copy Account Number'}
                  className="text-cream/50 hover:text-gold transition-colors active:scale-90"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-gold" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
            <Link
              to="/dashboard/transfers"
              className="flex items-center gap-2 bg-gold hover:bg-[#d4ae2f] text-navy font-bold px-5 py-2.5 rounded-full text-xs tracking-wide shadow-lg shadow-gold/20 active:scale-95 transition-all"
            >
              <Send className="w-3.5 h-3.5" />
              Send
            </Link>
          </div>
        </div>
      </motion.div>

      {/* ═══════ INCOME + EXPENSE CARDS ═══════ */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="grid grid-cols-2 gap-3"
      >
        <div className="bg-white border border-navy/8 rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-6 h-6 bg-emerald-50 rounded-full flex items-center justify-center">
              <ArrowDownRight className="w-3.5 h-3.5 text-emerald-700" strokeWidth={2} />
            </div>
            <p className="text-navy/60 text-[11px] font-semibold">Income</p>
          </div>
          <p className="text-navy font-bold text-lg tracking-tight">
            {hideBalance ? '••••' : formatCurrency(income, primaryCurrency).symbol + formatCurrency(income, primaryCurrency).whole}
          </p>
        </div>

        <div className="bg-white border border-navy/8 rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-6 h-6 bg-rose-50 rounded-full flex items-center justify-center">
              <ArrowUpRight className="w-3.5 h-3.5 text-rose-700" strokeWidth={2} />
            </div>
            <p className="text-navy/60 text-[11px] font-semibold">Expense</p>
          </div>
          <p className="text-navy font-bold text-lg tracking-tight">
            {hideBalance ? '••••' : formatCurrency(expense, primaryCurrency).symbol + formatCurrency(expense, primaryCurrency).whole}
          </p>
        </div>
      </motion.div>

      {/* ═══════ QUICK ACTIONS ═══════ */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <p className="text-navy font-bold text-sm mb-3">Quick Actions</p>
        <div className="grid grid-cols-4 gap-2">
          {[
            { icon: Send, label: 'Transfer', to: '/dashboard/transfers' },
            { icon: FileText, label: 'Pay Bills', to: '/dashboard/bills' },
            { icon: HandCoins, label: 'Get Loan', to: '/dashboard/loans' },
            { icon: MoreHorizontal, label: 'More', to: '/dashboard/more' },
          ].map((action) => {
            const Icon = action.icon;
            return (
              <Link
                key={action.label}
                to={action.to}
                className="group flex flex-col items-center gap-1.5 active:scale-95 transition-transform"
              >
                <div className="w-14 h-14 bg-navy/[0.04] border border-navy/10 rounded-2xl flex items-center justify-center group-hover:bg-gold/10 group-hover:border-gold/40 transition-all">
                  <Icon className="w-5 h-5 text-gold" strokeWidth={1.8} />
                </div>
                <p className="text-navy/80 text-[10px] font-semibold tracking-wide">{action.label}</p>
              </Link>
            );
          })}
        </div>
      </motion.div>

      {/* ═══════ TRANSACTIONS ═══════ */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
      >
        <div className="flex items-center justify-between mb-3">
          <p className="text-navy font-bold text-sm">Transactions</p>
          <Link to="/dashboard/statements" className="text-gold text-[11px] font-semibold tracking-wide hover:underline">
            View All
          </Link>
        </div>

        {/* Filter tabs */}
        {transactions.length > 0 && (
          <div className="flex gap-2 mb-3">
            {[
              { value: 'all', label: 'All' },
              { value: 'credit', label: 'Credit' },
              { value: 'debit', label: 'Debit' },
            ].map((tab) => {
              const isActive = txFilter === tab.value;
              const tabClass = isActive
                ? 'px-5 py-2 rounded-full bg-gold text-navy text-xs font-bold tracking-wide shadow-md shadow-gold/20 transition-all'
                : 'px-5 py-2 rounded-full bg-white border border-navy/10 text-navy/60 text-xs font-semibold tracking-wide hover:border-gold/40 transition-all';
              return (
                <button
                  key={tab.value}
                  onClick={() => setTxFilter(tab.value)}
                  className={tabClass}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        )}

        {loading ? (
          <div className="bg-white border border-navy/8 rounded-2xl p-6 text-center">
            <p className="text-navy/50 text-xs">Loading transactions...</p>
          </div>
        ) : transactions.length === 0 ? (
          <div className="bg-white border border-dashed border-navy/15 rounded-2xl p-8 text-center">
            <div className="w-12 h-12 mx-auto bg-gold/10 rounded-full flex items-center justify-center mb-3">
              <Inbox className="w-5 h-5 text-gold" />
            </div>
            <p className="text-navy font-semibold text-sm mb-1">No transactions yet</p>
            <p className="text-navy/50 text-[11px] font-light">
              Your activity will appear here once you start banking.
            </p>
          </div>
        ) : (
          <div className="bg-white border border-navy/8 rounded-2xl divide-y divide-navy/5">
            {transactions
              .filter((tx) => {
                if (txFilter === 'all') return true;
                const isCred = tx.type === 'credit' || tx.type === 'deposit';
                if (txFilter === 'credit') return isCred;
                if (txFilter === 'debit') return !isCred;
                return true;
              })
              .map((tx) => {
              const isCredit = tx.type === 'credit' || tx.type === 'deposit';
              const name = tx.merchant || tx.note || 'Transaction';
              const initials = getInitials(name);
              const colorClass = getAvatarColor(name);
              return (
                <div key={tx.id} className="flex items-center gap-3 p-3.5">
                  <div className={'w-9 h-9 rounded-full flex items-center justify-center font-bold text-[10px] ' + colorClass}>
                    {initials}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-navy font-semibold text-sm truncate">{name}</p>
                    <p className="text-navy/50 text-[10px] capitalize">{isCredit ? 'Credit' : 'Debit'}</p>
                  </div>
                  <p className={'font-bold text-sm ' + (isCredit ? 'text-emerald-700' : 'text-rose-600')}>
                    {isCredit ? '+' : '-'}{formatCurrency(tx.amount, primaryCurrency).symbol}{formatCurrency(tx.amount, primaryCurrency).whole}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </motion.div>

      {/* No accounts state — gentle prompt at bottom */}
      {accounts.length === 0 && !loading && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="bg-white border-2 border-dashed border-gold/30 rounded-2xl p-5 text-center"
        >
          <p className="text-navy font-semibold text-sm mb-1">Open your first account</p>
          <p className="text-navy/60 text-[11px] font-light mb-4 leading-relaxed">
            Begin your private banking journey with Northvale CrestPro.
          </p>
          <Link
            to="/dashboard/accounts/new"
            className="inline-flex items-center gap-2 bg-gold text-navy font-bold px-5 py-2.5 text-[11px] tracking-[0.2em] uppercase hover:bg-[#d4ae2f] active:scale-95 transition-all shadow-md shadow-gold/20 rounded-full"
          >
            <Plus className="w-3.5 h-3.5" />
            Open Account
          </Link>
        </motion.div>
      )}    </div>

      {/* Transaction Receipt Modal */}
      {selectedTx && (
        <TransactionReceiptModal
          tx={selectedTx}
          currency={primaryCurrency}
          onClose={() => setSelectedTx(null)}
        />
      )}
    </>
  );
}
