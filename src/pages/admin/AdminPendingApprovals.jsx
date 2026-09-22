import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { UserCheck, UserX, Mail, MapPin, Phone, Calendar, ShieldCheck, Trash2, HandCoins, CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { admin } from "../../lib/api";

const fmt = (n) => Number(n || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function AdminPendingApprovals() {
  const [activeTab, setActiveTab] = useState("loans"); // 'users' or 'loans'
  const [users, setUsers] = useState([]);
  const [loansList, setLoansList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [acting, setActing] = useState(null);

  // User Modals
  const [confirmReject, setConfirmReject] = useState(null);
  const [rejectReason, setRejectReason] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [deleteEmailInput, setDeleteEmailInput] = useState("");

  // Loan Modals
  const [confirmLoanReject, setConfirmLoanReject] = useState(null);
  const [loanRejectNote, setLoanRejectNote] = useState("");

  async function loadData() {
    setLoading(true);
    setError("");
    try {
      const [uRes, lRes] = await Promise.allSettled([
        admin.pendingQueue(),
        admin.loansList(),
      ]);
      if (uRes.status === "fulfilled") setUsers(uRes.value?.awaitingApproval || uRes.value?.users || []);
      if (lRes.status === "fulfilled") setLoansList(lRes.value?.loans || []);
    } catch (err) {
      setError(err?.message || "Failed to load approval queues");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadData(); }, []);

  // User Actions
  async function handleApproveUser(userId) {
    setActing('u_' + userId);
    try {
      await admin.approveUser(userId);
      setUsers((prev) => prev.filter((u) => u.id !== userId));
    } catch (err) {
      alert(err?.message || "Failed to approve user");
    } finally {
      setActing(null);
    }
  }

  async function handleRejectUser() {
    if (!confirmReject) return;
    setActing('u_' + confirmReject.id);
    try {
      await admin.rejectUser(confirmReject.id, rejectReason || null);
      setUsers((prev) => prev.filter((u) => u.id !== confirmReject.id));
      setConfirmReject(null);
      setRejectReason("");
    } catch (err) {
      alert(err?.message || "Failed to reject user");
    } finally {
      setActing(null);
    }
  }

  async function handleDeleteUser() {
    if (!confirmDelete) return;
    if (deleteEmailInput.toLowerCase().trim() !== confirmDelete.email.toLowerCase()) {
      alert("Email does not match");
      return;
    }
    setActing('u_' + confirmDelete.id);
    try {
      await admin.deleteUser(confirmDelete.id, deleteEmailInput.toLowerCase().trim());
      setUsers((prev) => prev.filter((u) => u.id !== confirmDelete.id));
      setConfirmDelete(null);
      setDeleteEmailInput("");
    } catch (err) {
      alert(err?.message || "Failed to delete user");
    } finally {
      setActing(null);
    }
  }

  // Loan Actions
  async function handleApproveLoan(loanId) {
    setActing('l_' + loanId);
    try {
      await admin.loanDecide(loanId, "approved");
      setLoansList((prev) => prev.map(l => l.id === loanId ? { ...l, status: 'active' } : l));
    } catch (err) {
      alert(err?.message || "Failed to approve loan");
    } finally {
      setActing(null);
    }
  }

  async function handleRejectLoan() {
    if (!confirmLoanReject) return;
    setActing('l_' + confirmLoanReject.id);
    try {
      await admin.loanDecide(confirmLoanReject.id, "rejected", loanRejectNote || null);
      setLoansList((prev) => prev.map(l => l.id === confirmLoanReject.id ? { ...l, status: 'rejected', rejectedNote: loanRejectNote } : l));
      setConfirmLoanReject(null);
      setLoanRejectNote("");
    } catch (err) {
      alert(err?.message || "Failed to decline loan");
    } finally {
      setActing(null);
    }
  }

  const pendingLoans = loansList.filter(l => l.status === 'pending');
  const otherLoans = loansList.filter(l => l.status !== 'pending');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-cream text-2xl lg:text-3xl font-bold tracking-tight">Approvals & Queues</h1>
          <p className="text-cream/50 text-sm mt-1">Review pending user registrations and loan applications</p>
        </div>

        {/* Tabs */}
        <div className="flex bg-navy-800/80 border border-gold/15 p-1 rounded-xl gap-1">
          <button
            onClick={() => setActiveTab('loans')}
            className={`px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-colors flex items-center gap-2 ${
              activeTab === 'loans' ? 'bg-gold text-navy' : 'text-cream/60 hover:text-cream'
            }`}
          >
            <HandCoins className="w-3.5 h-3.5" />
            Loans ({pendingLoans.length})
          </button>
          <button
            onClick={() => setActiveTab('users')}
            className={`px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-colors flex items-center gap-2 ${
              activeTab === 'users' ? 'bg-gold text-navy' : 'text-cream/60 hover:text-cream'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" />
            Users ({users.length})
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-8 h-8 text-gold animate-spin" />
        </div>
      ) : error ? (
        <div className="p-4 bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl text-sm">
          {error}
        </div>
      ) : activeTab === 'loans' ? (
        /* ════════════════ LOAN APPLICATIONS TAB ════════════════ */
        <div className="space-y-6">
          {pendingLoans.length === 0 ? (
            <div className="text-center py-16 bg-navy-800/40 border border-gold/15 rounded-2xl">
              <HandCoins className="w-12 h-12 text-gold/30 mx-auto mb-3" />
              <p className="text-cream/50 text-sm">No pending loan applications requiring review</p>
            </div>
          ) : (
            <div className="grid gap-4">
              {pendingLoans.map((loan) => (
                <motion.div
                  key={loan.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-navy-800/80 border border-amber-500/30 rounded-2xl p-5 space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-cream/10 pb-4">
                    <div>
                      <span className="inline-block px-2.5 py-0.5 text-[9px] font-bold tracking-widest uppercase bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded mb-2">
                        Pending Admin Approval
                      </span>
                      <h3 className="text-cream font-bold text-lg">{loan.userName}</h3>
                      <p className="text-cream/50 text-xs mt-0.5">{loan.userEmail} · Account: {loan.accountId}</p>
                    </div>

                    <div className="text-right">
                      <p className="text-cream/40 text-[10px] uppercase font-bold tracking-wider">Requested Amount</p>
                      <p className="text-gold font-bold text-2xl mt-0.5">{loan.currency} {fmt(loan.disbursed)}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-navy/40 p-3 rounded-xl text-xs">
                    <div>
                      <p className="text-cream/40 text-[10px] uppercase font-bold">Product</p>
                      <p className="text-cream font-semibold mt-0.5">{loan.productId}</p>
                    </div>
                    <div>
                      <p className="text-cream/40 text-[10px] uppercase font-bold">Principal</p>
                      <p className="text-cream font-semibold mt-0.5">{loan.currency} {fmt(loan.principal)}</p>
                    </div>
                    <div>
                      <p className="text-cream/40 text-[10px] uppercase font-bold">Fee</p>
                      <p className="text-cream font-semibold mt-0.5">{loan.currency} {fmt(loan.fee)}</p>
                    </div>
                    <div>
                      <p className="text-cream/40 text-[10px] uppercase font-bold">Total Repayable</p>
                      <p className="text-cream font-semibold mt-0.5">{loan.currency} {fmt(loan.totalRepayable)}</p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-end gap-3 pt-2">
                    <button
                      onClick={() => setConfirmLoanReject(loan)}
                      disabled={acting === 'l_' + loan.id}
                      className="px-4 py-2.5 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 text-xs font-bold uppercase tracking-wider rounded-xl transition-colors flex items-center gap-1.5"
                    >
                      <UserX className="w-4 h-4" />
                      Decline
                    </button>
                    <button
                      onClick={() => handleApproveLoan(loan.id)}
                      disabled={acting === 'l_' + loan.id}
                      className="px-5 py-2.5 bg-gold hover:bg-gold/90 text-navy text-xs font-bold uppercase tracking-wider rounded-xl transition-colors flex items-center gap-1.5"
                    >
                      {acting === 'l_' + loan.id ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <CheckCircle2 className="w-4 h-4" />
                      )}
                      Approve & Disburse
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}

          {/* Processed Loans Section */}
          {otherLoans.length > 0 && (
            <div className="mt-8 space-y-3">
              <h2 className="text-cream/60 text-xs font-bold uppercase tracking-widest">Recent Decisions ({otherLoans.length})</h2>
              <div className="space-y-2">
                {otherLoans.slice(0, 10).map(l => (
                  <div key={l.id} className="bg-navy-800/40 border border-cream/10 rounded-xl p-3 flex items-center justify-between text-xs">
                    <div>
                      <span className={`inline-block px-2 py-0.5 text-[8px] font-bold uppercase rounded mr-2 ${
                        l.status === 'active' ? 'bg-green-500/20 text-green-300' : 'bg-red-500/20 text-red-300'
                      }`}>
                        {l.status === 'active' ? 'Approved' : 'Declined'}
                      </span>
                      <span className="text-cream font-semibold">{l.userName}</span>
                      <span className="text-cream/40 ml-2">({l.currency} {fmt(l.disbursed)})</span>
                    </div>
                    <span className="text-cream/40">{new Date(l.createdAt).toLocaleDateString()}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        /* ════════════════ USER REGISTRATIONS TAB ════════════════ */
        <div className="space-y-4">
          {users.length === 0 ? (
            <div className="text-center py-16 bg-navy-800/40 border border-gold/15 rounded-2xl">
              <UserCheck className="w-12 h-12 text-gold/30 mx-auto mb-3" />
              <p className="text-cream/50 text-sm">No pending user registrations</p>
            </div>
          ) : (
            users.map((u) => (
              <motion.div
                key={u.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-navy-800/80 border border-gold/15 rounded-2xl p-5 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-cream/10 pb-4">
                  <div>
                    <h3 className="text-cream font-bold text-lg">{u.firstName} {u.lastName}</h3>
                    <p className="text-cream/50 text-xs mt-0.5">{u.email}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setConfirmReject(u)}
                      disabled={acting === 'u_' + u.id}
                      className="px-3.5 py-2 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 text-xs font-bold uppercase tracking-wider rounded-xl transition-colors flex items-center gap-1.5"
                    >
                      <UserX className="w-3.5 h-3.5" /> Reject
                    </button>
                    <button
                      onClick={() => handleApproveUser(u.id)}
                      disabled={acting === 'u_' + u.id}
                      className="px-4 py-2 bg-gold hover:bg-gold/90 text-navy text-xs font-bold uppercase tracking-wider rounded-xl transition-colors flex items-center gap-1.5"
                    >
                      {acting === 'u_' + u.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <UserCheck className="w-3.5 h-3.5" />}
                      Approve
                    </button>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>
      )}

      {/* Decline Loan Modal */}
      {confirmLoanReject && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-navy-800 border border-gold/20 rounded-2xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-cream font-bold text-lg">Decline Loan Application</h3>
            <p className="text-cream/60 text-xs">Specify a reason for declining {confirmLoanReject.userName}'s loan request of {confirmLoanReject.currency} {fmt(confirmLoanReject.disbursed)}.</p>
            
            <textarea
              value={loanRejectNote}
              onChange={(e) => setLoanRejectNote(e.target.value)}
              placeholder="Enter reason for declining..."
              className="w-full bg-navy/60 border border-gold/20 rounded-xl p-3 text-cream text-xs focus:outline-none focus:border-gold"
              rows={3}
            />

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setConfirmLoanReject(null)}
                className="px-4 py-2 text-xs font-bold uppercase text-cream/60 hover:text-cream"
              >
                Cancel
              </button>
              <button
                onClick={handleRejectLoan}
                className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white text-xs font-bold uppercase tracking-wider rounded-xl"
              >
                Decline Application
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
