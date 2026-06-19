import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-navy text-cream pt-20 pb-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12 pb-12 border-b border-cream/10">
          <div className="lg:col-span-1">
            <div className="flex items-center gap-2.5 mb-5">
              <span className="text-3xl">👑</span>
              <div className="flex flex-col leading-none">
                <span className="font-serif text-xl text-cream">CrownBridge<span className="text-gold">Pro</span></span>
                <span className="text-[10px] font-semibold tracking-[0.25em] text-gold mt-1">PRIVATE BANKING</span>
              </div>
            </div>
            <p className="text-cream/60 text-sm leading-relaxed mb-6">
              Effortless access to your finances anytime, anywhere — with complete visibility, security, and control.
            </p>
            <div className="space-y-2 text-xs text-cream/60">
              <div className="flex items-center gap-2"><MapPin size={14} className="text-gold" /> 1 Threadneedle Street, London EC2R 8AH</div>
              <div className="flex items-center gap-2"><Mail size={14} className="text-gold" /> concierge@crownbridgepro.com</div>
              <div className="flex items-center gap-2"><Phone size={14} className="text-gold" /> +44 20 7946 0000</div>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-bold tracking-[0.2em] text-gold mb-5">BANKING</h4>
            <ul className="space-y-3 text-sm text-cream/70">
              <li><Link to="/signup" className="hover:text-gold">Open Account</Link></li>
              <li><Link to="/wealth" className="hover:text-gold">Wealth Management</Link></li>
              <li><Link to="/cards" className="hover:text-gold">Private Cards</Link></li>
              <li><Link to="/transfers" className="hover:text-gold">Global Transfers</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold tracking-[0.2em] text-gold mb-5">COMPANY</h4>
            <ul className="space-y-3 text-sm text-cream/70">
              <li><Link to="/about" className="hover:text-gold">About Us</Link></li>
              <li><Link to="/contact" className="hover:text-gold">Contact</Link></li>
              <li><Link to="/help" className="hover:text-gold">Help Center</Link></li>
              <li><Link to="/careers" className="hover:text-gold">Careers</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold tracking-[0.2em] text-gold mb-5">LEGAL</h4>
            <ul className="space-y-3 text-sm text-cream/70">
              <li><Link to="/privacy" className="hover:text-gold">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-gold">Terms of Service</Link></li>
              <li><Link to="/cookies" className="hover:text-gold">Cookie Policy</Link></li>
              <li><Link to="/compliance" className="hover:text-gold">Compliance</Link></li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-cream/50">
          <div>© {new Date().getFullYear()} CrownBridgePro. All rights reserved.</div>
          <div className="flex items-center gap-4">
            <span>Authorised by the FCA · Reg. No. 814729</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
