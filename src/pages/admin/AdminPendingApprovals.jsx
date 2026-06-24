import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { UserCheck, UserX, Mail, MapPin, Phone, Calendar, ShieldCheck } from "lucide-react";
import { admin } from "../../lib/api";

export default function AdminPendingApprovals() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [acting, setActing] = useState(null); // userId currently being approved/rejected
  const [confirmReject, setConfirmReject] = useState(null);
  const [rejectReason, setRejectReason] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      const res = await admin.pendingQueue();
      setUsers(res?.users || []);
    } catch (err) {
      setError(err?.message || "Failed to load pending users");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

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

  return (
    <div className="px-4 py-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold text-white">Pending Approvals</h1>
          <p className="text-xs text-gray-400 mt-1">
            Users who verified their email and are waiting for admin review.
          </p>
        </div>
        <button
          onClick={load}
          className="text-xs text-[#c9a227] hover:text-[#e0b830] transition"
        >
          Refresh
        </button>
      </div>

      {loading && (
        <div className="text-center py-12 text-gray-400 text-sm">Loading…</div>
      )}

      {error && (
        <div className="bg-red-900/20 border border-red-800 text-red-300 text-sm px-4 py-3 rounded-md mb-4">
          {error}
        </div>
      )}

      {!loading && users.length === 0 && !error && (
        <div className="bg-[#070d1c] border border-white/5 rounded-xl p-12 text-center">
          <ShieldCheck size={36} className="text-gray-600 mx-auto mb-3" />
          <p className="text-gray-400 text-sm">No pending approvals right now.</p>
          <p className="text-gray-600 text-xs mt-1">New verified users will appear here.</p>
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
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-2">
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

              <div className="flex flex-col gap-2 shrink-0">
                <button
                  onClick={() => handleApprove(u.id)}
                  disabled={acting === u.id}
                  className="px-4 py-2 bg-green-600 hover:bg-green-500 text-white text-xs font-medium rounded-md flex items-center gap-1.5 disabled:opacity-50 transition"
                >
                  <UserCheck size={13} />
                  {acting === u.id ? "Approving…" : "Approve"}
                </button>
                <button
                  onClick={() => setConfirmReject(u)}
                  disabled={acting === u.id}
                  className="px-4 py-2 bg-white/5 hover:bg-red-900/30 text-red-400 hover:text-red-300 text-xs font-medium rounded-md flex items-center gap-1.5 border border-white/10 disabled:opacity-50 transition"
                >
                  <UserX size={13} />
                  Reject
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Reject Confirmation Modal */}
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
                onClick={() => {
                  setConfirmReject(null);
                  setRejectReason("");
                }}
                className="px-4 py-2 text-xs text-gray-400 hover:text-white transition"
              >
                Cancel
              </button>
              <button
                onClick={handleReject}
                disabled={acting === confirmReject.id}
                className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white text-xs font-medium rounded-md disabled:opacity-50 transition"
              >
                {acting === confirmReject.id ? "Rejecting…" : "Confirm Reject"}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
