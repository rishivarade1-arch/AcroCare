/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Search, ShieldAlert, Award, ChevronRight, Stethoscope, Clock, ShieldCheck, 
  MapPin, HeartPulse, Sparkles, Star, ArrowUpRight, Flame, BookOpen 
} from 'lucide-react';
import { Hospital, Doctor } from '../types';

interface HeroProps {
  hospitals: Hospital[];
  doctors: Doctor[];
  onSearchSelect: (filter: { specialty?: string; location?: string; keyword?: string }) => void;
  onNavigate: (tab: string) => void;
  onQuickBook: (doctorId: string) => void;
}

export default function Hero({ hospitals, doctors, onSearchSelect, onNavigate, onQuickBook }: HeroProps) {
  const [searchValue, setSearchValue] = useState('');
  const [activeSearchCategory, setActiveSearchCategory] = useState<'All' | 'Specialty' | 'City' | 'Hospital'>('All');
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Dynamic lists derived for suggestions
  const specialties = useMemo(() => Array.from(new Set(doctors.map(d => d.specialty))), [doctors]);
  const cities = useMemo(() => Array.from(new Set(hospitals.map(h => h.city))), [hospitals]);

  // Comprehensive filter suggestions based on query input
  const suggestions = useMemo(() => {
    if (!searchValue.trim()) return [];
    const query = searchValue.toLowerCase();
    const result: Array<{ type: 'Specialty' | 'City' | 'Hospital'; value: string; detail?: string; rawId?: string }> = [];

    if (activeSearchCategory === 'All' || activeSearchCategory === 'Specialty') {
      specialties.forEach(spec => {
        if (spec.toLowerCase().includes(query)) {
          result.push({ type: 'Specialty', value: spec, detail: 'Medical Specialty Field' });
        }
      });
    }

    if (activeSearchCategory === 'All' || activeSearchCategory === 'City') {
      cities.forEach(city => {
        if (city.toLowerCase().includes(query)) {
          result.push({ type: 'City', value: city, detail: 'Location / Area' });
        }
      });
    }

    if (activeSearchCategory === 'All' || activeSearchCategory === 'Hospital') {
      hospitals.forEach(hosp => {
        if (hosp.name.toLowerCase().includes(query) || hosp.type.toLowerCase().includes(query)) {
          result.push({ type: 'Hospital', value: hosp.name, detail: `${hosp.type} Hospital in ${hosp.city}`, rawId: hosp.id });
        }
      });
    }

    return result.slice(0, 6);
  }, [searchValue, activeSearchCategory, specialties, cities, hospitals]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchValue.trim()) return;

    // Direct search by text input keyword
    onSearchSelect({ keyword: searchValue });
    onNavigate('directory');
  };

  const selectSuggestion = (type: 'Specialty' | 'City' | 'Hospital', value: string) => {
    setSearchValue(value);
    setShowSuggestions(false);
    if (type === 'Specialty') {
      onSearchSelect({ specialty: value });
    } else if (type === 'City') {
      onSearchSelect({ location: value });
    } else if (type === 'Hospital') {
      onSearchSelect({ keyword: value });
    }
    onNavigate('directory');
  };

  const healthArticles = [
    {
      title: 'Understanding Cardiac Risk Indicators & Everyday Prevention',
      desc: 'Cardiovascular screening is imperative past age 30. Learn the subtle markers that shouldn’t be overlooked.',
      image: 'https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&q=80&w=300',
      tag: 'Cardiology',
      readTime: '4 min read',
      author: 'Clinical Research Board'
    },
    {
      title: 'The Critical Checklist for Summer Pediatric Allergies',
      desc: 'Differentiating seasonal cold triggers from environmental allergen flareups in infants and children.',
      image: 'https://images.unsplash.com/photo-1551076805-e1869033e561?auto=format&fit=crop&q=80&w=300',
      tag: 'Pediatrics',
      readTime: '6 min read',
      author: 'Child Health Council'
    },
    {
      title: 'Advancements in Robotic Orthopedic Surgery Protocols',
      desc: 'How minimally invasive navigation systems are trimming joint replacement patient recovery cycles in half.',
      image: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&q=80&w=300',
      tag: 'Orthopedics',
      readTime: '5 min read',
      author: 'Surgical Association'
    }
  ];

  // Emergency contact dialog trigger helpers
  const triggerRedAlert = () => {
    alert(`[Acrocare Red Alert Mode Activated]\n\nDialing nationwide ambulance command center at: 911\nYour browser geolocation will be transmitted to the nearest first responder.\n\nHelpline: +1 (206) 555-0199`);
  };

  return (
    <div className="space-y-16 animate-fadeIn pb-16">
      {/* 1. HERO SECTION WITH PROMINENT SMART SEARCH */}
      <section id="hero-core-jumbotron" className="relative overflow-hidden bg-slate-900 text-white rounded-3xl mt-6 border border-slate-800 shadow-2xl">
        {/* Subtle Ambient Radial Gradients */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-10 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-6xl mx-auto px-6 py-12 md:py-20 lg:py-24 relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Hero Slogan & Subtext */}
          <div className="lg:col-span-7 space-y-6 text-left">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold tracking-wider text-teal-400 bg-teal-500/10 border border-teal-500/20 rounded-full">
              <Sparkles className="w-3.5 h-3.5" />
              <span>NATIONWIDE COORDINATED CLINICAL FLUIDITY</span>
            </div>
            
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-none text-white">
              Securing Quality <span className="bg-gradient-to-r from-teal-400 via-emerald-300 to-cyan-400 bg-clip-text text-transparent">Healthcare Connections</span> Nationwide.
            </h1>

            <p className="text-slate-300 text-base sm:text-lg leading-relaxed max-w-xl">
              Acrocare aggregates registered federal, state, and private clinical facilities. Instantly find top-rated specialists, verify credentials, and lock in appointments instantly.
            </p>

            {/* Smart Search Form */}
            <div className="relative max-w-2xl bg-white text-slate-900 rounded-2xl p-2 shadow-xl border border-slate-700/30">
              <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-2">
                <div className="flex-1 min-w-[200px] flex items-center px-3 gap-2.5">
                  <Search className="w-5 h-5 text-slate-400 shrink-0" />
                  <input
                    type="text"
                    value={searchValue}
                    onChange={(e) => {
                      setSearchValue(e.target.value);
                      setShowSuggestions(true);
                    }}
                    onFocus={() => setShowSuggestions(true)}
                    placeholder="Search specialty, city, or hospital name..."
                    className="w-full py-2.5 text-sm font-medium focus:outline-none placeholder-slate-400"
                  />
                </div>

                {/* Filter buttons on Hero search bar */}
                <div className="flex bg-slate-100 rounded-lg p-0.5 sm:self-center">
                  {(['All', 'Specialty', 'City'] as const).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setActiveSearchCategory(cat)}
                      className={`px-3 py-1.5 text-[11px] font-bold rounded-md transition-all ${
                        activeSearchCategory === cat 
                          ? 'bg-white text-slate-900 shadow-xs' 
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm px-6 py-3 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-md shadow-indigo-600/10"
                >
                  <Search className="w-4 h-4" />
                  <span>Locate</span>
                </button>
              </form>

              {/* Instant Suggestions Box */}
              {showSuggestions && searchValue.trim() && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden z-50 animate-slideUp">
                  <div className="p-2 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
                    <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider">Matched Resources ({suggestions.length})</span>
                    <button 
                      onClick={() => setShowSuggestions(false)} 
                      className="text-xs font-semibold text-rose-500 hover:underline"
                    >
                      Cancel
                    </button>
                  </div>
                  {suggestions.length > 0 ? (
                    <div className="divide-y divide-slate-100 max-h-60 overflow-y-auto scrollbar-thin">
                      {suggestions.map((sug, idx) => (
                        <button
                          key={idx}
                          onClick={() => selectSuggestion(sug.type, sug.value)}
                          className="w-full text-left px-4 py-3 hover:bg-slate-50 flex items-center justify-between transition-colors cursor-pointer group"
                        >
                          <div className="flex items-center gap-3">
                            <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${
                              sug.type === 'Specialty' ? 'bg-indigo-50 text-indigo-700 border border-indigo-100' :
                              sug.type === 'City' ? 'bg-amber-50 text-amber-700 border border-amber-100' :
                              'bg-emerald-50 text-emerald-700 border border-emerald-100'
                            }`}>
                              {sug.type}
                            </span>
                            <span className="text-xs font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors">
                              {sug.value}
                            </span>
                          </div>
                          <span className="text-[10px] text-slate-400 italic">
                            {sug.detail}
                          </span>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="p-4 text-center text-xs text-slate-400">
                      No matching registered hospitals, specialists, or cities found. Try checking spellings.
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Smart tags quick helpers */}
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span className="font-mono">Common:</span>
              {['Cardiology', 'Seattle', 'Pediatrics', 'New York'].map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    const isCity = item === 'Seattle' || item === 'New York';
                    selectSuggestion(isCity ? 'City' : 'Specialty', item);
                  }}
                  className="px-2.5 py-1 bg-slate-800/80 hover:bg-slate-800 border border-slate-700 hover:border-slate-500 rounded-md text-slate-300 transition-all font-medium cursor-pointer"
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          {/* Right Column: Mini Trust Dashboard Graphic */}
          <div className="lg:col-span-5 relative flex justify-center">
            <div className="bg-slate-800/60 border border-slate-700/60 rounded-2xl p-6 w-full max-w-sm space-y-5 shadow-2xl relative">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-emerald-400 rounded-full animate-ping" />
                  <span className="text-xs font-semibold text-emerald-400 font-mono">LIVE NATIONAL DATABASE</span>
                </div>
                <Award className="w-5 h-5 text-teal-400" />
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-slate-900/40 border border-slate-800 rounded-xl">
                  <div className="flex items-center gap-2">
                    <Stethoscope className="w-4 h-4 text-teal-400" />
                    <span className="text-xs font-medium text-slate-300">Active Board Doctors</span>
                  </div>
                  <span className="font-mono text-xs font-bold text-teal-300 bg-teal-950/40 border border-teal-900 px-2 py-0.5 rounded-md">85,290+</span>
                </div>

                <div className="flex items-center justify-between p-3 bg-slate-900/40 border border-slate-800 rounded-xl">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-indigo-400" />
                    <span className="text-xs font-medium text-slate-300">Registered Hospitals</span>
                  </div>
                  <span className="font-mono text-xs font-bold text-indigo-300 bg-indigo-950/40 border border-indigo-900 px-2 py-0.5 rounded-md">14,204+</span>
                </div>

                <div className="flex items-center justify-between p-3 bg-slate-900/40 border border-slate-800 rounded-xl">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-amber-400" />
                    <span className="text-xs font-medium text-slate-300">Completed Sessions</span>
                  </div>
                  <span className="font-mono text-xs font-bold text-amber-300 bg-amber-950/40 border border-amber-900 px-2 py-0.5 rounded-md">1.2M</span>
                </div>
              </div>

              {/* Short Trust banner */}
              <div className="pt-2 border-t border-slate-700 flex gap-2 items-center text-[11px] text-slate-400">
                <ShieldCheck className="w-4 h-4 text-teal-400 shrink-0" />
                <span>All listed personnel are verified by the Federal Department of Human Services.</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. DYNAMIC QUICK LINKS MODULE */}
      <section id="quick-links" className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Core Quick Link 1: Emergency Service Red Alert */}
        <div className="bg-rose-50 border border-rose-100 hover:border-rose-200 rounded-2xl p-6 transition-all shadow-xs group hover:shadow-md">
          <div className="flex justify-between items-start">
            <div className="p-3 bg-rose-500/10 text-rose-600 rounded-xl border border-rose-500/20">
              <ShieldAlert className="w-6 h-6 shrink-0 animate-bounce" />
            </div>
            <span className="text-[10px] font-mono font-bold bg-rose-500 text-white rounded-full px-2 py-0.5 tracking-wider uppercase">Emergency Hotline</span>
          </div>
          <div className="mt-5 space-y-2">
            <h3 className="font-display font-bold text-slate-900 text-lg group-hover:text-rose-700 transition-colors">Emergency Red Alert Services</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              If you or a loved one is experiencing signs of cardiac arrest, trauma, or respiratory distress, bypass the bookings and dial national response instantly.
            </p>
          </div>
          <button
            onClick={triggerRedAlert}
            className="mt-5 w-full bg-rose-500 hover:bg-rose-600 text-white font-semibold text-xs py-2.5 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-sm shadow-rose-500/10"
          >
            <span>Dial Active Responders</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Core Quick Link 2: Doctors & Directory Access */}
        <div className="bg-indigo-50 border border-indigo-100 hover:border-indigo-200 rounded-2xl p-6 transition-all shadow-xs group hover:shadow-md">
          <div className="flex justify-between items-start">
            <div className="p-3 bg-indigo-500/10 text-indigo-600 rounded-xl border border-indigo-500/20">
              <Stethoscope className="w-6 h-6 shrink-0" />
            </div>
            <span className="text-[10px] font-mono font-bold bg-indigo-500 text-white rounded-full px-2 py-0.5 tracking-wider uppercase">Browse Doctors</span>
          </div>
          <div className="mt-5 space-y-2">
            <h3 className="font-display font-bold text-slate-900 text-lg group-hover:text-indigo-700 transition-colors">Specialist Directory</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Browse profiles, medical boards, patient rating charts, and specific session timetables for certified pediatricians, cardiologists, and neurologists.
            </p>
          </div>
          <button
            onClick={() => {
              onSearchSelect({});
              onNavigate('directory');
            }}
            className="mt-5 w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs py-2.5 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-sm shadow-indigo-500/10"
          >
            <span>Launch Directory Screen</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Core Quick Link 3: Book Appointment Panel */}
        <div className="bg-teal-50 border border-teal-100 hover:border-teal-200 rounded-2xl p-6 transition-all shadow-xs group hover:shadow-md">
          <div className="flex justify-between items-start">
            <div className="p-3 bg-teal-500/10 text-teal-600 rounded-xl border border-teal-500/20">
              <Clock className="w-6 h-6 shrink-0" />
            </div>
            <span className="text-[10px] font-mono font-bold bg-teal-500 text-white rounded-full px-2 py-0.5 tracking-wider uppercase">Book Appointment</span>
          </div>
          <div className="mt-5 space-y-2">
            <h3 className="font-display font-bold text-slate-900 text-lg group-hover:text-teal-700 transition-colors">Interactive Booking Wizard</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Select your required hospital facility, lock down real-time active slots, type out symptoms, and generate a printable, secure entry slip in minutes.
            </p>
          </div>
          <button
            onClick={() => onNavigate('booking')}
            className="mt-5 w-full bg-teal-600 hover:bg-teal-700 text-white font-semibold text-xs py-2.5 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-sm shadow-teal-500/10"
          >
            <span>Open Scheduling Wizard</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </section>

      {/* 3. FEATURED HOSPITALS GRID */}
      <section id="featured-hospitals-section" className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="text-left space-y-1">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight">
              Featured Regional Medical Hubs
            </h2>
            <p className="text-sm text-slate-500">
              Top-rated state facilities coordinating with high-performance intensive care standards.
            </p>
          </div>
          <button
            onClick={() => {
              onSearchSelect({});
              onNavigate('directory');
            }}
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 transition-colors flex items-center gap-1 shrink-0 bg-indigo-50 border border-indigo-100 hover:border-indigo-200 px-3.5 py-2 rounded-lg"
          >
            <span>View All Affiliated Hospitals</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {hospitals.slice(0, 3).map((hosp) => (
            <div
              key={hosp.id}
              className="bg-white border border-slate-150 rounded-2xl overflow-hidden shadow-xs hover:shadow-lg hover:-translate-y-0.5 transition-all flex flex-col group"
            >
              <div className="relative h-48 overflow-hidden bg-slate-50">
                <img
                  src={hosp.imageUrl}
                  alt={hosp.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  referrerPolicy="no-referrer"
                />
                <span className={`absolute top-3 left-3 text-[10px] font-mono font-bold px-2 py-1 rounded-md text-white shadow-xs ${
                  hosp.type === 'Private' ? 'bg-indigo-600' :
                  hosp.type === 'Government' ? 'bg-teal-600' :
                  hosp.type === 'Specialty' ? 'bg-orange-600' : 'bg-fuchsia-600'
                }`}>
                  {hosp.type} Facility
                </span>
                <span className="absolute bottom-3 right-3 bg-slate-900/85 backdrop-blur-md text-white font-mono text-[10px] font-bold px-2 py-1 rounded-md flex items-center gap-1">
                  <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                  <span>{hosp.rating}</span>
                </span>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between text-left space-y-4">
                <div className="space-y-1.5">
                  <h3 className="font-display font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                    {hosp.name}
                  </h3>
                  <p className="text-xs text-slate-500 font-medium flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <span>{hosp.address}, {hosp.city}, {hosp.state}</span>
                  </p>
                </div>

                {/* Facilities Tags list */}
                <div className="flex flex-wrap gap-1">
                  {hosp.facilities.slice(0, 3).map((fac, idx) => (
                    <span key={idx} className="text-[10px] font-medium bg-slate-100 text-slate-600 rounded-md px-2 py-0.5 border border-slate-200/50">
                      {fac}
                    </span>
                  ))}
                  {hosp.facilities.length > 3 && (
                    <span className="text-[10px] font-medium bg-slate-50 text-slate-400 rounded-md px-2 py-0.5">
                      +{hosp.facilities.length - 3} more
                    </span>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs text-slate-400 font-mono">Contact: {hosp.phone}</span>
                  <button
                    onClick={() => {
                      onSearchSelect({ keyword: hosp.name });
                      onNavigate('directory');
                    }}
                    className="text-xs font-bold text-indigo-600 hover:underline flex items-center gap-0.5 cursor-pointer"
                  >
                    <span>Browse Staff</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. CLINICAL INSIGHTS & ARTICLES SECTION */}
      <section id="health-insights-section" className="space-y-6 pt-4">
        <div className="text-left space-y-1">
          <div className="flex items-center gap-2 text-indigo-600">
            <BookOpen className="w-5 h-5 shrink-0" />
            <span className="text-xs font-bold uppercase tracking-wider font-mono">Knowledge Corner</span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight">
            Recent Certified Health Advice
          </h2>
          <p className="text-sm text-slate-500">
            Articles authored exclusively by registered regional chief clinicians to nurture community awareness.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {healthArticles.map((art, idx) => (
            <div
              key={idx}
              className="bg-slate-50 border border-slate-200/60 rounded-2xl overflow-hidden p-4 hover:bg-slate-100/50 transition-colors flex flex-col justify-between text-left gap-4"
            >
              <div className="flex gap-4">
                <div className="w-20 h-20 rounded-xl overflow-hidden bg-slate-200 shrink-0">
                  <img src={art.image} alt={art.title} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] font-mono font-bold bg-teal-50 text-teal-700 border border-teal-200/50 rounded px-1.5 py-0.5">
                    {art.tag}
                  </span>
                  <h4 className="font-display font-bold text-xs sm:text-sm text-slate-900 leading-snug group-hover:text-indigo-600">
                    {art.title}
                  </h4>
                </div>
              </div>
              <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                {art.desc}
              </p>
              <div className="pt-2 border-t border-slate-200/60 flex justify-between items-center text-[10px] font-mono text-slate-400">
                <span>By {art.author}</span>
                <span>{art.readTime}</span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
