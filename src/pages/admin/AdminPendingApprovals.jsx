import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { UserCheck, UserX, Mail, MapPin, Phone, Calendar, ShieldCheck, Trash2, MailWarning } from "lucide-react";
import { admin } from "../../lib/api";

export default function AdminPendingApprovals() {
  const [users, setUsers] = useState([]);
  const [unverified, setUnverified] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [acting, setActing] = useState(null);
  const [confirmReject, setConfirmReject] = useState(null);
  const [rejectReason, setRejectReason] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [deleteEmailInput, setDeleteEmailInput] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      const res = await admin.pendingQueue();
      setUsers(res?.awaitingApproval || res?.users || []);
      setUnverified(res?.awaitingVerification || []);
    } catch (err) {
      setError(err?.message || "Failed to load pending users");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function handleApprove(userId) {
    setActing(userId);
    try {
      await admin.approveUser(userId);
      setUsers((prev) => prev.filter((u) => u.id !== userId));
    } catch (err) {
      alert(err?.message || "Failed to approve");
    } finally {
      setActing(null);
    }
  }

  async function handleReject() {
    if (!confirmReject) return;
    setActing(confirmReject.id);
    try {
      await admin.rejectUser(confirmReject.id, rejectReason || null);
      setUsers((prev) => prev.filter((u) => u.id !== confirmReject.id));
      setConfirmReject(null);
      setRejectReason("");
    } catch (err) {
      alert(err?.message || "Failed to reject");
    } finally {
      setActing(null);
    }
  }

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
          <h1 className="text-xl font-semibold text-white">Pending Approvals</h1>
          <p className="text-xs text-gray-400 mt-1">
            {unverified.length + users.length === 0
              ? 'All users are up to date.'
              : `${unverified.length + users.length} user${unverified.length + users.length === 1 ? '' : 's'} awaiting action.`}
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

      {!loading && users.length === 0 && unverified.length === 0 && !error && (
        <div className="bg-[#070d1c] border border-white/5 rounded-xl p-12 text-center">
          <ShieldCheck size={36} className="text-gray-600 mx-auto mb-3" />
          <p className="text-gray-400 text-sm">No pending users right now.</p>
          <p className="text-gray-600 text-xs mt-1">New signups will appear here.</p>
        </div>
      )}

      {/* ═══════════ AWAITING EMAIL VERIFICATION ═══════════ */}
      {!loading && unverified.length > 0 && (
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-3">
            <MailWarning size={14} className="text-amber-400" />
            <h2 className="text-xs font-semibold uppercase tracking-wider text-amber-400">
              Awaiting Email Verification
            </h2>
            <span className="text-[10px] text-gray-500">({unverified.length})</span>
          </div>
          <div className="space-y-3">
            {unverified.map((u) => (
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
        </div>
      )}

      {/* ═══════════ AWAITING ADMIN APPROVAL ═══════════ */}
      {!loading && users.length > 0 && (
        <div className="flex items-center gap-2 mb-3">
          <ShieldCheck size={14} className="text-green-400" />
          <h2 className="text-xs font-semibold uppercase tracking-wider text-green-400">
            Awaiting Admin Approval
          </h2>
          <span className="text-[10px] text-gray-500">({users.length})</span>
        </div>
      )}

      <div className="space-y-3">
        {users.map((u) => (
          <motion.div
            key={u.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="bg-[#070d1c] border border-white/5 rounded-xl p-5"
          >
            <div className="flex items-start justify-between gap-4 flex-col sm:flex-row">
              <div className="flex-1 min-w-0 w-full">
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                  <h3 className="text-white font-medium text-base truncate">{u.name || "—"}</h3>
                  <span className="text-[10px] text-green-400 bg-green-900/30 px-2 py-0.5 rounded uppercase tracking-wider">
                    Email Verified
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
                  onClick={() => handleApprove(u.id)}
                  disabled={acting === u.id}
                  className="flex-1 sm:flex-none px-4 py-2 bg-green-600 hover:bg-green-500 text-white text-xs font-medium rounded-md flex items-center justify-center gap-1.5 disabled:opacity-50 transition"
                >
                  <UserCheck size={13} />
                  {acting === u.id ? "…" : "Approve"}
                </button>
                <button
                  onClick={() => setConfirmReject(u)}
                  disabled={acting === u.id}
                  className="flex-1 sm:flex-none px-4 py-2 bg-white/5 hover:bg-amber-900/30 text-amber-400 hover:text-amber-300 text-xs font-medium rounded-md flex items-center justify-center gap-1.5 border border-white/10 disabled:opacity-50 transition"
                >
                  <UserX size={13} />
                  Reject
                </button>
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

      {/* Reject Modal */}
      {confirmReject && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center px-4 z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-[#0a1226] border border-white/10 rounded-xl p-6 max-w-md w-full"
          >
            <h3 className="text-white font-semibold text-base mb-2">
              Reject {confirmReject.name}?
            </h3>
            <p className="text-xs text-gray-400 mb-4">
              The account will be suspended. They will not be able to sign in.
            </p>
            <label className="text-[10px] uppercase tracking-wider text-gray-500 block mb-1">
              Reason (optional)
            </label>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Document quality, suspicious activity, etc."
              rows={3}
              className="w-full bg-[#070d1c] border border-white/10 text-white text-sm rounded-md px-3 py-2 mb-4 focus:outline-none focus:border-[#c9a227]"
            />
            <div className="flex gap-2 justify-end">
              <button
                onClick={() => { setConfirmReject(null); setRejectReason(""); }}
                className="px-4 py-2 text-xs text-gray-400 hover:text-white transition"
              >Cancel</button>
              <button
                onClick={handleReject}
                disabled={acting === confirmReject.id}
                className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white text-xs font-medium rounded-md disabled:opacity-50 transition"
              >
                {acting === confirmReject.id ? "Rejecting…" : "Confirm Reject"}
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Delete Modal — HARD DELETE with email confirmation */}
      {confirmDelete && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center px-4 z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-[#0a1226] border border-red-900/40 rounded-xl p-6 max-w-md w-full"
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-red-900/30 flex items-center justify-center">
                <Trash2 size={18} className="text-red-400" />
              </div>
              <div>
                <h3 className="text-white font-semibold text-base">Permanently delete user</h3>
                <p className="text-xs text-gray-400">This action cannot be undone.</p>
              </div>
            </div>

            <div className="bg-red-900/10 border border-red-900/30 text-red-300 text-xs rounded-md px-3 py-2.5 mb-4">
              All data for <span className="font-mono text-white">{confirmDelete.email}</span> will be permanently deleted: accounts, transactions, KYC, notifications, everything.
            </div>

            <label className="text-[10px] uppercase tracking-wider text-gray-500 block mb-1">
              Type the email to confirm
            </label>
            <input
              type="email"
              value={deleteEmailInput}
              onChange={(e) => setDeleteEmailInput(e.target.value)}
              placeholder={confirmDelete.email}
              className="w-full bg-[#070d1c] border border-white/10 text-white text-sm rounded-md px-3 py-2 mb-4 focus:outline-none focus:border-red-500 font-mono"
              autoComplete="off"
            />

            <div className="flex gap-2 justify-end">
              <button
                onClick={() => { setConfirmDelete(null); setDeleteEmailInput(""); }}
                className="px-4 py-2 text-xs text-gray-400 hover:text-white transition"
              >Cancel</button>
              <button
                onClick={handleDelete}
                disabled={
                  acting === confirmDelete.id ||
                  deleteEmailInput.toLowerCase().trim() !== confirmDelete.email.toLowerCase()
                }
                className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white text-xs font-medium rounded-md disabled:opacity-50 disabled:cursor-not-allowed transition"
              >
                {acting === confirmDelete.id ? "Deleting…" : "Permanently Delete"}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
