import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Mail, MapPin, Phone, Calendar, MailWarning, Trash2, Send } from "lucide-react";
import { admin } from "../../lib/api";

export default function AdminUnverifiedUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [acting, setActing] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [deleteEmailInput, setDeleteEmailInput] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      const res = await admin.pendingQueue();
      setUsers(res?.awaitingVerification || []);
    } catch (err) {
      setError(err?.message || "Failed to load unverified users");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function handleDelete() {
    if (!confirmDelete) return;
    if (deleteEmailInput.toLowerCase().trim() !== confirmDelete.email.toLowerCase()) {
      alert("Email does not match");
      return;
    }
    setActing(confirmDelete.id);
    try {
      await admin.deleteUser(confirmDelete.id, deleteEmailInput.toLowerCase().trim());
      setUsers((prev) => prev.filter((u) => u.id !== confirmDelete.id));
      setConfirmDelete(null);
      setDeleteEmailInput("");
    } catch (err) {
      alert(err?.message || "Failed to delete");
    } finally {
      setActing(null);
    }
  }

  return (
    <div className="px-4 py-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold text-white">Unverified Users</h1>
          <p className="text-xs text-gray-400 mt-1">
            Users who signed up but haven't verified their email yet. No admin action needed — they must verify themselves.
          </p>
        </div>
        <button onClick={load} className="text-xs text-[#c9a227] hover:text-[#e0b830] transition">
          Refresh
        </button>
      </div>

      {loading && <div className="text-center py-12 text-gray-400 text-sm">Loading…</div>}

      {error && (
        <div className="bg-red-900/20 border border-red-800 text-red-300 text-sm px-4 py-3 rounded-md mb-4">
          {error}
        </div>
      )}

      {!loading && users.length === 0 && !error && (
        <div className="bg-[#070d1c] border border-white/5 rounded-xl p-12 text-center">
          <MailWarning size={36} className="text-gray-600 mx-auto mb-3" />
          <p className="text-gray-400 text-sm">No unverified users right now.</p>
          <p className="text-gray-600 text-xs mt-1">Users who haven't verified their email will appear here.</p>
        </div>
      )}

      <div className="space-y-3">
        {users.map((u) => (
          <motion.div
            key={u.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="bg-[#070d1c] border border-amber-900/30 rounded-xl p-5"
          >
            <div className="flex items-start justify-between gap-4 flex-col sm:flex-row">
              <div className="flex-1 min-w-0 w-full">
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                  <h3 className="text-white font-medium text-base truncate">{u.name || "—"}</h3>
                  <span className="text-[10px] text-amber-400 bg-amber-900/30 px-2 py-0.5 rounded uppercase tracking-wider">
                    Email Not Verified
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 text-xs text-gray-400">
                  <div className="flex items-center gap-2 truncate">
                    <Mail size={12} className="text-gray-600 shrink-0" />
                    <span className="truncate">{u.email}</span>
                  </div>
                  {u.phone && (
                    <div className="flex items-center gap-2">
                      <Phone size={12} className="text-gray-600 shrink-0" />
                      <span>{u.phone}</span>
                    </div>
                  )}
                  {u.country && (
                    <div className="flex items-center gap-2">
                      <MapPin size={12} className="text-gray-600 shrink-0" />
                      <span>{u.country}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <Calendar size={12} className="text-gray-600 shrink-0" />
                    <span>
                      Signed up {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "—"}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex flex-row sm:flex-col gap-2 shrink-0 w-full sm:w-auto">
                <button
                  onClick={() => setConfirmDelete(u)}
                  disabled={acting === u.id}
                  className="flex-1 sm:flex-none px-4 py-2 bg-red-900/30 hover:bg-red-900/50 text-red-400 hover:text-red-300 text-xs font-medium rounded-md flex items-center justify-center gap-1.5 border border-red-900/40 disabled:opacity-50 transition"
                >
                  <Trash2 size={13} />
                  Delete
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Delete confirmation modal */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4" onClick={() => setConfirmDelete(null)}>
          <div className="bg-[#070d1c] border border-red-900/40 rounded-xl p-6 max-w-md w-full" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-white font-semibold text-lg mb-2">Delete Unverified User</h3>
            <p className="text-gray-400 text-sm mb-4">
              This will permanently delete <span className="text-white font-mono">{confirmDelete.email}</span>. Type the email to confirm.
            </p>
            <input
              type="text"
              value={deleteEmailInput}
              onChange={(e) => setDeleteEmailInput(e.target.value)}
              placeholder={confirmDelete.email}
              className="w-full bg-white/5 border border-white/10 rounded px-3 py-2 text-white text-sm mb-4"
            />
            <div className="flex gap-2">
              <button
                onClick={() => { setConfirmDelete(null); setDeleteEmailInput(""); }}
                className="flex-1 py-2 text-gray-400 hover:text-white text-xs font-medium tracking-wider uppercase"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={acting === confirmDelete.id || deleteEmailInput.toLowerCase().trim() !== confirmDelete.email.toLowerCase()}
                className="flex-1 py-2 bg-red-600 hover:bg-red-500 disabled:opacity-40 text-white text-xs font-medium tracking-wider uppercase rounded"
              >
                {acting === confirmDelete.id ? "Deleting…" : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
