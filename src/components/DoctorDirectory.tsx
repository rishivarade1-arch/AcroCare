/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import { useState, useMemo } from 'react';
import { 
  Filter, Search, Grid, Star, MapPin, Building2, CalendarDays, DollarSign, 
  Trash2, SlidersHorizontal, ArrowUpDown, ChevronRight, X 
} from 'lucide-react';
import { Doctor, Hospital } from '../types';

interface DoctorDirectoryProps {
  doctors: Doctor[];
  hospitals: Hospital[];
  selectedFilter: { specialty?: string; location?: string; keyword?: string };
  onClearHeroFilter: () => void;
  onBookDoctor: (doctorId: string) => void;
}

export default function DoctorDirectory({ 
  doctors, 
  hospitals, 
  selectedFilter, 
  onClearHeroFilter, 
  onBookDoctor 
}: DoctorDirectoryProps) {
  
  // Search state
  const [searchTerm, setSearchTerm] = useState(selectedFilter.keyword || '');
  const [selectedSpecialty, setSelectedSpecialty] = useState(selectedFilter.specialty || 'All');
  const [selectedLocation, setSelectedLocation] = useState(selectedFilter.location || 'All');
  const [selectedExperience, setSelectedExperience] = useState<string>('All'); // 'All', '5+', '10+', '15+'
  const [selectedDay, setSelectedDay] = useState<string>('All'); // 'All', 'Monday', 'Tuesday', etc.
  const [selectedHospital, setSelectedHospital] = useState<string>('All');
  const [sortBy, setSortBy] = useState<string>('rating-desc'); // 'rating-desc', 'experience-desc', 'fee-asc', 'fee-desc'
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // Clear any existing filters passed from Hero search
  const handleResetFilters = () => {
    setSearchTerm('');
    setSelectedSpecialty('All');
    setSelectedLocation('All');
    setSelectedExperience('All');
    setSelectedDay('All');
    setSelectedHospital('All');
    setSortBy('rating-desc');
    onClearHeroFilter();
  };

  // Extract unique elements for dropdown filters
  const SpecialtiesList = useMemo(() => {
    return ['All', ...Array.from(new Set(doctors.map(d => d.specialty)))];
  }, [doctors]);

  const LocationsList = useMemo(() => {
    return ['All', ...Array.from(new Set(hospitals.map(h => h.city)))];
  }, [hospitals]);

  const WeekdaysList = ['All', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

  // Filtered Doctors list
  const filteredDoctors = useMemo(() => {
    return doctors.filter(doc => {
      // 1. Text Search matching name or qualification
      const matchesSearch = doc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            doc.qualification.toLowerCase().includes(searchTerm.toLowerCase());

      // 2. Specialty Filter
      const matchesSpecialty = selectedSpecialty === 'All' || doc.specialty === selectedSpecialty;

      // 3. Location / City Filter
      const matchesLocation = selectedLocation === 'All' || doc.location.includes(selectedLocation);

      // 4. Experience Filter
      let matchesExperience = true;
      if (selectedExperience === '5+') {
        matchesExperience = doc.experience >= 5;
      } else if (selectedExperience === '10+') {
        matchesExperience = doc.experience >= 10;
      } else if (selectedExperience === '15+') {
        matchesExperience = doc.experience >= 15;
      }

      // 5. Weekday Availability Filter
      const matchesDay = selectedDay === 'All' || doc.availability.includes(selectedDay);

      // 6. Hospital Affiliation Filter
      const matchesHospital = selectedHospital === 'All' || doc.hospitalId === selectedHospital;

      return matchesSearch && matchesSpecialty && matchesLocation && matchesExperience && matchesDay && matchesHospital;
    }).sort((a, b) => {
      // Sorted outcomes
      if (sortBy === 'rating-desc') return b.rating - a.rating;
      if (sortBy === 'experience-desc') return b.experience - a.experience;
      if (sortBy === 'fee-asc') return a.consultationFee - b.consultationFee;
      if (sortBy === 'fee-desc') return b.consultationFee - a.consultationFee;
      return 0;
    });
  }, [doctors, searchTerm, selectedSpecialty, selectedLocation, selectedExperience, selectedDay, selectedHospital, sortBy]);

  return (
    <div className="space-y-6 animate-fadeIn pb-16 text-left">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between border-b border-slate-100 pb-5 gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-slate-950 tracking-tight">
            Doctors & Specialist Directory
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Search certified medical board consultants and filter by schedule availability.
          </p>
        </div>

        {/* Global Statistics ticker on Directory page */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="px-3.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-600">
            Registry Count: <span className="font-mono text-indigo-600 font-bold">{filteredDoctors.length}</span> Doctors Matching
          </div>
          <button
            onClick={handleResetFilters}
            className="flex items-center gap-1.5 px-3 py-1.5 hover:bg-slate-100 border border-slate-200/80 hover:border-slate-300 rounded-lg text-xs font-semibold text-slate-600 transition-all cursor-pointer"
          >
            <Trash2 className="w-4 h-4 text-slate-400" />
            <span>Reset Directory</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Filters Sidebar on left, Cards on right */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
        {/* DESKTOP FILTER ASSEMBLY */}
        <aside className="hidden lg:block bg-white border border-slate-200 rounded-2xl p-5 space-y-6 shadow-xs sticky top-24">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <h3 className="font-display font-bold text-slate-900 flex items-center gap-2">
              <Filter className="w-4 h-4 text-teal-600" />
              <span>Core Filters</span>
            </h3>
            <span className="text-[10px] font-mono font-bold bg-slate-100 px-2 py-0.5 rounded text-slate-500">
              NATIONAL BOARD
            </span>
          </div>

          <div className="space-y-4 text-sm divide-y divide-slate-100">
            {/* 1. Name query */}
            <div className="space-y-1.5 pt-0">
              <label className="text-xs font-bold text-slate-700 block">Doctor / Keyword Search</label>
              <div className="relative">
                <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="E.g., Dr. Sarah..."
                  className="w-full text-xs font-medium pl-9 pr-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 bg-slate-50/50"
                />
              </div>
            </div>

            {/* 2. Medical Specialty */}
            <div className="space-y-1.5 pt-4">
              <label className="text-xs font-bold text-slate-700 block">Medical Specialty</label>
              <select
                value={selectedSpecialty}
                onChange={(e) => setSelectedSpecialty(e.target.value)}
                className="w-full text-xs font-semibold bg-slate-50/50 border border-slate-200 rounded-lg p-2 focus:outline-none focus:border-indigo-500"
              >
                {SpecialtiesList.map((spec) => (
                  <option key={spec} value={spec}>{spec === 'All' ? '💡 All Specialties' : spec}</option>
                ))}
              </select>
            </div>

            {/* 3. Patient Rating / Sort By */}
            <div className="space-y-1.5 pt-4">
              <label className="text-xs font-bold text-slate-700 block">Sort Registry</label>
              <div className="relative">
                <ArrowUpDown className="absolute right-3 top-2.5 w-4 h-4 text-slate-400 pointer-events-none" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full text-xs font-semibold bg-slate-50/50 border border-slate-200 rounded-lg p-2 pr-8 focus:outline-none focus:border-indigo-500 appearance-none pointer-events-auto"
                >
                  <option value="rating-desc">⭐ Top Rated (Highest First)</option>
                  <option value="experience-desc">🎓 Clinician Seniority (Years)</option>
                  <option value="fee-asc">💵 Budget Consultation Fee</option>
                  <option value="fee-desc">💎 Premium Diagnostic Fee</option>
                </select>
              </div>
            </div>

            {/* 4. Location Selector */}
            <div className="space-y-1.5 pt-4">
              <label className="text-xs font-bold text-slate-700 block">City / Metro Location</label>
              <select
                value={selectedLocation}
                onChange={(e) => setSelectedLocation(e.target.value)}
                className="w-full text-xs font-semibold bg-slate-50/50 border border-slate-200 rounded-lg p-2 focus:outline-none focus:border-indigo-500"
              >
                {LocationsList.map((loc) => (
                  <option key={loc} value={loc}>{loc === 'All' ? '🌍 Nationwide/All' : `📍 ${loc}`}</option>
                ))}
              </select>
            </div>

            {/* 5. Hospital Facility Affiliation */}
            <div className="space-y-1.5 pt-4">
              <label className="text-xs font-bold text-slate-700 block">Specific Hospital Hub</label>
              <select
                value={selectedHospital}
                onChange={(e) => setSelectedHospital(e.target.value)}
                className="w-full text-xs font-semibold bg-slate-50/50 border border-slate-200 rounded-lg p-2 focus:outline-none focus:border-indigo-500"
              >
                <option value="All">🏥 All Hospitals</option>
                {hospitals.map((hosp) => (
                  <option key={hosp.id} value={hosp.id}>{hosp.name}</option>
                ))}
              </select>
            </div>

            {/* 6. Minimum Experience */}
            <div className="space-y-2 pt-4">
              <label className="text-xs font-bold text-slate-700 block">Board Experience (Years)</label>
              <div className="grid grid-cols-2 gap-1.5">
                {[
                  { id: 'All', label: 'Any Exp' },
                  { id: '5+', label: '5+ Years' },
                  { id: '10+', label: '10+ Years' },
                  { id: '15+', label: '15+ Years' }
                ].map((exp) => (
                  <button
                    key={exp.id}
                    onClick={() => setSelectedExperience(exp.id)}
                    className={`p-1.5 rounded-lg text-xs font-semibold text-center border transition-all ${
                      selectedExperience === exp.id
                        ? 'bg-indigo-600 border-indigo-600 text-white shadow-xs font-bold'
                        : 'border-slate-200 hover:border-slate-300 bg-white text-slate-600 hover:text-slate-800'
                    }`}
                  >
                    {exp.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 7. Weekday Availability filter */}
            <div className="space-y-1.5 pt-4">
              <label className="text-xs font-bold text-slate-700 block text-left">Weekday Availability</label>
              <select
                value={selectedDay}
                onChange={(e) => setSelectedDay(e.target.value)}
                className="w-full text-xs font-semibold bg-slate-50/50 border border-slate-200 rounded-lg p-2 focus:outline-none focus:border-indigo-500"
              >
                {WeekdaysList.map((day) => (
                  <option key={day} value={day}>{day === 'All' ? '📅 Any Available Day' : day}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="pt-2">
            <button
              onClick={handleResetFilters}
              className="w-full py-2 border border-rose-100 hover:border-rose-200 text-xs font-bold text-rose-600 bg-rose-50/20 hover:bg-rose-50 rounded-xl transition-all flex items-center justify-center gap-1 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Reset Filters</span>
            </button>
          </div>
        </aside>

        {/* MAIN RESULTS DIRECTORY CARD STREAM */}
        <div className="lg:col-span-3 space-y-5">
          {/* Mobile Filter Toggle Header */}
          <div className="flex lg:hidden items-center justify-between bg-slate-50 border border-slate-200 rounded-xl p-3">
            <span className="text-xs font-semibold text-slate-600">Filters & Sorting Options</span>
            <button
              onClick={() => setShowMobileFilters(true)}
              className="flex items-center gap-1 bg-indigo-600 font-semibold text-xs text-white px-3.5 py-1.5 rounded-lg hover:bg-indigo-700 transition"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Modify Filters ({filteredDoctors.length} listed)</span>
            </button>
          </div>

          {/* List matching results cards */}
          {filteredDoctors.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredDoctors.map((doc) => (
                <div
                  key={doc.id}
                  className="bg-white border border-slate-180 rounded-2xl p-5 shadow-xs hover:shadow-lg hover:-translate-y-0.5 transition-all flex flex-col justify-between text-left group"
                >
                  <div className="space-y-4">
                    {/* Upper card section: Photo, specialty and status */}
                    <div className="flex gap-4 items-start">
                      <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-slate-100 shrink-0 border border-slate-100 group-hover:border-indigo-300 transition-colors">
                        <img
                          src={doc.imageUrl}
                          alt={doc.name}
                          className="w-full h-full object-cover group-hover:scale-103 transition-transform"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <div className="space-y-1 text-left min-w-0">
                        <div className="flex flex-wrap gap-1">
                          <span className="text-[9px] font-mono font-bold bg-indigo-50 border border-indigo-200/50 text-indigo-700 rounded px-1.5 py-0.5 uppercase tracking-wide">
                            {doc.specialty}
                          </span>
                          <span className="text-[9px] font-mono font-bold bg-slate-50 border border-slate-200 text-slate-600 rounded px-1.5 py-0.5">
                            {doc.experience} Yrs Exp
                          </span>
                        </div>
                        <h3 className="font-display font-extrabold text-slate-900 group-hover:text-indigo-600 transition-colors text-sm sm:text-base leading-tight truncate">
                          {doc.name}
                        </h3>
                        <p className="text-[11px] text-slate-500 font-medium leading-relaxed font-sans line-clamp-1">
                          {doc.qualification}
                        </p>
                      </div>
                    </div>

                    {/* Middle section key identifiers */}
                    <div className="space-y-2.5 pt-1.5 border-t border-slate-50">
                      <div className="flex items-center gap-2 text-xs text-slate-600">
                        <Building2 className="w-4 h-4 text-teal-500 shrink-0" />
                        <span className="font-medium truncate">{doc.hospitalName}</span>
                      </div>

                      <div className="flex items-center gap-2 text-xs text-slate-600">
                        <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                        <span className="font-mono text-[11px] grayscale opacity-80">{doc.location}</span>
                      </div>

                      {/* Display days slot badge */}
                      <div className="flex items-start gap-2 text-xs text-slate-500 pt-1">
                        <CalendarDays className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                        <div className="flex flex-wrap gap-1">
                          {doc.availability.map((day, dIdx) => (
                            <span key={dIdx} className="text-[9px] font-bold bg-rose-50 text-rose-700 border border-rose-100 px-1.5 rounded-md">
                              {day.substring(0, 3)}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Pricing and booking section */}
                  <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between">
                    <div>
                      <p className="text-[10px] text-slate-400 uppercase tracking-wider font-mono font-bold">Consultation Fee</p>
                      <div className="flex items-baseline text-slate-900">
                        <span className="text-xs font-mono font-bold text-slate-500">$</span>
                        <span className="text-lg font-mono font-bold text-teal-600">{doc.consultationFee}</span>
                      </div>
                    </div>

                    <button
                      onClick={() => onBookDoctor(doc.id)}
                      className="bg-indigo-600 hover:bg-slate-900 text-white font-bold text-xs px-4.5 py-2.5 rounded-xl transition-all flex items-center gap-1 shadow-md shadow-indigo-600/5 hover:-translate-y-0.2 cursor-pointer"
                    >
                      <span>Schedule Visit</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-4">
              <div className="w-16 h-16 bg-slate-50 border border-slate-100 text-slate-400 rounded-2xl flex items-center justify-center mx-auto shadow-inner">
                <SlidersHorizontal className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h4 className="font-display font-bold text-lg text-slate-900 text-center">No Matching Clinicians Registered</h4>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  We currently don't have clinicians registered under this specific filter subset. Try broadening your keywords or resetting all parameters.
                </p>
              </div>
              <button
                onClick={handleResetFilters}
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs px-4.5 py-2 rounded-lg transition"
              >
                Reset Filter Settings
              </button>
            </div>
          )}
        </div>
      </div>

      {/* MOBILE COLLAPSED FILTER DIALOG TRAY */}
      {showMobileFilters && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex justify-end animate-fadeIn">
          <div className="bg-white w-full max-w-sm h-full overflow-y-auto p-6 space-y-6 flex flex-col justify-between animate-slideLeft">
            <div className="space-y-6 text-left">
              <div className="flex items-center justify-between border-b border-slate-150 pb-3">
                <h3 className="font-display font-medium text-slate-950 flex items-center gap-2 text-base">
                  <Filter className="w-5 h-5 text-indigo-600" />
                  <span>Interactive Search Filters</span>
                </h3>
                <button
                  onClick={() => setShowMobileFilters(false)}
                  className="p-1 px-1.5 border border-slate-200 rounded-md hover:bg-slate-100"
                >
                  <X className="w-4 h-4 text-slate-500" />
                </button>
              </div>

              <div className="space-y-4 divide-y divide-slate-100 text-sm">
                {/* 1. Name query */}
                <div className="space-y-1.5 pt-0">
                  <label className="text-xs font-bold text-slate-700 block">Doctor / School keyword</label>
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search doctor names..."
                    className="w-full text-xs font-semibold bg-slate-50 border border-slate-200 rounded-lg p-2 focus:outline-none"
                  />
                </div>

                {/* 2. Medical Specialty */}
                <div className="space-y-1.5 pt-3">
                  <label className="text-xs font-bold text-slate-700 block">Medical Specialty</label>
                  <select
                    value={selectedSpecialty}
                    onChange={(e) => setSelectedSpecialty(e.target.value)}
                    className="w-full text-xs font-semibold bg-slate-50 border border-slate-200 rounded-lg p-2 focus:outline-none"
                  >
                    {SpecialtiesList.map((spec) => (
                      <option key={spec} value={spec}>{spec}</option>
                    ))}
                  </select>
                </div>

                {/* 3. Location Selector */}
                <div className="space-y-1.5 pt-3">
                  <label className="text-xs font-bold text-slate-700 block">City Locality</label>
                  <select
                    value={selectedLocation}
                    onChange={(e) => setSelectedLocation(e.target.value)}
                    className="w-full text-xs font-semibold bg-slate-50 border border-slate-200 rounded-lg p-2 focus:outline-none"
                  >
                    {LocationsList.map((loc) => (
                      <option key={loc} value={loc}>{loc}</option>
                    ))}
                  </select>
                </div>

                {/* 4. Minimum Experience */}
                <div className="space-y-2 pt-3">
                  <label className="text-xs font-bold text-slate-700 block">Seniority</label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {[
                      { id: 'All', label: 'Any Exp' },
                      { id: '5+', label: '5+ Years' },
                      { id: '10+', label: '10+ Years' },
                      { id: '15+', label: '15+ Years' }
                    ].map((exp) => (
                      <button
                        key={exp.id}
                        onClick={() => setSelectedExperience(exp.id)}
                        className={`p-1.5 rounded-lg text-xs font-semibold text-center border transition-all ${
                          selectedExperience === exp.id
                            ? 'bg-indigo-600 border-indigo-600 text-white shadow-xs font-bold'
                            : 'border-slate-200 bg-white text-slate-600'
                        }`}
                      >
                        {exp.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 5. Weekday Availability filter */}
                <div className="space-y-1.5 pt-3">
                  <label className="text-xs font-bold text-slate-700 block">Weekday Availability</label>
                  <select
                    value={selectedDay}
                    onChange={(e) => setSelectedDay(e.target.value)}
                    className="w-full text-xs font-semibold bg-slate-50 border border-slate-200 rounded-lg p-2 focus:outline-none"
                  >
                    {WeekdaysList.map((day) => (
                      <option key={day} value={day}>{day}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="pt-6 space-y-2">
              <button
                onClick={() => setShowMobileFilters(false)}
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition"
              >
                Apply Filters & Close
              </button>
              <button
                onClick={() => {
                  handleResetFilters();
                  setShowMobileFilters(false);
                }}
                className="w-full py-2 border border-slate-200 text-slate-600 text-xs font-semibold rounded-xl hover:bg-slate-50 transition"
              >
                Clear All Fields
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
