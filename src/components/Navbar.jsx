import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import Logo from './Logo';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-white/95 backdrop-blur-md shadow-[0_4px_20px_rgba(10,17,40,0.08)] border-b border-slate-200/80 py-2.5'
          : 'bg-white/90 backdrop-blur-md border-b border-slate-100 py-3.5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-12">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center">
            <Logo size="sm" />
          </Link>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center gap-8">
            <Link
              to="/about"
              className="text-[#0A1128]/80 hover:text-[#0A1128] hover:text-[#D4AF37] font-medium text-sm transition-colors"
            >
              About
            </Link>
            <Link
              to="/wealth"
              className="text-[#0A1128]/80 hover:text-[#0A1128] hover:text-[#D4AF37] font-medium text-sm transition-colors"
            >
              Wealth
            </Link>
            <Link
              to="/help"
              className="text-[#0A1128]/80 hover:text-[#0A1128] hover:text-[#D4AF37] font-medium text-sm transition-colors"
            >
              Help
            </Link>
            <Link
              to="/signin"
              className="text-[#0A1128] hover:text-[#D4AF37] font-semibold text-sm transition-colors px-2"
            >
              Sign In
            </Link>
            <Link
              to="/signup"
              className="bg-[#0A1128] text-white px-5 py-2.5 rounded-lg font-semibold text-sm hover:bg-[#16254c] transition-all shadow-md shadow-[#0A1128]/20"
            >
              Open Account
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden text-[#0A1128] p-1.5 rounded-md hover:bg-slate-100"
            onClick={() => setOpen(!open)}
            aria-label="Toggle Menu"
          >
            {open ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      {open && (
        <div className="md:hidden bg-white/98 backdrop-blur-xl border-t border-slate-200 p-5 flex flex-col gap-2 shadow-xl animate-in fade-in slide-in-from-top-2 duration-200">
          <Link
            to="/about"
            onClick={() => setOpen(false)}
            className="text-[#0A1128] font-medium py-3 px-3 rounded-lg hover:bg-slate-50 border-b border-slate-100"
          >
            About
          </Link>
          <Link
            to="/wealth"
            onClick={() => setOpen(false)}
            className="text-[#0A1128] font-medium py-3 px-3 rounded-lg hover:bg-slate-50 border-b border-slate-100"
          >
            Wealth
          </Link>
          <Link
            to="/help"
            onClick={() => setOpen(false)}
            className="text-[#0A1128] font-medium py-3 px-3 rounded-lg hover:bg-slate-50 border-b border-slate-100"
          >
            Help
          </Link>
          <Link
            to="/signin"
            onClick={() => setOpen(false)}
            className="text-[#0A1128] font-semibold py-3 px-3 rounded-lg hover:bg-slate-50 border-b border-slate-100"
          >
            Sign In
          </Link>
          <Link
            to="/signup"
            onClick={() => setOpen(false)}
            className="bg-[#0A1128] text-white px-5 py-3 rounded-lg font-semibold text-center mt-3 shadow-md"
          >
            Open Account
          </Link>
        </div>
      )}
    </nav>
  );
}
