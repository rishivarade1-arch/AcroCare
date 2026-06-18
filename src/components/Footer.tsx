/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Phone, Heart, Activity, ShieldCheck, Mail, MapPin } from 'lucide-react';

interface FooterProps {
  onNavigate: (tab: string) => void;
}

export default function Footer({ onNavigate }: FooterProps) {
  return (
    <footer id="footer-section" className="bg-slate-900 text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          {/* Brand Column */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-teal-500/10 text-teal-400 rounded-lg border border-teal-500/20">
                <Activity className="w-6 h-6 animate-pulse" />
              </div>
              <span className="font-display text-xl font-bold text-white tracking-tight">Acrocare</span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              Serving citizens across 50 states with immediate hospital discovery, real-time doctor availability coordination, and verified digital booking tools.
            </p>
            <div className="flex items-center gap-2 text-xs text-teal-400 border border-teal-500/20 bg-teal-500/5 px-3 py-2 rounded-lg w-fit">
              <ShieldCheck className="w-4 h-4" />
              <span>HIPAA Compliant & Secure Cryptography</span>
            </div>
          </div>

          {/* Quick Links Column */}
          <div className="space-y-4">
            <h3 className="font-display font-semibold text-white tracking-wide">Quick Navigations</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button 
                  onClick={() => onNavigate('home')} 
                  className="hover:text-teal-400 transition-colors text-left focus:outline-none"
                >
                  Home Portal
                </button>
              </li>
              <li>
                <button 
                  onClick={() => onNavigate('directory')} 
                  className="hover:text-teal-400 transition-colors text-left focus:outline-none"
                >
                  Doctors & Specialties Directory
                </button>
              </li>
              <li>
                <button 
                  onClick={() => onNavigate('booking')} 
                  className="hover:text-teal-400 transition-colors text-left focus:outline-none"
                >
                  Book Appointment Now
                </button>
              </li>
              <li>
                <button 
                  onClick={() => onNavigate('auth')} 
                  className="hover:text-teal-400 transition-colors text-left focus:outline-none"
                >
                  Multi-Role Auth Portal
                </button>
              </li>
              <li>
                <button 
                  onClick={() => onNavigate('about')} 
                  className="hover:text-teal-400 transition-colors text-left focus:outline-none"
                >
                  Our Mission & About Us
                </button>
              </li>
            </ul>
          </div>

          {/* Support Line */}
          <div className="space-y-4">
            <h3 className="font-display font-semibold text-white tracking-wide">National Medical Helplines</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                <div>
                  <p className="text-white font-medium text-xs">24/7 Red Alert Ambulance</p>
                  <a href="tel:911" className="text-rose-400 hover:underline font-mono text-sm font-bold">911 (Toll-Free)</a>
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-orange-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-slate-400 text-xs">National Poison Control</p>
                  <a href="tel:18002221222" className="text-orange-300 hover:underline font-mono text-xs">1-800-222-1222</a>
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-slate-400 text-xs">Acrocare Support desk</p>
                  <a href="tel:+18005550100" className="text-emerald-300 hover:underline font-mono text-xs">+1 (800) 555-0100</a>
                </div>
              </li>
            </ul>
          </div>

          {/* Contact Details */}
          <div className="space-y-4">
            <h3 className="font-display font-semibold text-white tracking-wide">Administrative Office</h3>
            <ul className="space-y-3 text-sm text-slate-400">
              <li className="flex gap-2">
                <MapPin className="w-4 h-4 text-teal-400 shrink-0 mt-1" />
                <span>Suite 900, Health Science Way, Seattle, WA 98101</span>
              </li>
              <li className="flex gap-2">
                <Mail className="w-4 h-4 text-teal-400 shrink-0 mt-1" />
                <a href="mailto:registry@acrocare.org" className="hover:text-teal-400 transition-colors">registry@acrocare.org</a>
              </li>
            </ul>
            <div className="pt-2">
              <p className="text-xs text-slate-500 font-mono">
                Acrocare Service v2.4.0 (Node/React 19 Container Deployment)
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Banner */}
        <div className="pt-8 border-t border-slate-800 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} Acrocare Hospital Directory. All rights reserved.</p>
          <div className="flex gap-6">
            <a href="#" onClick={(e) => e.preventDefault()} className="hover:text-slate-300 transition-colors">Privacy Charter</a>
            <a href="#" onClick={(e) => e.preventDefault()} className="hover:text-slate-300 transition-colors">Terms of Care</a>
            <a href="#" onClick={(e) => e.preventDefault()} className="hover:text-slate-300 transition-colors">Provider SLA</a>
          </div>
          <div className="flex items-center gap-1.5 text-slate-600">
            <span>Designed with</span>
            <Heart className="w-3.5 h-3.5 text-rose-600 fill-rose-600" />
            <span>for Citizens Nationwide</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
