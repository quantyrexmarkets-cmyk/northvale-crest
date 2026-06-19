import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import SignIn from './pages/SignIn';
import PromoBar from './components/PromoBar';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-cream">
        <PromoBar />
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<div className="p-20 text-center">About — coming next</div>} />
          <Route path="/signin" element={<div className="p-20 text-center">Sign In — coming next</div>} />
          <Route path="/signup" element={<div className="p-20 text-center">Signup — coming next</div>} />
        </Routes>
        <Footer />
      </div>
    </Router>
  );
}

export default App;
