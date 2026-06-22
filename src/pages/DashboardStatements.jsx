import { useState, useEffect, useMemo, useCallback } from 'react';
import { useOutletContext } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, Filter, Download, FileText, Loader2, X, Image as ImageIcon,
  ArrowDownLeft, ArrowUpRight, Calendar, ChevronDown, Sparkles
} from 'lucide-react';
import { transactions as txApi } from '../lib/api';
import { downloadCSV, previewPDF, buildImageDataURL, downloadImageFromDataURL } from '../lib/exportUtils';

const CURRENCY_SYMBOLS = {
  USD: '$', EUR: '€', GBP: '£', INR: '₹', JPY: '¥',
  CAD: 'C$', AUD: 'A$', CHF: 'CHF', CNY: '¥',
};

const PERIODS = [
  { id: 'month', label: 'This Month' },
  { id: '30d',   label: '30 Days' },
  { id: '90d',   label: '90 Days' },
  { id: 'ytd',   label: 'YTD' },
  { id: 'all',   label: 'All' },
  { id: 'custom',label: 'Custom' },
];

const CATEGORIES = [
  { id: 'all',      label: 'All',      type: null,     category: null },
  { id: 'credit',   label: 'Credit',   type: 'credit', category: null },
  { id: 'debit',    label: 'Debit',    type: 'debit',  category: null },
  { id: 'pending',  label: 'Pending',  type: null,     category: 'pending' },
  { id: 'transfer', label: 'Transfers',type: null,     category: 'transfer' },
  { id: 'wire',     label: 'Wires',    type: null,     category: 'wire' },
  { id: 'crypto',   label: 'Crypto',   type: null,     category: 'crypto' },
  { id: 'deposit',  label: 'Deposits', type: null,     category: 'deposit' },
];

const PAGE_SIZE = 10;

const fadeUp = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.25, 0.1, 0.25, 1] } } };
const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.05 } } };

function getRange(period, customFrom, customTo) {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  switch (period) {
    case 'month': {
      const from = new Date(now.getFullYear(), now.getMonth(), 1);
      return { from: from.toISOString(), to: null };
    }
    case '30d': {
      const from = new Date(today); from.setDate(from.getDate() - 30);
      return { from: from.toISOString(), to: null };
    }
    case '90d': {
      const from = new Date(today); from.setDate(from.getDate() - 90);
      return { from: from.toISOString(), to: null };
    }
    case 'ytd': {
      const from = new Date(now.getFullYear(), 0, 1);
      return { from: from.toISOString(), to: null };
    }
    case 'all':
      return { from: null, to: null };
    case 'custom':
      return { from: customFrom || null, to: customTo || null };
    default:
      return { from: null, to: null };
  }
}

export default function DashboardStatements() {
  const { profile } = useOutletContext();
  const currency = profile?.currency || 'USD';
  const symbol = CURRENCY_SYMBOLS[currency] || currency;

  const [period, setPeriod] = useState('month');
  const [customFrom, setCustomFrom] = useState('');
  const [customTo, setCustomTo] = useState('');
  const [categoryId, setCategoryId] = useState('all');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [list, setList] = useState([]);
  const [summary, setSummary] = useState({ income: 0, expense: 0, net: 0, count: 0 });
  const [skip, setSkip] = useState(0);
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [pdfPreview, setPdfPreview] = useState(null); // { url, filename, doc }
  const [imagePreview, setImagePreview] = useState(null); // { dataUrl, filename }
  const [generatingImage, setGeneratingImage] = useState(false);

  // Debounce search input
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 350);
    return () => clearTimeout(t);
  }, [search]);

  const range = useMemo(() => getRange(period, customFrom, customTo), [period, customFrom, customTo]);
  const cat = CATEGORIES.find((c) => c.id === categoryId);

  const fetchPage = useCallback(async (newSkip = 0, append = false) => {
    if (append) setLoadingMore(true); else setLoading(true);
    try {
      const res = await txApi.list({
        limit: PAGE_SIZE,
        skip: newSkip,
        from: range.from,
        to: range.to,
        type: cat?.type,
        category: cat?.category,
        search: debouncedSearch,
      });
      if (append) {
        setList((prev) => [...prev, ...(res.transactions || [])]);
      } else {
        setList(res.transactions || []);
      }
      setSummary(res.summary || { income: 0, expense: 0, net: 0, count: 0 });
      setTotal(res.total || 0);
      setHasMore(res.hasMore || false);
      setSkip(newSkip + (res.transactions?.length || 0));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [range.from, range.to, cat?.type, cat?.category, debouncedSearch]);

  useEffect(() => { fetchPage(0, false); }, [fetchPage]);

  const loadMore = () => fetchPage(skip, true);

  // Group by date
  const grouped = useMemo(() => {
    const groups = {};
    list.forEach((t) => {
      const d = new Date(t.createdAt);
      const key = d.toDateString();
      if (!groups[key]) groups[key] = [];
      groups[key].push(t);
    });
    return Object.entries(groups).sort(([a], [b]) => new Date(b) - new Date(a));
  }, [list]);

  // Export — fetch ALL filtered rows (no pagination)
  const handleExport = async (kind) => {
    if (kind === 'image') setGeneratingImage(true);
    try {
      const res = await txApi.list({
        limit: 1000,
        from: range.from,
        to: range.to,
        type: cat?.type,
        category: cat?.category,
        search: debouncedSearch,
      });
      const rows = res.transactions || [];
      const baseOpts = {
        title: 'Account Statement',
        subtitle: `${cat.label} · ${PERIODS.find(p => p.id === period)?.label || ''}`,
        summary: res.summary,
        rows,
        currency,
        accountId: profile?.account_id,
        holderName: `${profile?.first_name || ''} ${profile?.last_name || ''}`.trim(),
      };

      if (kind === 'csv') {
        downloadCSV(rows.map((r) => ({
          Date: new Date(r.createdAt).toLocaleDateString(),
          Description: r.merchant || '',
          Note: r.note || '',
          Type: r.type,
          Category: r.category,
          Status: r.status,
          Amount: `${r.type === 'credit' ? '+' : '-'}${r.amount}`,
          Currency: r.currency,
        })), `crownbridge-statement-${Date.now()}.csv`);
      } else if (kind === 'pdf') {
        const result = previewPDF(baseOpts);
        setPdfPreview(result);
      } else if (kind === 'image') {
        setGeneratingImage(true);
        const dataUrl = await buildImageDataURL(baseOpts);
        setImagePreview({
          dataUrl,
          filename: `crownbridge-statement-${new Date().toISOString().slice(0, 10)}.png`,
        });
      }
    } catch (err) {
      alert(err.message || 'Export failed');
    } finally {
      setGeneratingImage(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto pb-12 overflow-x-hidden">

      {/* ═════ COMPACT HEADER ═════ */}
      <motion.div initial="hidden" animate="visible" variants={stagger} className="px-1">

        {/* Section marker */}
        <motion.div variants={fadeUp} className="flex items-center gap-3 mt-2 mb-6">
          <p className="text-gold font-bold text-xs tracking-[0.35em]">03</p>
          <div className="w-6 h-px bg-gold/60" />
          <p className="text-navy/70 text-[10px] tracking-[0.35em] uppercase font-semibold">Records</p>
        </motion.div>

        <motion.h1 variants={fadeUp} className="text-navy font-semibold text-3xl sm:text-4xl leading-tight tracking-tight mb-2">
          Statement
        </motion.h1>
        <motion.p variants={fadeUp} className="text-navy/60 text-sm font-light mb-8">
          Complete record of your activity, exportable on demand.
        </motion.p>

        {/* Summary strip */}
        <motion.div variants={fadeUp} className="grid grid-cols-3 gap-3 mb-6 border-y border-navy/15 py-5">
          <SummaryStat label="Income"   value={summary.income}  color="text-emerald-700" prefix="+" symbol={symbol} />
          <SummaryStat label="Expenses" value={summary.expense} color="text-red-700"     prefix="-" symbol={symbol} />
          <SummaryStat
            label="Net"
            value={Math.abs(summary.net)}
            color={summary.net >= 0 ? 'text-navy' : 'text-red-700'}
            prefix={summary.net >= 0 ? '+' : '-'}
            symbol={symbol}
          />
        </motion.div>

        {/* Search + Export bar */}
        <motion.div variants={fadeUp} className="flex flex-col sm:flex-row gap-2 mb-5">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-navy/40" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search description, note, account…"
              className="w-full pl-10 pr-3 py-2.5 bg-white border border-navy/15 rounded-md focus:border-gold focus:outline-none text-sm text-navy placeholder-navy/40 transition-colors"
            />
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => handleExport('csv')}
              className="flex-1 sm:flex-none px-4 py-2.5 bg-white border border-navy/15 rounded-md text-navy text-[11px] tracking-[0.2em] uppercase font-bold hover:border-gold hover:bg-gold/5 transition-all flex items-center justify-center gap-2"
              title="Download CSV"
            >
              <Download className="w-3.5 h-3.5" /> CSV
            </button>
            <button
              onClick={() => handleExport('image')}
              disabled={generatingImage}
              className="flex-1 sm:flex-none px-4 py-2.5 bg-white border border-navy/15 rounded-md text-navy text-[11px] tracking-[0.2em] uppercase font-bold hover:border-gold hover:bg-gold/5 transition-all flex items-center justify-center gap-2 disabled:opacity-60"
              title="Save as Image"
            >
              {generatingImage ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ImageIcon className="w-3.5 h-3.5" />} IMG
            </button>
            <button
              onClick={() => handleExport('pdf')}
              className="flex-1 sm:flex-none px-4 py-2.5 bg-navy text-cream rounded-md text-[11px] tracking-[0.2em] uppercase font-bold hover:bg-[#0d1830] transition-all flex items-center justify-center gap-2"
              title="Download PDF"
            >
              <FileText className="w-3.5 h-3.5" /> PDF
            </button>
          </div>
        </motion.div>

        {/* Period pills */}
        <motion.div variants={fadeUp} className="mb-3">
          <p className="text-navy/50 text-[9px] tracking-[0.3em] uppercase font-semibold mb-2">Period</p>
          <div className="flex flex-wrap gap-1.5">
            {PERIODS.map((p) => (
              <Chip key={p.id} active={period === p.id} onClick={() => setPeriod(p.id)} label={p.label} />
            ))}
          </div>
          <AnimatePresence>
            {period === 'custom' && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="flex gap-2 mt-3">
                  <DateInput label="From" value={customFrom} onChange={setCustomFrom} />
                  <DateInput label="To"   value={customTo}   onChange={setCustomTo} />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Category chips */}
        <motion.div variants={fadeUp} className="mb-8">
          <p className="text-navy/50 text-[9px] tracking-[0.3em] uppercase font-semibold mb-2">Category</p>
          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((c) => (
              <Chip key={c.id} active={categoryId === c.id} onClick={() => setCategoryId(c.id)} label={c.label} />
            ))}
          </div>
        </motion.div>

        {/* Active filter chip indicator */}
        {(debouncedSearch || categoryId !== 'all' || period !== 'all') && (
          <p className="text-navy/50 text-[11px] mb-4 font-light">
            Showing {total} {total === 1 ? 'entry' : 'entries'}
            {debouncedSearch && <> matching "<span className="text-navy">{debouncedSearch}</span>"</>}
          </p>
        )}

        {/* ═════ LEDGER ═════ */}
        {loading ? (
          <p className="text-navy/40 text-xs tracking-[0.2em] uppercase font-semibold text-center py-16">Loading…</p>
        ) : list.length === 0 ? (
          <div className="text-center py-16 border border-dashed border-navy/20">
            <Sparkles className="w-7 h-7 text-navy/30 mx-auto mb-3" />
            <p className="text-navy/60 text-sm font-light">No transactions match your filters</p>
          </div>
        ) : (
          <div className="space-y-7">
            {grouped.map(([day, items]) => (
              <div key={day}>
                <div className="flex items-center justify-between mb-2 px-1">
                  <p className="text-navy/50 text-[10px] tracking-[0.3em] uppercase font-semibold">
                    {new Date(day).toLocaleDateString('en-GB', { weekday: 'short', day: '2-digit', month: 'long', year: 'numeric' })}
                  </p>
                  <p className="text-navy/40 text-[10px] tabular-nums">{items.length} {items.length === 1 ? 'item' : 'items'}</p>
                </div>
                <div className="bg-white border border-navy/10 divide-y divide-navy/10">
                  {items.map((t) => <LedgerRow key={t.id} t={t} symbol={symbol} />)}
                </div>
              </div>
            ))}

            {hasMore && (
              <button
                onClick={loadMore}
                disabled={loadingMore}
                className="w-full py-4 bg-white border border-navy/20 rounded-md text-navy text-[11px] tracking-[0.3em] uppercase font-bold hover:border-gold hover:bg-gold/5 transition-all flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {loadingMore ? <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Loading</> : <>Load More <ChevronDown className="w-3.5 h-3.5" /></>}
              </button>
            )}

            <p className="text-navy/30 text-[10px] text-center tracking-wider uppercase font-semibold pt-4">
              {list.length} of {total} shown
            </p>
          </div>
        )}

      {/* ═════ PDF PREVIEW MODAL ═════ */}
      <AnimatePresence>
        {pdfPreview && (
          <PDFPreviewModal
            url={pdfPreview.url}
            filename={pdfPreview.filename}
            onClose={() => {
              URL.revokeObjectURL(pdfPreview.url);
              setPdfPreview(null);
            }}
            onDownload={() => pdfPreview.doc.save(pdfPreview.filename)}
          />
        )}
        {imagePreview && (
          <ImagePreviewModal
            dataUrl={imagePreview.dataUrl}
            filename={imagePreview.filename}
            onClose={() => setImagePreview(null)}
            onDownload={() => downloadImageFromDataURL(imagePreview.dataUrl, imagePreview.filename)}
          />
        )}
      </AnimatePresence>

      </motion.div>
    </div>
  );
}

/* ── COMPONENTS ── */

function SummaryStat({ label, value, color, prefix, symbol }) {
  return (
    <div className="min-w-0">
      <p className="text-navy/50 text-[9px] tracking-[0.25em] uppercase font-semibold mb-1.5">{label}</p>
      <p className={`font-bold text-base sm:text-lg tabular-nums tracking-tight truncate ${color}`}>
        {prefix}{symbol}{Number(value || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
      </p>
    </div>
  );
}

function Chip({ active, onClick, label }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-3.5 py-1.5 text-[10px] tracking-wider uppercase font-bold border rounded-md transition-all ${
        active
          ? 'bg-navy text-cream border-navy shadow-sm'
          : 'bg-white text-navy/60 border-navy/20 hover:border-gold hover:text-navy'
      }`}
    >
      {label}
    </button>
  );
}

function DateInput({ label, value, onChange }) {
  return (
    <div className="flex-1">
      <label className="block text-[9px] text-navy/50 tracking-[0.2em] uppercase font-semibold mb-1">{label}</label>
      <input
        type="date"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3 py-2 bg-white border border-navy/15 rounded-lg focus:border-gold focus:outline-none text-sm text-navy transition-colors"
      />
    </div>
  );
}

function LedgerRow({ t, symbol }) {
  const isCredit = t.type === 'credit';
  const isPending = t.status === 'pending';
  const Icon = isCredit ? ArrowDownLeft : ArrowUpRight;
  const time = new Date(t.createdAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="px-4 py-3.5 flex items-start gap-3">
      <div className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 ${isCredit ? 'bg-emerald-50' : 'bg-red-50'}`}>
        <Icon className={`w-4 h-4 ${isCredit ? 'text-emerald-700' : 'text-red-700'}`} strokeWidth={2} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <p className="text-navy font-semibold text-sm truncate">{t.merchant || 'Transaction'}</p>
          {isPending && (
            <span className="px-1.5 py-0.5 bg-gold/15 border border-gold/40 text-gold text-[9px] tracking-wider uppercase font-bold">
              Pending
            </span>
          )}
        </div>
        {t.note && t.note !== t.merchant && (
          <p className="text-navy/60 text-[11px] font-light truncate mt-0.5">{t.note}</p>
        )}
        <p className="text-navy/40 text-[10px] mt-1 tracking-wider capitalize">{t.category} · {time}</p>
      </div>
      <p className={`font-bold text-sm tabular-nums whitespace-nowrap ${isCredit ? 'text-emerald-700' : 'text-red-700'}`}>
        {isCredit ? '+' : '-'}{symbol}{Number(t.amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}
      </p>
    </div>
  );
}

/* ═════════════ PDF PREVIEW MODAL ═════════════ */
function PDFPreviewModal({ url, filename, onClose, onDownload }) {
  const isMobile = typeof navigator !== "undefined" && /Android|iPhone|iPad/i.test(navigator.userAgent);
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-navy/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.25, ease: [0.25, 0.1, 0.25, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="bg-cream w-full max-w-4xl h-[90vh] flex flex-col rounded-md overflow-hidden shadow-2xl"
      >
        <div className="flex items-center justify-between px-4 sm:px-6 py-3 bg-navy text-cream border-b border-cream/10 flex-shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <FileText className="w-4 h-4 text-gold flex-shrink-0" />
            <div className="min-w-0">
              <p className="text-cream text-xs sm:text-sm font-bold truncate">{filename}</p>
              <p className="text-cream/50 text-[9px] tracking-[0.2em] uppercase mt-0.5">PDF Preview</p>
            </div>
          </div>
          <button onClick={onClose} className="text-cream/60 hover:text-gold transition-colors p-1.5 -mr-1.5 flex-shrink-0">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 bg-navy/5 overflow-hidden">
          {isMobile ? (
            <div className="h-full flex flex-col items-center justify-center px-8 text-center gap-5">
              <div className="w-16 h-16 bg-gold/15 rounded-full flex items-center justify-center">
                <FileText className="w-7 h-7 text-gold" />
              </div>
              <div>
                <p className="text-navy font-bold text-base mb-2">PDF Ready</p>
                <p className="text-navy/60 text-sm font-light leading-relaxed max-w-xs">
                  Mobile browsers can't preview PDFs inline. Tap below to open in your PDF viewer.
                </p>
              </div>
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-3 bg-white border border-navy/30 rounded-md text-navy text-[11px] tracking-[0.2em] uppercase font-bold hover:border-gold hover:bg-gold/5 transition-all flex items-center gap-2"
              >
                <FileText className="w-3.5 h-3.5" /> Open Preview
              </a>
            </div>
          ) : (
            <iframe src={url} title="PDF Preview" className="w-full h-full border-0" />
          )}
        </div>

        <div className="flex items-center gap-3 px-4 sm:px-6 py-3.5 bg-white border-t border-navy/10 flex-shrink-0">
          <button onClick={onClose} className="flex-1 sm:flex-none px-5 py-2.5 bg-white border border-navy/20 rounded-md text-navy text-[11px] tracking-[0.2em] uppercase font-bold hover:border-navy hover:bg-navy/5 transition-all">
            Cancel
          </button>
          <button onClick={onDownload} className="flex-1 px-5 py-2.5 bg-gold rounded-md text-navy text-[11px] tracking-[0.2em] uppercase font-bold hover:bg-[#d4ae2f] shadow-lg shadow-gold/20 transition-all flex items-center justify-center gap-2">
            <Download className="w-3.5 h-3.5" /> Download PDF
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ═════════════ IMAGE PREVIEW MODAL ═════════════ */
function ImagePreviewModal({ dataUrl, filename, onClose, onDownload }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-navy/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.25, ease: [0.25, 0.1, 0.25, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="bg-cream w-full max-w-2xl h-[90vh] flex flex-col rounded-md overflow-hidden shadow-2xl"
      >
        {/* Top bar */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3 bg-navy text-cream border-b border-cream/10 flex-shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <ImageIcon className="w-4 h-4 text-gold flex-shrink-0" />
            <div className="min-w-0">
              <p className="text-cream text-xs sm:text-sm font-bold truncate">{filename}</p>
              <p className="text-cream/50 text-[9px] tracking-[0.2em] uppercase mt-0.5">Image Preview</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-cream/60 hover:text-gold transition-colors p-1.5 -mr-1.5 flex-shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Image */}
        <div className="flex-1 bg-navy/5 overflow-auto p-4 flex items-start justify-center">
          <img
            src={dataUrl}
            alt="Statement preview"
            className="max-w-full h-auto shadow-lg"
          />
        </div>

        {/* Bottom bar */}
        <div className="flex items-center gap-3 px-4 sm:px-6 py-3.5 bg-white border-t border-navy/10 flex-shrink-0">
          <button
            onClick={onClose}
            className="flex-1 sm:flex-none px-5 py-2.5 bg-white border border-navy/20 rounded-md text-navy text-[11px] tracking-[0.2em] uppercase font-bold hover:border-navy hover:bg-navy/5 transition-all"
          >
            Cancel
          </button>
          <button
            onClick={onDownload}
            className="flex-1 px-5 py-2.5 bg-gold rounded-md text-navy text-[11px] tracking-[0.2em] uppercase font-bold hover:bg-[#d4ae2f] shadow-lg shadow-gold/20 transition-all flex items-center justify-center gap-2"
          >
            <Download className="w-3.5 h-3.5" /> Save Image
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
