// Northvale CrestPro API Client

const API_BASE = import.meta.env.PROD ? "" : (import.meta.env.VITE_API_URL || "");
const TOKEN_KEY = "cb_token";
const USER_KEY = "cb_user";

// ---------- Token Storage ----------
export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}
export function setToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}
export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}
export function getStoredUser() {
  const raw = localStorage.getItem(USER_KEY);
  return raw ? JSON.parse(raw) : null;
}
export function setStoredUser(user) {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

// ---------- Core Request ----------
async function request(path, options = {}) {
  const token = getToken();
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`);
    err.status = res.status;
    err.code = data.code || null;
    err.data = data;
    throw err;
  }
  return data;
}

// ---------- Auth ----------
export const auth = {
  async signup(payload) {
    const data = await request("/api/auth/signup", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    // New flow: server returns needsVerification=true, NO token until verified+approved
    if (data.token) {
      setToken(data.token);
      setStoredUser(data.user);
    }
    return data;
  },

  async verifyEmail(email, code) {
    return request("/api/auth/me?action=verify-email", {
      method: "POST",
      body: JSON.stringify({ email, code }),
    });
  },

  async resendCode(email) {
    return request("/api/auth/me?action=resend-code", {
      method: "POST",
      body: JSON.stringify({ email }),
    });
  },

  async forgotPassword(email) {
    return request("/api/auth/me?action=forgot-password", {
      method: "POST",
      body: JSON.stringify({ email }),
    });
  },

  async resetPassword(email, code, newPassword) {
    return request("/api/auth/me?action=reset-password", {
      method: "POST",
      body: JSON.stringify({ email, code, newPassword }),
    });
  },

  async verifyLoginCode(challengeUserId, code) {
    const data = await request("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ step: "verify-2fa", challengeUserId, code }),
    });
    if (data.token) {
      setToken(data.token);
      setStoredUser(data.user);
    }
    return data;
  },

  async login(identifier, password) {
    const data = await request("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ identifier, password }),
    });
    if (data.token) {
      setToken(data.token);
      setStoredUser(data.user);
    }
    return data;
  },

  async me() {
    return request("/api/auth/me");
  },

  async update(fields) {
    const data = await request("/api/auth/me", {
      method: "PATCH",
      body: JSON.stringify(fields),
    });
    return data;
  },

  async changePassword(currentPassword, newPassword) {
    return request("/api/auth/me?action=change-password", {
      method: "POST",
      body: JSON.stringify({ currentPassword, newPassword }),
    });
  },

  async uploadAvatar(file) {
    const fileBase64 = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
    return request("/api/auth/me?action=upload-avatar", {
      method: "POST",
      body: JSON.stringify({ fileBase64 }),
    });
  },

  logout() {
    clearToken();
  },

  isLoggedIn() {
    return !!getToken();
  },
};

// ---------- Accounts ----------
export const accounts = {
  list() {
    return request("/api/accounts");
  },
};

// ---------- Transactions ----------
export const transactions = {
  list(params = {}) {
    const qs = new URLSearchParams();
    if (params.limit) qs.set("limit", params.limit);
    if (params.skip) qs.set("skip", params.skip);
    if (params.from) qs.set("from", params.from);
    if (params.to) qs.set("to", params.to);
    if (params.type) qs.set("type", params.type);
    if (params.category) qs.set("category", params.category);
    if (params.search) qs.set("search", params.search);
    return request(`/api/transactions?${qs.toString()}`);
  },
};

// ---------- Notifications ----------
export const notifications = {
  unreadCount() {
    return request("/api/notifications/unread-count");
  },
  list() {
    return request("/api/notifications/unread-count?action=list");
  },
  markRead(id) {
    return request("/api/notifications/unread-count?action=mark-read", {
      method: "POST",
      body: JSON.stringify({ id }),
    });
  },
  markAllRead() {
    return request("/api/notifications/unread-count?action=mark-all-read", {
      method: "POST",
    });
  },
};

// ---------- KYC ----------
export const kyc = {
  async upload(file, documentType) {
    const fileBase64 = await fileToBase64(file);
    return request("/api/kyc/upload", {
      method: "POST",
      body: JSON.stringify({ fileBase64, documentType }),
    });
  },
};

// ---------- Security & Preferences ----------
export const security = {
  async enable2FA(password) {
    return request("/api/services?action=2fa-enable", {
      method: "POST",
      body: JSON.stringify({ password }),
    });
  },
  async disable2FA(password) {
    return request("/api/services?action=2fa-disable", {
      method: "POST",
      body: JSON.stringify({ password }),
    });
  },
  async updatePreferences(prefs) {
    return request("/api/services?action=update-preferences", {
      method: "POST",
      body: JSON.stringify(prefs),
    });
  },
};

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}


// ---------- Transfers ----------
export const transfers = {
  myTransfers() {
    return request("/api/transfers?action=my-transfers");
  },
  recent() {
    return request("/api/transfers?action=recent");
  },
  history(accountId) {
    return request(`/api/transfers?action=history&with=${encodeURIComponent(accountId)}`);
  },
  lookup(accountId) {
    return request("/api/transfers?action=lookup", {
      method: "POST",
      body: JSON.stringify({ accountId }),
    });
  },
  send(toAccountId, amount, note) {
    return request("/api/transfers?action=send", {
      method: "POST",
      body: JSON.stringify({ toAccountId, amount, note }),
    });
  },
};


// ---------- Linked Banks ----------
export const banks = {
  list() { return request("/api/banking?action=banks-list"); },
  add(payload) {
    return request("/api/banking?action=banks-add", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  remove(bankId) {
    return request("/api/banking?action=banks-delete", {
      method: "POST",
      body: JSON.stringify({ bankId }),
    });
  },
};

// ---------- External Transfers ----------
export const externalTransfers = {
  list() { return request("/api/banking?action=external-list"); },
  detail(id) { return request(`/api/services?action=user-transfer-detail&id=${encodeURIComponent(id)}`); },
  send(payload) {
    return request("/api/banking?action=external-send", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
};


// ---------- Deposits ----------
export const deposits = {
  list() { return request("/api/deposits"); },
  async create({ method, amount, reference, proofFile }) {
    let proofBase64 = null;
    if (proofFile) {
      proofBase64 = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(proofFile);
      });
    }
    return request("/api/deposits", {
      method: "POST",
      body: JSON.stringify({ method, amount, reference, proofBase64 }),
    });
  },
};


// ---------- Crypto Cashout ----------
export const cryptoCashout = {
  list() { return request("/api/crypto-cashout"); },
  create({ network, walletAddress, amount }) {
    return request("/api/crypto-cashout", {
      method: "POST",
      body: JSON.stringify({ network, walletAddress, amount }),
    });
  },
};

// ---------- BILLS ----------
export const bills = {
  pay(payload) {
    return request("/api/services?action=bills-pay", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  history() {
    return request("/api/services?action=bills-history");
  },
};

// ---------- COMPLIANCE FEES ----------
export const transferValidation = {
  pay(payload) {
    return request("/api/services?action=user-transfer-pay-requirement", { method: "POST", body: JSON.stringify(payload) });
  },
};

export const fees = {
  list() {
    return request("/api/services?action=fees-list");
  },
  pay(feeType) {
    return request("/api/services?action=fees-pay", {
      method: "POST",
      body: JSON.stringify({ feeType }),
    });
  },
  adminEnable(payload) {
    return request("/api/services?action=fees-admin-enable", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  async submitPayment(payload) {
    return request("/api/services?action=fees-submit-payment", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  async getPaymentSettings() {
    return request("/api/services?action=payment-settings", { method: "GET" });
  },
};

// ---------- LOANS ----------
export const loans = {
  apply(payload) {
    return request("/api/services?action=loans-apply", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  list() {
    return request("/api/services?action=loans-list");
  },
  repay(loanId, amount) {
    return request("/api/services?action=loans-repay", {
      method: "POST",
      body: JSON.stringify({ loanId, amount }),
    });
  },
};

// ---------- ADMIN ----------
export const admin = {
  loansList() {
    return request('/services?action=admin-loans-list');
  },
  loanDecide(loanId, decision, note) {
    return request('/services?action=admin-loan-decide', {
      method: 'POST',
      body: { loanId, decision, note },
    });
  },
  updateTaxCode(payload) {
    return request("/api/services?action=admin-update-tax-code", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  stats() {
    return request("/api/services?action=admin-stats");
  },
  users(q = "") {
    return request(`/api/services?action=admin-users&q=${encodeURIComponent(q)}`);
  },
  userDetail(id) {
    return request(`/api/services?action=admin-user-detail&id=${encodeURIComponent(id)}`);
  },
  balanceAdjust(payload) {
    return request("/api/services?action=admin-balance-adjust", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  kycQueue() {
    return request("/api/services?action=admin-kyc-queue");
  },
  kycDecide(payload) {
    return request("/api/services?action=admin-kyc-decide", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  feeEnable(payload) {
    return request("/api/services?action=admin-fee-enable", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  feeRemove(payload) {
    return request("/api/services?action=admin-fee-remove", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  wires(status = "pending") {
    return request(`/api/services?action=admin-wires&status=${status}`);
  },
  wireAddRequirement(payload) {
    return request("/api/services?action=admin-wire-add-requirement", { method: "POST", body: JSON.stringify(payload) });
  },
  wireVerifyRequirement(payload) {
    return request("/api/services?action=admin-wire-verify-requirement", { method: "POST", body: JSON.stringify(payload) });
  },
  wireDecide(payload) {
    return request("/api/services?action=admin-wire-decide", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  cashouts(status = "pending") {
    return request(`/api/services?action=admin-cashouts&status=${status}`);
  },
  cashoutDecide(payload) {
    return request("/api/services?action=admin-cashout-decide", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  deposits(status = "pending") {
    return request(`/api/services?action=admin-deposits&status=${status}`);
  },
  depositDecide(payload) {
    return request("/api/services?action=admin-deposit-decide", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  userStatus(payload) {
    return request("/api/services?action=admin-user-status", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  broadcast(payload) {
    return request("/api/services?action=admin-broadcast", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  pendingQueue() {
    return request("/api/services?action=admin-pending-queue");
  },
  approveUser(targetUserId) {
    return request("/api/services?action=admin-approve-user", {
      method: "POST",
      body: JSON.stringify({ targetUserId }),
    });
  },
  rejectUser(targetUserId, reason) {
    return request("/api/services?action=admin-reject-user", {
      method: "POST",
      body: JSON.stringify({ targetUserId, reason }),
    });
  },

  deleteUser(targetUserId, confirmEmail) {
    return request("/api/services?action=admin-delete-user", {
      method: "POST",
      body: JSON.stringify({ targetUserId, confirmEmail }),
    });
  },
  async getPaymentSettings() {
    return request("/api/services?action=admin-payment-settings", { method: "GET" });
  },
  async savePaymentSettings(payload) {
    return request("/api/services?action=admin-payment-settings-save", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  async feeVerifications() {
    return request("/api/services?action=admin-fee-verifications", { method: "GET" });
  },
  async feePaymentDecide({ userId, feeType, decision, reason }) {
    return request("/api/services?action=admin-fee-payment-decide", {
      method: "POST",
      body: JSON.stringify({ userId, feeType, decision, reason }),
    });
  },
};

export default { auth, accounts, transactions, notifications, kyc, transfers, banks, externalTransfers, deposits, cryptoCashout, bills, loans, fees, admin, security };
