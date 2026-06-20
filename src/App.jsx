import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import SignIn from './pages/SignIn';
import SignUp from './pages/SignUp';
import PromoBar from './components/PromoBar';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';

// Routes that should render WITHOUT the public layout (no PromoBar/Navbar/Footer)
const AUTH_ROUTES = ['/signin', '/signup', '/forgot-password'];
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
          <Route path="/forgot-password" element={<div className="min-h-screen flex items-center justify-center bg-cream text-navy font-bold">Forgot Password — coming next</div>} />
          <Route path="/dashboard" element={<div className="min-h-screen flex items-center justify-center bg-cream text-navy font-bold">Dashboard — coming soon</div>} />
          <Route path="/admin" element={<div className="min-h-screen flex items-center justify-center bg-cream text-navy font-bold">Admin — coming soon</div>} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
