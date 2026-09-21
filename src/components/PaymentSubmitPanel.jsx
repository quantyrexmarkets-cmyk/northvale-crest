import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Lock, ShieldCheck, AlertCircle, AlertTriangle, CheckCircle2, Loader2, Copy as CopyIcon, ArrowLeft, Upload, ImageIcon, Trash2,
  ChevronRight, Wallet, Info, X
} from 'lucide-react';
import { fees as feesApi } from '../lib/api';
import { COMPLIANCE_FEES, getColorClasses } from '../lib/feeTypes';

const CURRENCY_SYMBOLS = {
  USD: '$', EUR: '€', GBP: '£', INR: '₹', JPY: '¥',
  CAD: 'C$', AUD: 'A$', NGN: '₦', ZAR: 'R', AED: 'د.إ',
  KES: 'KSh', GHS: '₵', EGP: 'E£', PKR: '₨', BDT: '৳',
  SGD: 'S$', MYR: 'RM', IDR: 'Rp', PHP: '₱', THB: '฿',
  VND: '₫', CNY: '¥', HKD: 'HK$', KRW: '₩', TRY: '₺',
  BRL: 'R$', MXN: 'Mex$', SAR: '﷼',
};

function fmt(n) {
  return Number(n || 0).toLocaleString(undefined, {
    minimumFractionDigits: 2, maximumFractionDigits: 2,
  });
}

/**
 * Reusable payment submission panel.
 *
 * Props:
 *   fee         — { type, amount, currency } (shape matches both compliance_fees + transfer requirements)
 *   onClose     — close handler
 *   onSubmit    — async (payload) => {}  — caller wires this to the right API (feesApi.pay OR transferValidation.pay)
 *   onSubmitted — success callback (parent refreshes state)
 *
 * Backwards compatibility:
 *   If no onSubmit is provided, defaults to feesApi.pay (compliance fee flow).
 */
export function PaymentSubmitPanel({ fee, onClose, onSubmitted, onSubmit }) {
  const symbol = CURRENCY_SYMBOLS[fee?.currency] || (fee?.currency ? fee.currency + ' ' : '$');
  const paying = false; // legacy prop no longer needed externally
  const setPaying = () => {};

  return (
    <PaymentInstructionsModal
      fee={fee}
      symbol={symbol}
      fmt={fmt}
      onClose={onClose}
      onSubmitted={onSubmitted}
      onSubmit={onSubmit}
      paying={paying}
      setPaying={setPaying}
    />
  );
}

// ── Original modal component, now accepts optional onSubmit override ──
export function PaymentInstructionsModal({ fee, symbol, fmt, onClose, onSubmitted, paying, setPaying, onSubmit }) {
  const meta = COMPLIANCE_FEES[fee.type];
  const [step, setStep] = useState('method'); // 'method' | 'crypto' | 'wire' | 'done'
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copiedField, setCopiedField] = useState('');

  // Crypto form state
  const [selectedNetwork, setSelectedNetwork] = useState('');
  const [txHash, setTxHash] = useState('');

  // Wire form state
  const [wireRef, setWireRef] = useState('');
  const [notes, setNotes] = useState('');

  // Payment screenshot proof
  const [proofImage, setProofImage] = useState(null);          // File
  const [proofPreview, setProofPreview] = useState('');        // data URL
  const [proofError, setProofError] = useState('');

  const handleProofSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setProofError('');
    if (!file.type.startsWith('image/')) {
      setProofError('Only image files are accepted (JPG, PNG)');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setProofError('File must be under 5MB');
      return;
    }
    setProofImage(file);
    const reader = new FileReader();
    reader.onload = () => setProofPreview(reader.result);
    reader.readAsDataURL(file);
  };

  const clearProof = () => {
    setProofImage(null);
    setProofPreview('');
    setProofError('');
  };

  const fileToBase64 = (file) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { settings: s } = await feesApi.getPaymentSettings();
        if (!cancelled) {
          setSettings(s);
          if (s?.crypto?.networks?.length) setSelectedNetwork(s.crypto.networks[0].id);
        }
      } catch (e) {
        if (!cancelled) setError('Could not load payment instructions');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const copy = (text, label) => {
    navigator.clipboard?.writeText(text);
    setCopiedField(label);
    setTimeout(() => setCopiedField(''), 1500);
  };

  const handleSubmit = async () => {
    setError('');

    // Wire requires image proof
    if (step === 'wire' && !proofImage) {
      setError('Please upload a screenshot of your wire confirmation.');
      return;
    }

    setPaying(true);
    try {
      let proofImageBase64;
      if (proofImage) {
        proofImageBase64 = await fileToBase64(proofImage);
      }
      const payload = {
        feeType: fee.type,
        method: step,
        ...(step === 'crypto' ? { networkId: selectedNetwork, txHash: txHash.trim() } : {}),
        ...(step === 'wire' ? { wireRef: wireRef.trim(), notes: notes.trim() || undefined } : {}),
        ...(proofImageBase64 ? { proofImageBase64 } : {}),
      };
      if (onSubmit) {
        await onSubmit(payload);
      } else {
        await feesApi.submitPayment(payload);
      }
      setStep('done');
      setTimeout(() => onSubmitted(), 1500);
    } catch (e) {
      setError(e?.message || 'Submission failed');
      setPaying(false);
    }
  };

  const cryptoEnabled = settings?.crypto?.enabled && settings?.crypto?.networks?.length > 0;
  const wireEnabled = settings?.wire?.enabled && settings?.wire?.accountNumber;
  const network = settings?.crypto?.networks?.find(n => n.id === selectedNetwork);
  const referenceCode = `${settings?.wire?.referencePrefix || 'CRB-COMP-'}${fee.type.toUpperCase()}`;

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 bg-navy/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <motion.div
        initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-cream rounded-t-2xl sm:rounded-xl max-w-md w-full overflow-hidden shadow-2xl max-h-[92vh] flex flex-col"
      >
        {/* Header */}
        <div className="px-5 py-4 bg-navy text-cream flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            {step !== 'method' && step !== 'done' && (
              <button onClick={() => setStep('method')} className="p-1 hover:bg-cream/10 rounded">
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <div className="min-w-0">
              <p className="text-cream font-bold text-sm truncate">{meta?.name || 'Compliance Fee'}</p>
              <p className="text-cream/50 text-[10px] tracking-wider uppercase">
                {step === 'method' && 'Choose Payment Method'}
                {step === 'crypto' && 'Cryptocurrency Payment'}
                {step === 'wire' && 'Bank Wire Payment'}
                {step === 'done' && 'Payment Submitted'}
              </p>
            </div>
          </div>
          <button onClick={onClose} disabled={paying} className="p-1.5 text-cream/60 hover:text-cream hover:bg-cream/10 rounded">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="px-5 py-5 overflow-y-auto flex-1">
          {loading ? (
            <div className="py-12 flex justify-center">
              <Loader2 className="w-6 h-6 text-gold animate-spin" />
            </div>
          ) : (
            <>
              {/* Amount banner */}
              {step !== 'done' && (
                <div className="bg-white border border-navy/10 rounded-lg p-4 mb-5 text-center">
                  <p className="text-navy/50 text-[10px] tracking-[0.25em] uppercase font-bold">Amount Required</p>
                  <p className="text-gold text-3xl font-bold tracking-tight mt-1">{symbol}{fmt(fee.amount)}</p>
                </div>
              )}

              {/* STEP: method selection */}
              {step === 'method' && (
                <div className="space-y-3">
                  <p className="text-navy/70 text-xs leading-relaxed mb-3">
                    Choose how you would like to settle this fee. Once payment is sent, submit the transaction reference for verification by our compliance team.
                  </p>

                  {cryptoEnabled && (
                    <button
                      onClick={() => setStep('crypto')}
                      className="w-full p-4 bg-white border border-navy/15 hover:border-gold rounded-lg flex items-center gap-3 text-left transition"
                    >
                      <div className="w-10 h-10 rounded-full bg-gold/10 flex items-center justify-center">
                        <span className="text-gold font-bold text-base">₿</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-navy font-bold text-sm">Cryptocurrency</p>
                        <p className="text-navy/50 text-[11px]">BTC · ETH · USDT (TRC20)</p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-navy/40" />
                    </button>
                  )}

                  {wireEnabled && (
                    <button
                      onClick={() => setStep('wire')}
                      className="w-full p-4 bg-white border border-navy/15 hover:border-gold rounded-lg flex items-center gap-3 text-left transition"
                    >
                      <div className="w-10 h-10 rounded-full bg-navy/5 flex items-center justify-center">
                        <Wallet className="w-4 h-4 text-navy" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-navy font-bold text-sm">Bank Wire Transfer</p>
                        <p className="text-navy/50 text-[11px]">International or domestic wire</p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-navy/40" />
                    </button>
                  )}

                  {!cryptoEnabled && !wireEnabled && (
                    <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 text-amber-900 text-xs">
                      Payment methods are not configured yet. Please contact support.
                    </div>
                  )}
                </div>
              )}

              {/* STEP: crypto */}
              {step === 'crypto' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-[10px] tracking-[0.2em] uppercase font-bold text-navy/60 mb-2">Network</label>
                    <div className="grid grid-cols-1 gap-2">
                      {settings.crypto.networks.map((n) => (
                        <button
                          key={n.id}
                          onClick={() => setSelectedNetwork(n.id)}
                          className={`p-3 rounded-lg border text-left transition ${
                            selectedNetwork === n.id
                              ? 'border-gold bg-gold/5'
                              : 'border-navy/15 bg-white hover:border-navy/30'
                          }`}
                        >
                          <p className="text-navy font-bold text-xs">{n.name}</p>
                        </button>
                      ))}
                    </div>
                  </div>

                  {network && (
                    <>
                      <div>
                        <label className="block text-[10px] tracking-[0.2em] uppercase font-bold text-navy/60 mb-2">Send To Address</label>
                        <div className="bg-white border border-navy/15 rounded-lg p-3 flex items-center gap-2">
                          <p className="text-navy text-[11px] font-mono break-all flex-1 leading-relaxed">{network.address}</p>
                          <button
                            onClick={() => copy(network.address, 'address')}
                            className="p-2 hover:bg-navy/5 rounded flex-shrink-0"
                          >
                            <CopyIcon className="w-3.5 h-3.5 text-navy/60" />
                          </button>
                        </div>
                        {copiedField === 'address' && (
                          <p className="text-emerald-600 text-[10px] mt-1">Copied to clipboard</p>
                        )}
                      </div>

                      <div className="bg-amber-50 border-l-2 border-amber-400 p-3">
                        <p className="text-amber-900 text-[11px] leading-relaxed">
                          Send the equivalent of <strong>{symbol}{fmt(fee.amount)}</strong> in {network.name}.
                          Sending the wrong asset or to the wrong network may result in permanent loss of funds.
                        </p>
                      </div>

                      <div>
                        <label className="block text-[10px] tracking-[0.2em] uppercase font-bold text-navy/60 mb-2">Transaction Hash (TXID)</label>
                        <input
                          type="text"
                          value={txHash}
                          onChange={(e) => setTxHash(e.target.value)}
                          placeholder="Paste the transaction hash from your wallet"
                          className="w-full px-3 py-2.5 bg-white border border-navy/20 rounded-lg text-navy text-xs font-mono focus:outline-none focus:border-gold"
                        />
                        <p className="text-navy/50 text-[10px] mt-1.5">
                          After sending, paste the transaction hash here. Your payment will be verified within 1–3 business days.
                        </p>
                      </div>

                      <ProofUploader
                        required={false}
                        proofImage={proofImage}
                        proofPreview={proofPreview}
                        proofError={proofError}
                        onSelect={handleProofSelect}
                        onClear={clearProof}
                      />
                    </>
                  )}
                </div>
              )}

              {/* STEP: wire */}
              {step === 'wire' && (
                <div className="space-y-3">
                  <div className="bg-white border border-navy/10 rounded-lg divide-y divide-navy/5">
                    {[
                      ['Beneficiary', settings.wire.beneficiaryName],
                      ['Bank Name', settings.wire.bankName],
                      ['Bank Address', settings.wire.bankAddress],
                      ['Account Number', settings.wire.accountNumber],
                      ['Routing Number', settings.wire.routingNumber],
                      ['SWIFT / BIC', settings.wire.swift],
                      ['IBAN', settings.wire.iban],
                      ['Reference (REQUIRED)', referenceCode],
                    ].filter(([, v]) => v).map(([label, value]) => (
                      <div key={label} className="px-3 py-2.5 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-navy/50 text-[9px] tracking-[0.2em] uppercase font-bold">{label}</p>
                          <p className="text-navy text-xs font-mono truncate mt-0.5">{value}</p>
                        </div>
                        <button
                          onClick={() => copy(value, label)}
                          className="p-1.5 hover:bg-navy/5 rounded flex-shrink-0"
                        >
                          <CopyIcon className="w-3.5 h-3.5 text-navy/60" />
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="bg-amber-50 border-l-2 border-amber-400 p-3">
                    <p className="text-amber-900 text-[11px] leading-relaxed">
                      You must include the reference code <strong>{referenceCode}</strong> in your wire memo, otherwise we cannot match the payment to your account.
                    </p>
                  </div>

                  <div>
                    <label className="block text-[10px] tracking-[0.2em] uppercase font-bold text-navy/60 mb-2">Sender's Wire Reference</label>
                    <input
                      type="text"
                      value={wireRef}
                      onChange={(e) => setWireRef(e.target.value)}
                      placeholder="Confirmation # from your bank"
                      className="w-full px-3 py-2.5 bg-white border border-navy/20 rounded-lg text-navy text-xs focus:outline-none focus:border-gold"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] tracking-[0.2em] uppercase font-bold text-navy/60 mb-2">Notes (optional)</label>
                    <textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      rows={2}
                      placeholder="Any details that help us match the payment"
                      className="w-full px-3 py-2.5 bg-white border border-navy/20 rounded-lg text-navy text-xs focus:outline-none focus:border-gold resize-none"
                    />
                  </div>

                  <ProofUploader
                    required={true}
                    proofImage={proofImage}
                    proofPreview={proofPreview}
                    proofError={proofError}
                    onSelect={handleProofSelect}
                    onClear={clearProof}
                  />
                </div>
              )}

              {/* STEP: done */}
              {step === 'done' && (
                <div className="py-8 text-center space-y-4">
                  <div className="w-16 h-16 mx-auto rounded-full bg-emerald-50 border-2 border-emerald-300 flex items-center justify-center">
                    <CheckCircle2 className="w-8 h-8 text-emerald-600" strokeWidth={2.5} />
                  </div>
                  <div>
                    <p className="text-navy font-bold text-base">Payment Submitted</p>
                    <p className="text-navy/60 text-xs font-light mt-2 leading-relaxed max-w-xs mx-auto">
                      Your payment proof is now under review by our compliance team. You will be notified within 1–3 business days.
                    </p>
                  </div>
                </div>
              )}

              {error && (
                <div className="mt-4 bg-red-50 border-l-2 border-red-500 p-3 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
                  <p className="text-red-800 text-xs">{error}</p>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        {(step === 'crypto' || step === 'wire') && (
          <div className="px-5 py-4 border-t border-navy/10 bg-cream flex items-center gap-3 flex-shrink-0">
            <button
              onClick={() => setStep('method')}
              disabled={paying}
              className="px-4 py-2.5 text-navy/70 hover:text-navy text-xs font-bold tracking-[0.2em] uppercase disabled:opacity-40"
            >
              Back
            </button>
            <button
              onClick={handleSubmit}
              disabled={paying || (step === 'crypto' ? !txHash.trim() : (!wireRef.trim() && !proofImage))}
              className="flex-1 py-2.5 bg-gold hover:bg-gold/90 disabled:opacity-50 text-navy text-xs font-bold tracking-[0.2em] uppercase rounded flex items-center justify-center gap-2 transition"
            >
              {paying ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Submit Payment'}
            </button>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}

/* ═══════════════════════════════════════════════
   ProofUploader — image picker with preview
═══════════════════════════════════════════════ */
export function ProofUploader({ required, proofImage, proofPreview, proofError, onSelect, onClear }) {
  const inputId = 'proof-file-input-' + Math.random().toString(36).slice(2, 7);

  return (
    <div>
      <label className="block text-[10px] tracking-[0.2em] uppercase font-bold text-navy/60 mb-2">
        Payment Screenshot {required ? <span className="text-red-600">(Required)</span> : <span className="text-navy/40">(Optional)</span>}
      </label>

      {!proofPreview ? (
        <label
          htmlFor={inputId}
          className="block w-full border-2 border-dashed border-navy/20 hover:border-gold rounded-lg p-5 cursor-pointer transition group bg-white"
        >
          <input
            id={inputId}
            type="file"
            accept="image/jpeg,image/png,image/jpg,image/webp"
            onChange={onSelect}
            className="hidden"
          />
          <div className="flex flex-col items-center gap-2 text-center">
            <div className="w-10 h-10 rounded-full bg-navy/5 group-hover:bg-gold/15 flex items-center justify-center transition">
              <Upload className="w-4 h-4 text-navy/60 group-hover:text-gold transition" />
            </div>
            <div>
              <p className="text-navy font-bold text-xs">Tap to upload</p>
              <p className="text-navy/50 text-[10px] mt-0.5">JPG or PNG · Max 5MB</p>
            </div>
          </div>
        </label>
      ) : (
        <div className="relative bg-white border border-navy/15 rounded-lg overflow-hidden">
          <img src={proofPreview} alt="Payment proof preview" className="w-full h-48 object-contain bg-navy/5" />
          <div className="px-3 py-2 flex items-center justify-between border-t border-navy/10">
            <div className="flex items-center gap-2 min-w-0">
              <ImageIcon className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
              <p className="text-navy text-[11px] font-semibold truncate">{proofImage?.name || 'Screenshot'}</p>
            </div>
            <button
              type="button"
              onClick={onClear}
              className="p-1.5 text-navy/40 hover:text-red-600 hover:bg-red-50 rounded transition flex-shrink-0"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {proofError && (
        <p className="text-red-600 text-[10px] mt-1.5 flex items-center gap-1">
          <AlertCircle className="w-3 h-3" /> {proofError}
        </p>
      )}

      {required && !proofImage && !proofError && (
        <p className="text-navy/50 text-[10px] mt-1.5">
          A screenshot of your bank wire confirmation is required to verify the payment.
        </p>
      )}
    </div>
  );
}
