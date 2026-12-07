import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, ArrowRight, ShieldCheck, Lock } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-navy text-cream">

{/* Newsletter — slim editorial strip, light bg for contrast against the dark CTA above */}
      <div className="bg-cream border-b border-navy/8">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-7">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 justify-between">
            <div className="flex items-center gap-4 flex-1">
              <div className="hidden sm:flex w-10 h-10 rounded-full bg-gold/15 items-center justify-center flex-shrink-0">
                <Mail size={16} className="text-gold-deep" />
              </div>
              <div>
                <div className="font-serif text-navy text-base sm:text-lg leading-tight">
                  The Northvale Crest Briefing
                </div>
                <div className="text-navy/55 text-xs mt-0.5">
                  Weekly market intelligence, delivered privately.
                </div>
              </div>
            </div>

            <form className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto" onSubmit={(e) => e.preventDefault()}>
              <input
                type="email"
                placeholder="your@email.com"
                className="bg-white border border-navy/15 rounded-md px-4 py-2.5 text-sm text-navy placeholder:text-navy/40 focus:border-gold focus:outline-none w-full sm:w-64"
              />
              <button
                type="submit"
                className="bg-navy text-cream px-5 py-2.5 rounded-md font-semibold text-xs tracking-wide uppercase hover:bg-navy/85 whitespace-nowrap transition-colors"
              >
                Subscribe
              </button>
            </form>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-8">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-8 mb-12 pb-12 border-b border-cream/10">

          <div className="col-span-2">
            <div className="flex items-center gap-2.5 mb-5">
              <svg viewBox="0 0 100 100" className="h-10 w-10">
                <circle cx="50" cy="50" r="50" fill="#c9a227" />
                <text x="50" y="50" textAnchor="middle" dominantBaseline="central" fill="#0a1226" fontFamily="Montserrat, sans-serif" fontWeight="800" fontSize="42" letterSpacing="-2">NC</text>
              </svg>
              <div className="flex flex-col leading-none">
                <span className="font-serif text-xl text-cream">Northvale Crest<span className="text-gold">Pro</span></span>
                <span className="text-[10px] font-semibold tracking-[0.25em] text-gold mt-1">PRIVATE BANKING</span>
              </div>
            </div>

            <div className="space-y-3 text-xs text-cream/65">
              <div className="flex items-start gap-2.5">
                <MapPin size={14} className="text-gold flex-shrink-0 mt-0.5" />
                <span>1 Threadneedle Street, London EC2R 8AH</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail size={14} className="text-gold flex-shrink-0" />
                <span>concierge@Northvale Crestpro.com</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone size={14} className="text-gold flex-shrink-0" />
                <span>+44 20 7946 0000</span>
              </div>
            </div>

            <div className="flex items-center gap-2 mt-6">
              <a href="#" aria-label="LinkedIn" className="w-9 h-9 rounded-full bg-cream/5 border border-cream/10 flex items-center justify-center hover:bg-gold hover:border-gold group">
                <svg className="w-4 h-4 text-cream/70 group-hover:text-navy" fill="currentColor" viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>
              </a>
              <a href="#" aria-label="Twitter" className="w-9 h-9 rounded-full bg-cream/5 border border-cream/10 flex items-center justify-center hover:bg-gold hover:border-gold group">
                <svg className="w-4 h-4 text-cream/70 group-hover:text-navy" fill="currentColor" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
              </a>
              <a href="#" aria-label="Instagram" className="w-9 h-9 rounded-full bg-cream/5 border border-cream/10 flex items-center justify-center hover:bg-gold hover:border-gold group">
                <svg className="w-4 h-4 text-cream/70 group-hover:text-navy" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
              </a>
              <a href="#" aria-label="Facebook" className="w-9 h-9 rounded-full bg-cream/5 border border-cream/10 flex items-center justify-center hover:bg-gold hover:border-gold group">
                <svg className="w-4 h-4 text-cream/70 group-hover:text-navy" fill="currentColor" viewBox="0 0 24 24"><path d="M9 8h-3v4h3v12h5v-12h3.642l.358-4h-4v-1.667c0-.955.192-1.333 1.115-1.333h2.885v-5h-3.808c-3.596 0-5.192 1.583-5.192 4.615v3.385z"/></svg>
              </a>
            </div>
          </div>

          <div>
            <h4 className="text-[10px] font-bold tracking-[0.25em] text-gold mb-5 uppercase">Banking</h4>
            <ul className="space-y-3 text-sm text-cream/70">
              <li><Link to="/signup" className="hover:text-gold">Open Account</Link></li>
              <li><Link to="/wealth" className="hover:text-gold">Wealth Management</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-[10px] font-bold tracking-[0.25em] text-gold mb-5 uppercase">Company</h4>
            <ul className="space-y-3 text-sm text-cream/70">
              <li><Link to="/about" className="hover:text-gold">About Us</Link></li>
              <li><Link to="/contact" className="hover:text-gold">Contact</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-[10px] font-bold tracking-[0.25em] text-gold mb-5 uppercase">Legal</h4>
            <ul className="space-y-3 text-sm text-cream/70">
              <li><Link to="/privacy" className="hover:text-gold">Privacy</Link></li>
              <li><Link to="/terms" className="hover:text-gold">Terms</Link></li>
            </ul>
          </div>
        </div>

        <div className="pb-10 mb-8 border-b border-cream/10">
          <div className="text-[10px] font-bold tracking-[0.3em] text-cream/40 uppercase mb-4 text-center">
            Global Offices
          </div>
          <div className="flex flex-wrap justify-center items-center gap-x-8 gap-y-3">
            {['London', 'Geneva', 'Singapore', 'Dubai', 'New York', 'Hong Kong', 'Mumbai'].map((city) => (
              <span key={city} className="font-serif text-cream/70 text-sm tracking-wide flex items-center gap-2">
                <span className="w-1 h-1 rounded-full bg-gold" />
                {city}
              </span>
            ))}
          </div>
        </div>

        {/* Trust + payment badges */}
        <div className="grid sm:grid-cols-2 gap-6 items-center pb-8 mb-8 border-b border-cream/10">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-cream/55 justify-center sm:justify-start">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-gold" />
              <span>FCA Regulated</span>
            </div>
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-gold" />
              <span>256-bit Encryption</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-serif font-bold text-gold">SOC 2</span>
              <span>Certified</span>
            </div>
          </div>

          <div className="flex items-center gap-2 justify-center sm:justify-end flex-wrap">
            {['VISA', 'MC', 'AMEX', 'Apple Pay', 'G Pay'].map((p) => (
              <div
                key={p}
                className="px-3 py-1.5 bg-cream/5 border border-cream/10 rounded text-[10px] font-bold text-cream/60 tracking-wider"
              >
                {p}
              </div>
            ))}
          </div>
        </div>

        {/* Bottom: copyright + regulatory */}
        <div className="space-y-4">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 text-xs text-cream/50">
            <div>(c) {new Date().getFullYear()} Northvale CrestPro Ltd. All rights reserved.</div>
            <div className="flex items-center gap-4">
              <span>English (UK)</span>
              <span className="text-cream/30">|</span>
              <span>GBP</span>
            </div>
          </div>

          <div className="text-[10px] text-cream/40 leading-relaxed max-w-4xl">
            Northvale CrestPro Ltd is authorised and regulated by the Financial Conduct Authority (FCA Reg. No. 847291). Deposits are protected up to $100,000 under the Financial Services Compensation Scheme (FSCS). Investments may go down as well as up, and your capital is at risk. Past performance is not a reliable indicator of future results. Information on this site does not constitute financial advice. Please consult a qualified advisor before making investment decisions.
          </div>
        </div>
      </div>

    </footer>
  );
}
