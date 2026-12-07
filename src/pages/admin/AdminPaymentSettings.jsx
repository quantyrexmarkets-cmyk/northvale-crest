import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Wallet, Settings, Save, Plus, Trash2, Loader2,
  AlertCircle, CheckCircle2, Building2, Bitcoin, ChevronRight
} from 'lucide-react';
import { admin } from '../../lib/api';

const DEFAULT_NETWORKS = [
  { id: 'btc', name: 'Bitcoin (BTC)', address: '', enabled: true },
  { id: 'eth', name: 'Ethereum (ETH)', address: '', enabled: true },
  { id: 'usdt_trc20', name: 'USDT (TRC20)', address: '', enabled: true },
];

export default function AdminPaymentSettings() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [crypto, setCrypto] = useState({ enabled: true, networks: DEFAULT_NETWORKS });
  const [wire, setWire] = useState({
    enabled: false,
    beneficiaryName: '',
    bankName: '',
    bankAddress: '',
    accountNumber: '',
    routingNumber: '',
    swift: '',
    iban: '',
    referencePrefix: 'NC-FEE-',
  });

  useEffect(() => { load(); }, []);

  const load = async () => {
    setLoading(true);
    try {
      const { settings } = await admin.getPaymentSettings();
      if (settings?.crypto) {
        setCrypto({
          enabled: settings.crypto.enabled !== false,
          networks: settings.crypto.networks?.length ? settings.crypto.networks : DEFAULT_NETWORKS,
        });
      }
      if (settings?.wire) {
        setWire({ ...wire, ...settings.wire });
      }
    } catch (e) {
      setError(e?.message || 'Could not load settings');
    } finally {
      setLoading(false);
    }
  };

  const updateNetwork = (id, field, value) => {
    setCrypto({
      ...crypto,
      networks: crypto.networks.map(n => n.id === id ? { ...n, [field]: value } : n),
    });
  };

  const addNetwork = () => {
    const id = prompt('Network ID (e.g. usdc_polygon)');
    if (!id) return;
    const name = prompt('Display name (e.g. USDC (Polygon))');
    if (!name) return;
    setCrypto({
      ...crypto,
      networks: [...crypto.networks, { id, name, address: '', enabled: true }],
    });
  };

  const removeNetwork = (id) => {
    if (!confirm('Remove this network?')) return;
    setCrypto({
      ...crypto,
      networks: crypto.networks.filter(n => n.id !== id),
    });
  };

  const handleSave = async () => {
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      await admin.savePaymentSettings({ crypto, wire });
      setSuccess('Payment settings saved successfully');
      setTimeout(() => setSuccess(''), 3000);
    } catch (e) {
      setError(e?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="w-6 h-6 text-gold animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-cream text-xl font-bold tracking-tight">Payment Settings</h1>
          <p className="text-cream/50 text-xs mt-1">Configure crypto wallets and wire transfer details for compliance fees</p>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="px-5 py-2.5 bg-gold hover:bg-gold/90 disabled:opacity-50 text-navy text-xs font-bold tracking-[0.2em] uppercase rounded flex items-center gap-2"
        >
          {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
          Save Changes
        </button>
      </div>

      {success && (
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
          className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 px-4 py-2.5 rounded text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> {success}
        </motion.div>
      )}

      {error && (
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
          className="bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-2.5 rounded text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4" /> {error}
        </motion.div>
      )}

      {/* ── CRYPTO SECTION ── */}
      <div className="bg-[#070d1c] border border-cream/10 rounded-lg overflow-hidden">
        <div className="px-5 py-4 border-b border-cream/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-gold/15 flex items-center justify-center">
              <Bitcoin className="w-4 h-4 text-gold" />
            </div>
            <div>
              <p className="text-cream font-bold text-sm">Cryptocurrency</p>
              <p className="text-cream/40 text-[10px]">Wallet addresses for fee payments</p>
            </div>
          </div>
          <Toggle checked={crypto.enabled} onChange={(v) => setCrypto({ ...crypto, enabled: v })} />
        </div>

        <div className="p-5 space-y-3">
          {crypto.networks.map((n) => (
            <div key={n.id} className="bg-navy border border-cream/10 rounded-lg p-4 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <p className="text-cream font-bold text-xs">{n.name}</p>
                  <p className="text-cream/40 text-[10px] mt-0.5">ID: {n.id}</p>
                </div>
                <Toggle checked={n.enabled} onChange={(v) => updateNetwork(n.id, 'enabled', v)} small />
                <button
                  onClick={() => removeNetwork(n.id)}
                  className="p-2 text-cream/40 hover:text-red-400 hover:bg-red-500/10 rounded transition"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <input
                type="text"
                value={n.address}
                onChange={(e) => updateNetwork(n.id, 'address', e.target.value)}
                placeholder="Wallet address"
                className="w-full px-3 py-2 bg-[#040814] border border-cream/15 rounded text-cream text-xs font-mono focus:outline-none focus:border-gold/50"
              />
            </div>
          ))}

          <button
            onClick={addNetwork}
            className="w-full py-3 border-2 border-dashed border-cream/15 hover:border-gold/50 text-cream/60 hover:text-gold text-xs font-bold tracking-wider uppercase rounded flex items-center justify-center gap-2 transition"
          >
            <Plus className="w-4 h-4" /> Add Network
          </button>
        </div>
      </div>

      {/* ── WIRE SECTION ── */}
      <div className="bg-[#070d1c] border border-cream/10 rounded-lg overflow-hidden">
        <div className="px-5 py-4 border-b border-cream/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-gold/15 flex items-center justify-center">
              <Building2 className="w-4 h-4 text-gold" />
            </div>
            <div>
              <p className="text-cream font-bold text-sm">Bank Wire Transfer</p>
              <p className="text-cream/40 text-[10px]">Beneficiary and routing details</p>
            </div>
          </div>
          <Toggle checked={wire.enabled} onChange={(v) => setWire({ ...wire, enabled: v })} />
        </div>

        <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <WireField label="Beneficiary Name" value={wire.beneficiaryName} onChange={(v) => setWire({ ...wire, beneficiaryName: v })} />
          <WireField label="Bank Name" value={wire.bankName} onChange={(v) => setWire({ ...wire, bankName: v })} />
          <WireField label="Bank Address" value={wire.bankAddress} onChange={(v) => setWire({ ...wire, bankAddress: v })} full />
          <WireField label="Account Number" value={wire.accountNumber} onChange={(v) => setWire({ ...wire, accountNumber: v })} mono />
          <WireField label="Routing Number" value={wire.routingNumber} onChange={(v) => setWire({ ...wire, routingNumber: v })} mono />
          <WireField label="SWIFT / BIC" value={wire.swift} onChange={(v) => setWire({ ...wire, swift: v })} mono />
          <WireField label="IBAN" value={wire.iban} onChange={(v) => setWire({ ...wire, iban: v })} mono />
          <WireField label="Reference Prefix" value={wire.referencePrefix} onChange={(v) => setWire({ ...wire, referencePrefix: v })} mono />
        </div>
      </div>

      <div className="flex justify-end">
        <button
          onClick={handleSave}
          disabled={saving}
          className="px-5 py-2.5 bg-gold hover:bg-gold/90 disabled:opacity-50 text-navy text-xs font-bold tracking-[0.2em] uppercase rounded flex items-center gap-2"
        >
          {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
          Save Changes
        </button>
      </div>
    </div>
  );
}

function Toggle({ checked, onChange, small }) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className={`relative inline-flex ${small ? 'h-5 w-9' : 'h-6 w-11'} flex-shrink-0 items-center rounded-full transition-colors ${
        checked ? 'bg-gold' : 'bg-cream/15'
      }`}
    >
      <span className={`inline-block ${small ? 'h-4 w-4' : 'h-5 w-5'} transform rounded-full bg-white shadow transition-transform ${
        checked ? (small ? 'translate-x-4' : 'translate-x-5') : 'translate-x-0.5'
      }`} />
    </button>
  );
}

function WireField({ label, value, onChange, full, mono }) {
  return (
    <div className={full ? 'sm:col-span-2' : ''}>
      <label className="block text-[10px] tracking-[0.2em] uppercase font-bold text-cream/50 mb-1.5">{label}</label>
      <input
        type="text"
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full px-3 py-2 bg-[#040814] border border-cream/15 rounded text-cream text-xs focus:outline-none focus:border-gold/50 ${mono ? 'font-mono' : ''}`}
      />
    </div>
  );
}
