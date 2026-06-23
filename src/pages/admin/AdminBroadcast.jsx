import { useState, useEffect } from 'react';
import { Megaphone, Send, Loader2, CheckCircle2, Users as UsersIcon, User } from 'lucide-react';
import { admin } from '../../lib/api';

export default function AdminBroadcast() {
  const [users, setUsers] = useState([]);
  const [target, setTarget] = useState('all');
  const [targetUserId, setTargetUserId] = useState('');
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [link, setLink] = useState('');
  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    admin.users().then(({ users }) => setUsers(users || [])).catch(() => {});
  }, []);

  const handleSend = async () => {
    if (!title || !message) return alert('Title and message required');
    if (target === 'user' && !targetUserId) return alert('Pick a user');

    if (target === 'all' && !confirm(`Send this notification to ALL ${users.length} users?`)) return;

    setBusy(true);
    try {
      await admin.broadcast({
        title, message,
        targetUserId: target === 'user' ? targetUserId : null,
        link: link || null,
      });
      setSuccess(true);
      setTitle(''); setMessage(''); setLink(''); setTargetUserId('');
      setTimeout(() => setSuccess(false), 3000);
    } catch (e) {
      alert(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-cream text-2xl lg:text-3xl font-bold tracking-tight">Broadcast</h1>
        <p className="text-cream/50 text-sm mt-1">Send notifications to users</p>
      </div>

      {success && (
        <div className="bg-green-500/15 border border-green-500/30 text-green-400 rounded-lg p-4 flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5" />
          <p className="text-sm font-bold">Notification sent successfully</p>
        </div>
      )}

      <div className="bg-[#070d1c] border border-cream/10 rounded-xl p-6 space-y-5">
        {/* Target selector */}
        <div>
          <label className="text-cream/40 text-[10px] tracking-[0.2em] uppercase font-bold mb-3 block">Recipient</label>
          <div className="grid grid-cols-2 gap-2">
            <button onClick={() => setTarget('all')}
              className={`p-4 rounded-lg border transition-all flex items-center gap-3 ${
                target === 'all' ? 'bg-gold/15 border-gold/40 text-gold' : 'bg-cream/5 border-cream/10 text-cream/50 hover:text-cream'
              }`}>
              <UsersIcon className="w-4 h-4" />
              <div className="text-left">
                <p className="text-xs font-bold tracking-wider uppercase">All Users</p>
                <p className="text-[10px] opacity-70">{users.length} recipients</p>
              </div>
            </button>
            <button onClick={() => setTarget('user')}
              className={`p-4 rounded-lg border transition-all flex items-center gap-3 ${
                target === 'user' ? 'bg-gold/15 border-gold/40 text-gold' : 'bg-cream/5 border-cream/10 text-cream/50 hover:text-cream'
              }`}>
              <User className="w-4 h-4" />
              <div className="text-left">
                <p className="text-xs font-bold tracking-wider uppercase">Specific User</p>
                <p className="text-[10px] opacity-70">Pick one</p>
              </div>
            </button>
          </div>
        </div>

        {target === 'user' && (
          <div>
            <label className="text-cream/40 text-[10px] tracking-[0.2em] uppercase font-bold mb-2 block">Select User</label>
            <select value={targetUserId} onChange={(e) => setTargetUserId(e.target.value)}
              className="w-full bg-cream/5 border border-cream/10 focus:border-gold/40 rounded p-3 text-cream text-sm focus:outline-none">
              <option value="" className="bg-[#0a1226]">— Choose user —</option>
              {users.map(u => (
                <option key={u.id} value={u.id} className="bg-[#0a1226]">{u.firstName} {u.lastName} · {u.email}</option>
              ))}
            </select>
          </div>
        )}

        <div>
          <label className="text-cream/40 text-[10px] tracking-[0.2em] uppercase font-bold mb-2 block">Title</label>
          <input type="text" value={title} onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Scheduled Maintenance"
            className="w-full bg-cream/5 border border-cream/10 focus:border-gold/40 rounded p-3 text-cream text-sm focus:outline-none"
          />
        </div>

        <div>
          <label className="text-cream/40 text-[10px] tracking-[0.2em] uppercase font-bold mb-2 block">Message</label>
          <textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={5}
            placeholder="Full message body shown to the user..."
            className="w-full bg-cream/5 border border-cream/10 focus:border-gold/40 rounded p-3 text-cream text-sm focus:outline-none resize-none"
          />
        </div>

        <div>
          <label className="text-cream/40 text-[10px] tracking-[0.2em] uppercase font-bold mb-2 block">Link (optional)</label>
          <input type="text" value={link} onChange={(e) => setLink(e.target.value)}
            placeholder="e.g. /dashboard/profile"
            className="w-full bg-cream/5 border border-cream/10 focus:border-gold/40 rounded p-3 text-cream text-sm focus:outline-none"
          />
        </div>

        <button onClick={handleSend} disabled={busy || !title || !message}
          className="w-full py-4 bg-gold hover:bg-gold/90 disabled:opacity-50 text-navy text-xs font-bold tracking-[0.2em] uppercase rounded flex items-center justify-center gap-2 transition-colors">
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          {busy ? 'Sending...' : target === 'all' ? `Send to ${users.length} Users` : 'Send Notification'}
        </button>
      </div>
    </div>
  );
}
