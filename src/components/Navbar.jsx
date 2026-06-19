import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import Logo from './Logo';

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <nav className="bg-cream/80 backdrop-blur-md border-b border-navy/5 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          <Link to="/"><Logo /></Link>

          <div className="hidden md:flex items-center gap-8">
            <Link to="/about" className="text-navy/70 hover:text-navy font-medium text-sm">About</Link>
            <Link to="/wealth" className="text-navy/70 hover:text-navy font-medium text-sm">Wealth</Link>
            <Link to="/help" className="text-navy/70 hover:text-navy font-medium text-sm">Help</Link>
            <Link to="/signin" className="text-navy font-semibold text-sm">Sign In</Link>
            <Link to="/signup" className="bg-navy text-cream px-5 py-2.5 rounded-lg font-semibold text-sm hover:bg-navy-soft transition-all shadow-lg shadow-navy/20">
              Open Account
            </Link>
          </div>

          <button className="md:hidden text-navy" onClick={() => setOpen(!open)}>
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>

      {open && (
        <div className="md:hidden bg-cream border-t border-navy/5 p-4 flex flex-col gap-1">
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
