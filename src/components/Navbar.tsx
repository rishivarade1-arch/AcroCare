/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Activity, Menu, X, User, LogOut, FileText, CheckCircle, Sparkles } from 'lucide-react';
import { UserSession } from '../types';

interface NavbarProps {
  currentTab: string;
  onNavigate: (tab: string) => void;
  userSession: UserSession | null;
  onLogout: () => void;
  pendingCount: number;
}

export default function Navbar({ currentTab, onNavigate, userSession, onLogout, pendingCount }: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false);

  const navItems = [
    { id: 'home', label: 'Home' },
    { id: 'directory', label: 'Doctors & Directory' },
    { id: 'booking', label: 'Book Appointment' },
    { id: 'ai_hub', label: 'Acrocare AI Hub' },
    { id: 'about', label: 'About Us' },
  ];

  return (
    <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-150 transition-all shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo & Platform Name */}
          <div className="flex items-center">
            <button
              onClick={() => { onNavigate('home'); setIsOpen(false); }}
              className="flex items-center gap-2.5 transition-opacity hover:opacity-90 focus:outline-none cursor-pointer"
            >
              <div className="p-2 bg-gradient-to-tr from-teal-500 to-indigo-600 text-white rounded-xl shadow-md shadow-teal-500/10">
                <Activity className="w-5 h-5" />
              </div>
              <div className="text-left">
                <span className="font-display text-lg font-bold bg-gradient-to-r from-slate-900 via-indigo-950 to-teal-900 bg-clip-text text-transparent tracking-tight block">
                  Acrocare
                </span>
                <span className="text-[10px] font-mono text-slate-500 block -mt-1 tracking-wider uppercase font-semibold">
                  National Directory
                </span>
              </div>
            </button>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200 cursor-pointer flex items-center gap-1.5 ${
                  currentTab === item.id
                    ? 'bg-slate-100 text-slate-900 font-bold'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                {item.id === 'ai_hub' && <Sparkles className="w-4 h-4 text-indigo-600 animate-pulse" />}
                <span>{item.label}</span>
                {item.id === 'booking' && pendingCount > 0 && (
                  <span className="ml-1.5 px-1.5 py-0.5 text-[10px] font-mono font-bold bg-amber-500 text-white rounded-full animate-bounce">
                    {pendingCount}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* User profile action state / Portal Quick Entry */}
          <div className="hidden md:flex items-center gap-3">
            {userSession ? (
              <div className="flex items-center gap-3.5 pl-3 border-l border-slate-200">
                <button
                  onClick={() => onNavigate('auth')}
                  className="flex items-center gap-2 cursor-pointer text-left focus:outline-none"
                >
                  <div className="w-8 h-8 rounded-full bg-indigo-50 border border-indigo-200 hover:border-indigo-400 flex items-center justify-center text-indigo-600 font-display font-bold text-sm tracking-tighter">
                    {userSession.name.charAt(0)}
                  </div>
                  <div className="hidden lg:block">
                    <p className="text-xs font-semibold text-slate-900 leading-none">
                      {userSession.name}
                    </p>
                    <span className="text-[10px] font-mono bg-teal-50 text-teal-700 border border-teal-200 rounded-md px-1 py-0.2 mt-0.5 font-bold block w-fit">
                      {userSession.role}
                    </span>
                  </div>
                </button>
                <button
                  onClick={onLogout}
                  title="Logout Session"
                  className="p-1 px-2.5 py-1.5 border border-slate-200 rounded-lg hover:bg-slate-50 text-slate-500 hover:text-rose-600 transition-colors cursor-pointer text-xs flex items-center gap-1 font-medium"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Exit</span>
                </button>
              </div>
            ) : (
              <button
                onClick={() => onNavigate('auth')}
                className={`py-2 px-4.5 text-xs font-semibold rounded-lg transition-all flex items-center gap-2 cursor-pointer border ${
                  currentTab === 'auth'
                    ? 'bg-rose-50 border-rose-200 text-rose-700 font-bold'
                    : 'bg-indigo-600 hover:bg-indigo-700 text-white border-transparent hover:shadow-md hover:shadow-indigo-500/10'
                }`}
              >
                <User className="w-4 h-4" />
                <span>Portal Sign In</span>
              </button>
            )}
          </div>

          {/* Responsive Mobile Toggle Button */}
          <div className="md:hidden flex items-center gap-2">
            {pendingCount > 0 && currentTab !== 'booking' && (
              <span className="px-2 py-0.5 text-xs font-mono font-bold bg-amber-500 text-white rounded-full">
                {pendingCount}
              </span>
            )}
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 focus:outline-none transition-colors"
              aria-label="Toggle Navigation Tray"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Expanded Mobile Navigation Slide-Down */}
      {isOpen && (
        <div className="md:hidden border-t border-slate-100 bg-white shadow-lg py-3 px-4 space-y-2 animate-fadeIn">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                onNavigate(item.id);
                setIsOpen(false);
              }}
              className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors block ${
                currentTab === item.id
                  ? 'bg-gradient-to-r from-indigo-50 to-teal-50/50 text-indigo-900 border-l-4 border-indigo-600 font-bold'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <div className="flex justify-between items-center">
                <span>{item.label}</span>
                {item.id === 'booking' && pendingCount > 0 && (
                  <span className="px-2 py-0.5 text-xs font-mono font-bold bg-amber-500 text-white rounded-full">
                    {pendingCount}
                  </span>
                )}
              </div>
            </button>
          ))}

          <div className="pt-3.5 border-t border-slate-100 flex flex-col gap-2">
            {userSession ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3 px-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-500 to-teal-400 text-white flex items-center justify-center font-display font-medium text-lg">
                    {userSession.name.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900 leading-tight">{userSession.name}</p>
                    <p className="text-[10px] font-mono text-indigo-600 uppercase font-semibold">{userSession.role} Profile</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => { onNavigate('auth'); setIsOpen(false); }}
                    className="w-full text-center py-2 border border-slate-200 rounded-lg text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 block"
                  >
                    Manage Portal
                  </button>
                  <button
                    onClick={() => { onLogout(); setIsOpen(false); }}
                    className="w-full text-center py-2 border border-rose-100 rounded-lg text-xs font-medium text-rose-600 bg-rose-50/50 hover:bg-rose-50 block"
                  >
                    Sign Out
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => {
                  onNavigate('auth');
                  setIsOpen(false);
                }}
                className="w-full text-center py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-semibold transition-all hover:shadow-md cursor-pointer block"
              >
                Portal Sign In
              </button>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
