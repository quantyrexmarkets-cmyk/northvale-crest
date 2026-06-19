import React from 'react';
import { Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function PromoBar() {
  return (
    <div className="bg-navy text-cream text-xs sm:text-sm py-2.5 px-4">
      <div className="max-w-7xl mx-auto flex items-center justify-center gap-2 flex-wrap">
        <Sparkles className="w-4 h-4 text-gold" />
        <span>
          Limited offer: <span className="text-gold font-semibold">4.5% APY</span> on Wealth accounts
        </span>
        <span className="hidden sm:inline text-gold">—</span>
        <Link to="/signup" className="text-gold underline underline-offset-2 hover:text-gold-soft font-semibold">
          Open Account
        </Link>
      </div>
    </div>
  );
}
