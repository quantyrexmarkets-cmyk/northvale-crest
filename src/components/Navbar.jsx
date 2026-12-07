import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import Logo from './Logo';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
    scrolled
      ? 'bg-white/80 dark:bg-[#060D1A]/85 backdrop-blur-xl shadow-lg shadow-navy/10 dark:shadow-black/40 border-b border-navy/10 dark:border-[#D4AF37]/20 py-1'
      : 'bg-white/60 dark:bg-[#060D1A]/60 backdrop-blur-md border-b border-navy/5 dark:border-white/5 py-2'
  }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-14">
          <Link to="/"><Logo size="sm" /></Link>

          <div className="hidden md:flex items-center gap-7">
            <Link to="/about" className="text-navy/70 hover:text-navy font-medium text-sm">About</Link>
            <Link to="/wealth" className="text-navy/70 hover:text-navy font-medium text-sm">Wealth</Link>
            <Link to="/help" className="text-navy/70 hover:text-navy font-medium text-sm">Help</Link>
            <Link to="/signin" className="text-navy font-semibold text-sm">Sign In</Link>
            <Link to="/signup" className="bg-navy text-cream px-4 py-2 rounded-lg font-semibold text-sm hover:bg-navy-soft transition-all shadow-md shadow-navy/20">
              Open Account
            </Link>
          </div>

          <button className="md:hidden text-navy" onClick={() => setOpen(!open)}>
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="md:hidden bg-white border-t border-navy/5 p-4 flex flex-col gap-1 shadow-lg">
          <Link to="/about" className="text-navy py-3 px-2 border-b border-navy/5">About</Link>
          <Link to="/wealth" className="text-navy py-3 px-2 border-b border-navy/5">Wealth</Link>
          <Link to="/help" className="text-navy py-3 px-2 border-b border-navy/5">Help</Link>
          <Link to="/signin" className="text-navy py-3 px-2 border-b border-navy/5">Sign In</Link>
          <Link to="/signup" className="bg-navy text-cream px-5 py-3 rounded-lg font-semibold text-center mt-3">
            Open Account
          </Link>
        </div>
      )}
    </nav>
  );
}
