import React from 'react';
import { Link } from 'react-router-dom';

function PremiumShield({ className = "w-3.5 h-3.5" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <defs>
        <linearGradient id="shieldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#e8c860" />
          <stop offset="50%" stopColor="#d4af37" />
          <stop offset="100%" stopColor="#a8862a" />
        </linearGradient>
      </defs>
      <path
        d="M12 2 L4 5 V11 C4 16 7.5 20.5 12 22 C16.5 20.5 20 16 20 11 V5 L12 2 Z"
        fill="url(#shieldGrad)"
        stroke="#a8862a"
        strokeWidth="0.5"
      />
      <path
        d="M8.5 12 L11 14.5 L15.5 9.5"
        stroke="#0a1226"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
}

export default function PromoBar() {
  return (
    <div className="bg-navy text-cream text-xs sm:text-sm py-2 px-4 border-b border-gold/10">
      <div className="max-w-7xl mx-auto flex items-center justify-end gap-2 flex-wrap">
        <PremiumShield className="w-4 h-4" />
        <span className="font-semibold tracking-wide">Bank Beyond Boundaries</span>
        <span className="text-gold/60">·</span>
        <span className="text-cream/70 hidden sm:inline">Secure Global Banking</span>
        <span className="hidden sm:inline text-gold/60">·</span>
        <Link to="/signup" className="text-gold hover:text-gold-soft font-semibold underline underline-offset-4 decoration-gold/40 hover:decoration-gold">
          Open Account
        </Link>
      </div>
    </div>
  );
}
