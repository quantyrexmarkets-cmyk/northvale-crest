import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import SignIn from './pages/SignIn';
import SignUp from './pages/SignUp';
import VerifyEmail from './pages/VerifyEmail';
import AccountPending from './pages/AccountPending';
import ForgotPassword from './pages/ForgotPassword';
import DashboardLayout from './pages/DashboardLayout';
import DashboardOverview from './pages/DashboardOverview';
import DashboardTransfers from './pages/DashboardTransfers';
import DashboardBanks from './pages/DashboardBanks';
import DashboardSendToBank from './pages/DashboardSendToBank';
import DashboardDeposits from './pages/DashboardDeposits';
import DashboardCryptoCashout from './pages/DashboardCryptoCashout';
import DashboardStatements from './pages/DashboardStatements';
import DashboardProfile from './pages/DashboardProfile';
import KycVerifyIdentity from './pages/KycVerifyIdentity';
import DashboardCards from './pages/DashboardCards';
import DashboardTransferHistory from './pages/DashboardTransferHistory';
import DashboardWireDetail from './pages/DashboardWireDetail';
import DashboardWireCompliance from './pages/DashboardWireCompliance';
import ErrorBoundary from './components/ErrorBoundary';
import DashboardBills from './pages/DashboardBills';
import DashboardLoans from './pages/DashboardLoans';
import AdminLayout from './pages/admin/AdminLayout';
import AdminOverview from './pages/admin/AdminOverview';
import AdminUsers from './pages/admin/AdminUsers';
import AdminUserDetail from './pages/admin/AdminUserDetail';
import AdminKyc from './pages/admin/AdminKyc';
import AdminWires from './pages/admin/AdminWires';
import AdminCashouts from './pages/admin/AdminCashouts';
import AdminDeposits from './pages/admin/AdminDeposits';
import AdminBroadcast from './pages/admin/AdminBroadcast';
import AdminPaymentSettings from './pages/admin/AdminPaymentSettings';
import AdminFeeVerifications from './pages/admin/AdminFeeVerifications';
import AdminPendingApprovals from './pages/admin/AdminPendingApprovals';
import AdminUnverifiedUsers from './pages/admin/AdminUnverifiedUsers';
import AdminSignIn from './pages/admin/AdminSignIn';
import PromoBar from './components/PromoBar';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';

// Routes that should render WITHOUT the public layout (no PromoBar/Navbar/Footer)
const AUTH_ROUTES = ['/signin', '/signup', '/forgot-password', '/admin/signin', '/verify-email', '/account-pending', '/dashboard/verify-identity'];
const APP_ROUTES = ['/dashboard', '/admin'];

function Layout({ children }) {
  const location = useLocation();
  const path = location.pathname;
  const isStandalone =
    AUTH_ROUTES.some((r) => path.startsWith(r)) ||
    APP_ROUTES.some((r) => path.startsWith(r));

  if (isStandalone) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-cream">
      <PromoBar />
      <Navbar />
      {children}
      <Footer />
    </div>
  );
}

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<div className="p-20 text-center">About — coming next</div>} />
          <Route path="/signin" element={<SignIn />} />
          <Route path="/signup" element={<SignUp />} />
            <Route path="/verify-email" element={<VerifyEmail />} />
            <Route path="/account-pending" element={<AccountPending />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/admin/signin" element={<AdminSignIn />} />
          <Route path="/dashboard/verify-identity" element={<KycVerifyIdentity />} />
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<DashboardOverview />} />
            <Route path="transfers" element={<DashboardTransfers />} />
            <Route path="transfers/with/:accountId" element={<DashboardTransfers />} />
            <Route path="transfer-history" element={<ErrorBoundary><DashboardTransferHistory /></ErrorBoundary>} />
            <Route path="wires/:id" element={<ErrorBoundary><DashboardWireDetail /></ErrorBoundary>} />
            <Route path="wires/:id/compliance" element={<ErrorBoundary><DashboardWireCompliance /></ErrorBoundary>} />
            <Route path="send-to-bank" element={<DashboardSendToBank />} />
            <Route path="banks" element={<DashboardBanks />} />
            <Route path="deposits" element={<DashboardDeposits />} />
            <Route path="crypto-cashout" element={<DashboardCryptoCashout />} />
            <Route path="cards" element={<DashboardCards />} />
            <Route path="statements" element={<DashboardStatements />} />
            <Route path="bills" element={<DashboardBills />} />
            <Route path="loans" element={<DashboardLoans />} />
            <Route path="profile" element={<DashboardProfile />} />
          </Route>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminOverview />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="users/:id" element={<AdminUserDetail />} />
            <Route path="kyc" element={<AdminKyc />} />
            <Route path="pending-approvals" element={<AdminPendingApprovals />} />
            <Route path="unverified" element={<AdminUnverifiedUsers />} />
            <Route path="wires" element={<AdminWires />} />
            <Route path="cashouts" element={<AdminCashouts />} />
            <Route path="deposits" element={<AdminDeposits />} />
            <Route path="broadcast" element={<AdminBroadcast />} />
            <Route path="fee-verifications" element={<AdminFeeVerifications />} />
            <Route path="payment-settings" element={<AdminPaymentSettings />} />
          </Route>
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
