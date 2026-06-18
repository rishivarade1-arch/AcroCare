/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  User, CalendarDays, Clock, FileText, CheckCircle2, ChevronLeft, ChevronRight, 
  HelpCircle, AlertCircle, Sparkles, Phone, ShieldCheck, Printer, Download, MapPin, Search 
} from 'lucide-react';
import { Hospital, Doctor, Appointment, UserSession } from '../types';

interface BookingFormProps {
  doctors: Doctor[];
  hospitals: Hospital[];
  currentSession: UserSession | null;
  onBookingComplete: (newAppointment: Appointment) => void;
  preselectedDoctorId?: string | null;
  onClearPreselectedDoctor: () => void;
  onNavigate: (tab: string) => void;
}

export default function BookingForm({
  doctors,
  hospitals,
  currentSession,
  onBookingComplete,
  preselectedDoctorId,
  onClearPreselectedDoctor,
  onNavigate
}: BookingFormProps) {
  
  // Steps: 1 = Doctor/Hospital selection, 2 = Calendar, 3 = Slots, 4 = Patient Info, 5 = Confirmation
  const [step, setStep] = useState(1);

  // Core Booking state variables
  const [selectedHospitalId, setSelectedHospitalId] = useState('');
  const [selectedDoctorId, setSelectedDoctorId] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedSlot, setSelectedSlot] = useState('');
  const [priority, setPriority] = useState<'Routine' | 'Urgent' | 'Emergency'>('Routine');

  // Patient details form
  const [patientName, setPatientName] = useState('');
  const [patientAge, setPatientAge] = useState<number>(30);
  const [patientContact, setPatientContact] = useState('');
  const [symptoms, setSymptoms] = useState('');

  // Form error tracking
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Created appointment container representation for confirmation slip
  const [completedAppointment, setCompletedAppointment] = useState<Appointment | null>(null);

  // Automatically trigger if preselected doctor is passed
  useEffect(() => {
    if (preselectedDoctorId) {
      const doc = doctors.find(d => d.id === preselectedDoctorId);
      if (doc) {
        setSelectedDoctorId(doc.id);
        setSelectedHospitalId(doc.hospitalId);
        setStep(2); // Jump direct to calendar since caregiver is already selected!
      }
    }
  }, [preselectedDoctorId, doctors]);

  // Set default patient name and contact if user is logged into Patient session
  useEffect(() => {
    if (currentSession && currentSession.role === 'Patient') {
      setPatientName(currentSession.name);
      setPatientContact('+1 (555) 124-5821'); // Default test number
    }
  }, [currentSession]);

  // Generate selectable doctors matching selected hospital
  const availableDoctors = useMemo(() => {
    if (!selectedHospitalId) return doctors;
    return doctors.filter(d => d.hospitalId === selectedHospitalId);
  }, [selectedHospitalId, doctors]);

  const selectedHospitalData = useMemo(() => {
    return hospitals.find(h => h.id === selectedHospitalId);
  }, [selectedHospitalId, hospitals]);

  const selectedDoctorData = useMemo(() => {
    return doctors.find(d => d.id === selectedDoctorId);
  }, [selectedDoctorId, doctors]);

  // 14-day calendar date slide calculator (starting tomorrow)
  const availableDates = useMemo(() => {
    const dates = [];
    const today = new Date();
    const docAvailability = selectedDoctorData ? selectedDoctorData.availability : [];

    for (let i = 1; i <= 14; i++) {
      const targetDate = new Date(today);
      targetDate.setDate(today.getDate() + i);
      
      const dayName = targetDate.toLocaleDateString('en-US', { weekday: 'long' });
      const dateString = targetDate.toISOString().split('T')[0];
      const displayDay = targetDate.toLocaleDateString('en-US', { day: 'numeric', month: 'short' });
      
      // Determine if doctor provides consultations on this day
      const isAvailable = docAvailability.includes(dayName);

      dates.push({
        dateString,
        dayName,
        displayDay,
        isAvailable,
      });
    }
    return dates;
  }, [selectedDoctorData]);

  // Handle slot list selection based on doctor availability
  const timeSlots = useMemo(() => {
    if (!selectedDoctorData) return { morning: [], afternoon: [], evening: [] };
    return selectedDoctorData.slots;
  }, [selectedDoctorData]);

  const handleNextStep = () => {
    const errors: Record<string, string> = {};

    if (step === 1) {
      if (!selectedHospitalId) errors.hospital = 'Please select a hospital facility';
      if (!selectedDoctorId) errors.doctor = 'Please select an available clinician';
    } else if (step === 2) {
      if (!selectedDate) errors.date = 'Please select an appointment date from the calendar roster';
    } else if (step === 3) {
      if (!selectedSlot) errors.slot = 'Please select a suitable preferred time slot';
    } else if (step === 4) {
      if (!patientName.trim()) errors.name = 'Patient name is required';
      if (!patientContact.trim()) errors.contact = 'Patient contact phone is required';
      if (!symptoms.trim()) errors.symptoms = 'Please outline active symptoms briefly';
      if (patientAge <= 0 || patientAge > 120) errors.age = 'Provide a valid biological age';
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setFormErrors({});
    setStep(prev => prev + 1);
  };

  const handlePrevStep = () => {
    setFormErrors({});
    if (step === 2 && preselectedDoctorId) {
      onClearPreselectedDoctor();
      setStep(1);
    } else {
      setStep(prev => prev - 1);
    }
  };

  const handleFinalBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedHospitalData || !selectedDoctorData || !selectedDate || !selectedSlot) {
      alert('Booking variables are corrupted. Click restart.');
      return;
    }

    // Secondary validation block
    if (!patientName.trim() || !patientContact.trim() || !symptoms.trim() || patientAge <= 0) {
      setFormErrors({ name: 'Ensure all fields are filled out correctly.' });
      return;
    }

    // Build the finalized Acrocare Appointment Slip object
    const newAppointment: Appointment = {
      id: `apt-${Math.floor(1000 + Math.random() * 9000)}`,
      patientName,
      patientAge,
      patientContact,
      symptoms,
      hospitalId: selectedHospitalId,
      hospitalName: selectedHospitalData.name,
      doctorId: selectedDoctorId,
      doctorName: selectedDoctorData.name,
      doctorSpecialty: selectedDoctorData.specialty,
      date: selectedDate,
      timeSlot: selectedSlot,
      status: 'Confirmed',
      priority,
      createdAt: new Date().toISOString(),
    };

    onBookingComplete(newAppointment);
    setCompletedAppointment(newAppointment);
    setStep(5); // Jump directly to success print output slip!
  };

  const handleLocalPrintAction = () => {
    window.print();
  };

  const formattedDate = (dateStr: string) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  };

  return (
    <div className="max-w-4xl mx-auto pb-16 animate-fadeIn">
      {/* Visual Booking Steps Flow Meter */}
      {step < 5 && (
        <div id="booking-steps-visualizer" className="bg-white border border-slate-200 rounded-2xl p-5 mb-8 shadow-xs">
          <div className="grid grid-cols-4 gap-2">
            {[
              { id: 1, icon: Search, label: 'Caregiver' },
              { id: 2, icon: CalendarDays, label: 'Schedule Date' },
              { id: 3, icon: Clock, label: 'Select Slot' },
              { id: 4, icon: FileText, label: 'Patient Info' }
            ].map((st) => (
              <div key={st.id} className="text-center relative">
                <div className="flex flex-col items-center">
                  <div className={`p-2 rounded-xl transition-all border ${
                    step === st.id 
                      ? 'bg-indigo-600 border-indigo-600 text-white shadow-md shadow-indigo-600/10' 
                      : step > st.id 
                        ? 'bg-teal-50 border-teal-200 text-teal-600' 
                        : 'bg-slate-50 border-slate-200 text-slate-400'
                  }`}>
                    <st.icon className="w-5 h-5" />
                  </div>
                  <span className={`text-[10px] uppercase tracking-wider font-mono font-bold mt-2 hidden sm:block ${
                    step === st.id ? 'text-indigo-600' : 'text-slate-400'
                  }`}>
                    {st.label}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* STEP 1: SELECT HOSPITAL & CLINICIAN */}
      {step === 1 && (
        <div className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8 space-y-6 text-left shadow-xs animate-slideUp">
          <div className="space-y-1">
            <h2 className="font-display text-2xl font-extrabold text-slate-950 tracking-tight">
              Select Healthcare Facility & Caregiver
            </h2>
            <p className="text-sm text-slate-500">
              Coordinating doctor schedule registries on the national grid database.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Direct selector of Hospitals list */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 block">1. Select Hospital Facility</label>
              <select
                value={selectedHospitalId}
                onChange={(e) => {
                  setSelectedHospitalId(e.target.value);
                  setSelectedDoctorId(''); // Reset doctor when hospital swaps
                }}
                className="w-full text-sm font-semibold bg-slate-50 border border-slate-200 rounded-xl p-3 focus:outline-none focus:border-indigo-500"
              >
                <option value="">-- Choose Affiliated Hospital --</option>
                {hospitals.map((hosp) => (
                  <option key={hosp.id} value={hosp.id}>
                    🏥 {hosp.name} ({hosp.city}, {hosp.state})
                  </option>
                ))}
              </select>
              {formErrors.hospital && (
                <p className="text-[11px] font-semibold text-rose-600 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>{formErrors.hospital}</span>
                </p>
              )}

              {selectedHospitalData && (
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2 animate-fadeIn mt-2">
                  <div className="aspect-video w-full rounded-lg overflow-hidden bg-slate-100">
                    <img 
                      src={selectedHospitalData.imageUrl} 
                      alt={selectedHospitalData.name} 
                      className="w-full h-full object-cover" 
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="space-y-1 text-xs">
                    <p className="font-bold text-slate-900">{selectedHospitalData.name}</p>
                    <p className="text-slate-500">{selectedHospitalData.address}</p>
                    <p className="text-teal-600 font-semibold font-mono">Verified {selectedHospitalData.type} Hub</p>
                  </div>
                </div>
              )}
            </div>

            {/* Selector of Board Doctors */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 block">2. Select Registered Clinician</label>
              <select
                value={selectedDoctorId}
                disabled={!selectedHospitalId}
                onChange={(e) => setSelectedDoctorId(e.target.value)}
                className="w-full text-sm font-semibold bg-slate-50 disabled:opacity-50 border border-slate-200 rounded-xl p-3 focus:outline-none focus:border-indigo-500"
              >
                <option value="">
                  {!selectedHospitalId ? 'Select hospital first to fetch staff...' : '-- Under Doctor Roster --'}
                </option>
                {availableDoctors.map((doc) => (
                  <option key={doc.id} value={doc.id}>
                    👨‍⚕️ {doc.name} ({doc.specialty})
                  </option>
                ))}
              </select>
              {formErrors.doctor && (
                <p className="text-[11px] font-semibold text-rose-600 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>{formErrors.doctor}</span>
                </p>
              )}

              {selectedDoctorData && (
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3.5 animate-fadeIn mt-2">
                  <div className="flex gap-4 items-start">
                    <div className="w-14 h-14 rounded-xl overflow-hidden bg-slate-100 shrink-0">
                      <img src={selectedDoctorData.imageUrl} alt={selectedDoctorData.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    </div>
                    <div className="space-y-0.5 text-xs">
                      <p className="font-extrabold text-slate-900">{selectedDoctorData.name}</p>
                      <p className="text-indigo-600 font-mono tracking-wide uppercase font-bold">{selectedDoctorData.specialty}</p>
                      <p className="text-slate-500">{selectedDoctorData.qualification}</p>
                      <p className="text-teal-600 font-semibold">{selectedDoctorData.experience} Years Active Practice</p>
                    </div>
                  </div>
                  <div className="pt-2.5 border-t border-slate-200 flex justify-between items-center text-xs font-mono">
                    <span className="text-slate-400">Regular Consultation:</span>
                    <span className="font-bold text-slate-950">${selectedDoctorData.consultationFee}</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="pt-6 border-t border-slate-100 flex justify-end">
            <button
              onClick={handleNextStep}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs px-6 py-3 rounded-xl transition flex items-center gap-1 cursor-pointer"
            >
              <span>Schedule Availability</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: INTERACTIVE CALENDAR ROSTER */}
      {step === 2 && (
        <div className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8 space-y-6 text-left shadow-xs animate-slideUp">
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <h2 className="font-display text-2xl font-extrabold text-slate-950 tracking-tight">
                Select Consultation Date
              </h2>
              <p className="text-sm text-slate-500">
                Displaying rostered shift days for <span className="font-bold text-indigo-600">{selectedDoctorData?.name}</span>.
              </p>
            </div>
            {selectedDoctorData && (
              <span className="text-xs font-mono bg-teal-50 border border-teal-200 text-teal-700 font-bold px-2 py-1 rounded-md">
                Shift: {selectedDoctorData.availability.join(', ')}
              </span>
            )}
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
              {availableDates.map((dateObj, index) => (
                <button
                  key={index}
                  disabled={!dateObj.isAvailable}
                  type="button"
                  onClick={() => setSelectedDate(dateObj.dateString)}
                  className={`p-4 rounded-2xl border text-center transition-all flex flex-col items-center justify-center gap-1.5 cursor-pointer ${
                    !dateObj.isAvailable
                      ? 'bg-slate-50 border-slate-100 text-slate-350 opacity-40 cursor-not-allowed'
                      : selectedDate === dateObj.dateString
                        ? 'bg-indigo-600 border-indigo-650 text-white shadow-md shadow-indigo-600/10'
                        : 'bg-white hover:bg-slate-50 border-slate-200 hover:border-slate-300 text-slate-700'
                  }`}
                >
                  <span className="text-[10px] font-mono tracking-wider font-bold opacity-60 uppercase">{dateObj.dayName.substring(0, 3)}</span>
                  <span className="text-base font-extrabold font-display leading-none">{dateObj.displayDay.split(' ')[0]}</span>
                  <span className="text-[10px] font-semibold">{dateObj.displayDay.split(' ')[1]}</span>
                  <span className={`text-[8px] font-mono font-bold uppercase rounded px-1 mt-1 ${
                    dateObj.isAvailable 
                      ? selectedDate === dateObj.dateString ? 'bg-indigo-700 text-white' : 'bg-emerald-50 text-emerald-700'
                      : 'bg-slate-100 text-slate-400'
                  }`}>
                    {dateObj.isAvailable ? 'Rostered' : 'Off-duty'}
                  </span>
                </button>
              ))}
            </div>

            {formErrors.date && (
              <p className="text-[11px] font-semibold text-rose-600 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" />
                <span>{formErrors.date}</span>
              </p>
            )}

            {selectedDate && (
              <div className="p-4 bg-teal-500/5 border border-teal-500/10 rounded-2xl flex gap-3 items-center animate-fadeIn">
                <CheckCircle2 className="w-5 h-5 text-teal-500 shrink-0" />
                <p className="text-xs text-slate-700 font-medium leading-none">
                  Target Date locked: <span className="font-bold text-teal-800">{formattedDate(selectedDate)}</span>
                </p>
              </div>
            )}
          </div>

          <div className="pt-6 border-t border-slate-100 flex justify-between items-center">
            <button
              onClick={handlePrevStep}
              className="px-4 py-2 hover:bg-slate-100 text-slate-600 text-xs font-semibold rounded-xl flex items-center gap-1 transition"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
            <button
              onClick={handleNextStep}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs px-6 py-3 rounded-xl transition flex items-center gap-1 cursor-pointer"
            >
              <span>Unlock Slots</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: TIME SLOT PICKER */}
      {step === 3 && (
        <div className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8 space-y-6 text-left shadow-xs animate-slideUp">
          <div className="space-y-1">
            <h2 className="font-display text-2xl font-extrabold text-slate-950 tracking-tight">
              Select Visit Hour Window
            </h2>
            <p className="text-sm text-slate-500">
              Target date: <span className="font-bold text-slate-800">{formattedDate(selectedDate)}</span>
            </p>
          </div>

          <div className="space-y-5">
            {/* Morning Slots */}
            {timeSlots.morning.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider font-mono">Morning Hours</h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {timeSlots.morning.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setSelectedSlot(slot)}
                      className={`p-2.5 rounded-xl border font-mono text-xs font-bold text-center transition-all cursor-pointer ${
                        selectedSlot === slot
                          ? 'bg-indigo-600 border-indigo-650 text-white shadow-sm'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Afternoon Slots */}
            {timeSlots.afternoon.length > 0 && (
              <div className="space-y-2 pt-2">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider font-mono">Afternoon Hours</h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {timeSlots.afternoon.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setSelectedSlot(slot)}
                      className={`p-2.5 rounded-xl border font-mono text-xs font-bold text-center transition-all cursor-pointer ${
                        selectedSlot === slot
                          ? 'bg-indigo-600 border-indigo-650 text-white shadow-sm'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Evening Slots */}
            {timeSlots.evening.length > 0 && (
              <div className="space-y-2 pt-2">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider font-mono">Evening Hours</h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {timeSlots.evening.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setSelectedSlot(slot)}
                      className={`p-2.5 rounded-xl border font-mono text-xs font-bold text-center transition-all cursor-pointer ${
                        selectedSlot === slot
                          ? 'bg-indigo-600 border-indigo-650 text-white shadow-sm'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {formErrors.slot && (
              <p className="text-[11px] font-semibold text-rose-600 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" />
                <span>{formErrors.slot}</span>
              </p>
            )}

            {selectedSlot && (
              <div className="p-4 bg-teal-500/5 border border-teal-500/10 rounded-2xl flex gap-3 items-center animate-fadeIn">
                <CheckCircle2 className="w-5 h-5 text-teal-500 shrink-0" />
                <p className="text-xs text-slate-700 font-medium">
                  Rostered target slot synchronized: <span className="font-bold text-teal-800">{selectedSlot}</span>
                </p>
              </div>
            )}
          </div>

          <div className="pt-6 border-t border-slate-100 flex justify-between items-center">
            <button
              onClick={handlePrevStep}
              className="px-4 py-2 hover:bg-slate-100 text-slate-600 text-xs font-semibold rounded-xl flex items-center gap-1 transition"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
            <button
              onClick={handleNextStep}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs px-6 py-3 rounded-xl transition flex items-center gap-1 cursor-pointer"
            >
              <span>Record Patient Details</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 4: PATIENT INFORMATION FORM */}
      {step === 4 && (
        <form onSubmit={handleFinalBookingSubmit} className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8 space-y-6 text-left shadow-xs animate-slideUp">
          <div className="space-y-1">
            <h2 className="font-display text-2xl font-extrabold text-slate-950 tracking-tight">
              Patient Declarations & Bio Details
            </h2>
            <p className="text-sm text-slate-500">
              Provide clinical metrics to allow triage teams to evaluate acuity prior to arrival.
            </p>
          </div>

          {currentSession?.role === 'Patient' && (
            <div className="p-3 bg-indigo-50 border border-indigo-150 rounded-xl text-xs text-indigo-700 font-medium">
              Logged in under Patient Session (<span className="font-bold">{currentSession.name}</span>). Default parameters applied automatically.
            </div>
          )}

          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
              {/* Full Name */}
              <div className="space-y-1.5 sm:col-span-8">
                <label className="text-xs font-bold text-slate-700 block">Patient Full Name (Legal ID)</label>
                <input
                  type="text"
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  placeholder="E.g., Alex Mercer..."
                  className="w-full text-xs font-semibold bg-slate-50 border border-slate-200 rounded-lg p-2.5 focus:outline-none focus:border-indigo-500"
                />
                {formErrors.name && <p className="text-[10px] text-rose-600 font-semibold">{formErrors.name}</p>}
              </div>

              {/* Age */}
              <div className="space-y-1.5 sm:col-span-4">
                <label className="text-xs font-bold text-slate-700 block">Biological Age</label>
                <input
                  type="number"
                  value={patientAge || ''}
                  onChange={(e) => setPatientAge(Number(e.target.value))}
                  placeholder="E.g., 29..."
                  className="w-full text-xs font-semibold bg-slate-50 border border-slate-200 rounded-lg p-2.5 focus:outline-none focus:border-indigo-500"
                />
                {formErrors.age && <p className="text-[10px] text-rose-600 font-semibold">{formErrors.age}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Mobile Phone */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">Contact Phone Number</label>
                <input
                  type="tel"
                  value={patientContact}
                  onChange={(e) => setPatientContact(e.target.value)}
                  placeholder="E.g., +1 (555) 124-5821..."
                  className="w-full text-xs font-semibold bg-slate-50 border border-slate-200 rounded-lg p-2.5 focus:outline-none focus:border-indigo-500"
                />
                {formErrors.contact && <p className="text-[10px] text-rose-600 font-semibold">{formErrors.contact}</p>}
              </div>

              {/* Priority level */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">Indicated Session Urgency</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as any)}
                  className="w-full text-xs font-semibold bg-slate-50 border border-slate-200 rounded-lg p-2.5 focus:outline-none focus:border-indigo-500"
                >
                  <option value="Routine">Regular Consult (Routine / Mapping)</option>
                  <option value="Urgent">Immediate Assessment (Severe / Urgent)</option>
                  <option value="Emergency">Extreme Threat (Redirects to Red Alert)</option>
                </select>
              </div>
            </div>

            {/* active symptoms */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 block">Pre-Visit Symptom Outlining</label>
              <textarea
                value={symptoms}
                rows={4}
                onChange={(e) => setSymptoms(e.target.value)}
                placeholder="Include duration of illness, temperature spikes, or ongoing medications (e.g. Mild chest pain past 48 hours during exercise)"
                className="w-full text-xs font-semibold bg-slate-50 border border-slate-200 rounded-lg p-3 focus:outline-none focus:border-indigo-500"
              />
              {formErrors.symptoms && <p className="text-[10px] text-rose-600 font-semibold">{formErrors.symptoms}</p>}
            </div>
          </div>

          <div className="pt-6 border-t border-slate-100 flex justify-between items-center">
            <button
              type="button"
              onClick={handlePrevStep}
              className="px-4 py-2 hover:bg-slate-100 text-slate-600 text-xs font-semibold rounded-xl flex items-center gap-1 transition"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
            <button
              type="submit"
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-6 py-3 rounded-xl transition flex items-center gap-1.5 cursor-pointer shadow-md shadow-emerald-600/10"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Lock & Confirm Booking</span>
            </button>
          </div>
        </form>
      )}

      {/* STEP 5: BOOKING SUCCESS PRINTABLE RECEIPT */}
      {step === 5 && completedAppointment && (
        <div className="space-y-6 text-left animate-slideUp">
          <div className="bg-emerald-500 text-white px-6 py-5 rounded-3xl flex flex-col md:flex-row justify-between items-center gap-4 relative overflow-hidden shadow-xs border border-emerald-600">
            {/* Subtle graphic accent */}
            <div className="absolute right-0 top-0 w-32 h-32 bg-white/5 rounded-full pointer-events-none translate-x-1/3 -translate-y-1/3" />
            <div className="flex gap-4 items-center">
              <div className="p-2.5 bg-white/20 rounded-xl border border-white/20 shrink-0">
                <CheckCircle2 className="w-6 h-6 animate-pulse" />
              </div>
              <div className="space-y-0.5">
                <h3 className="font-display font-extrabold text-base sm:text-lg">Target Appointment Locked successfully!</h3>
                <p className="text-xs text-emerald-100">
                  Your electronic session record has been transmitted to regional hospital triage coordinators.
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleLocalPrintAction}
                className="px-3.5 py-2.5 bg-white text-emerald-800 hover:bg-emerald-50 rounded-xl text-xs font-bold transition flex items-center gap-1 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Print Slip</span>
              </button>
            </div>
          </div>

          {/* PRINT SLIP RENDERING BOX */}
          <div 
            id="acrocare-print-segment" 
            className="bg-white border border-slate-200 rounded-3xl overflow-hidden p-6 md:p-8 space-y-6 shadow-md relative"
          >
            {/* Stamp styling */}
            <div className="absolute right-6 top-6 w-24 h-24 border-3 border-emerald-500/20 text-emerald-500/30 rounded-full flex items-center justify-center font-display font-bold text-[10px] rotate-12 uppercase pointer-events-none select-none">
              Acrocare Validated
            </div>

            {/* Header section on print receipt */}
            <div className="flex justify-between items-start border-b border-slate-150 pb-5">
              <div className="space-y-1">
                <h2 className="font-display text-xl font-black text-slate-900 tracking-tight leading-none uppercase">Acrocare Verification Slip</h2>
                <p className="text-[10px] text-slate-400 font-mono">HEALTH EXCHANGE ADVISORY GATEWAY RECT-19</p>
              </div>
              <div className="text-right">
                <p className="text-xs font-mono font-bold text-slate-500">BOOKING ID</p>
                <p className="font-mono text-base font-black text-indigo-600">{completedAppointment.id}</p>
              </div>
            </div>

            {/* Medical details Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              <div className="space-y-4">
                <div>
                  <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Patient Particulars</h4>
                  <p className="text-sm font-bold text-slate-900">{completedAppointment.patientName}</p>
                  <p className="text-xs text-slate-500">{completedAppointment.patientAge} Years • Biological Male/Female</p>
                  <p className="text-xs text-slate-500">Contact: {completedAppointment.patientContact}</p>
                </div>

                <div>
                  <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Diagnostic Outlines</h4>
                  <p className="text-xs text-slate-700 italic border-l-2 border-slate-200 pl-2.5 pb-1">
                    "{completedAppointment.symptoms}"
                  </p>
                  <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded ${
                    completedAppointment.priority === 'Emergency' ? 'bg-rose-50 text-rose-700 border border-rose-150' :
                    completedAppointment.priority === 'Urgent' ? 'bg-amber-50 text-amber-700 border border-amber-100' :
                    'bg-slate-100 text-slate-600'
                  }`}>
                    Priority {completedAppointment.priority} Mode
                  </span>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Target Medical Facility</h4>
                  <p className="text-sm font-bold text-slate-900">{completedAppointment.hospitalName}</p>
                  <p className="text-xs text-slate-500 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <span>Seattle, WA Administrative Base</span>
                  </p>
                </div>

                <div>
                  <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Rostered Care Provider</h4>
                  <p className="text-sm font-black text-indigo-700">{completedAppointment.doctorName}</p>
                  <p className="text-xs text-slate-500 uppercase tracking-wide font-mono font-bold">{completedAppointment.doctorSpecialty} Clinician</p>
                </div>
              </div>
            </div>

            {/* Timetable highlight banner */}
            <div className="bg-slate-50 border border-slate-150 p-4 rounded-xl grid grid-cols-2 gap-4">
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Reporting Date</p>
                <p className="text-xs font-bold text-slate-900">{formattedDate(completedAppointment.date)}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Scheduled Hour Window</p>
                <div className="flex items-center gap-1 text-xs font-bold text-teal-600">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{completedAppointment.timeSlot}</span>
                </div>
              </div>
            </div>

            {/* Instruction Footer on Print Slip */}
            <div className="pt-5 border-t border-dashed border-slate-200 text-xs text-slate-400 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
              <div className="md:col-span-8 space-y-1">
                <p className="font-semibold text-slate-600">Reporting Guidelines:</p>
                <ul className="list-disc list-inside space-y-0.5 text-[11px] text-slate-500 pl-1 list-none">
                  <li>• Arrive at least 15 minutes before the scheduled time slot to resolve physical vitals checking.</li>
                  <li>• Bring government certified photographic identity cards matching your patient register.</li>
                </ul>
              </div>
              <div className="md:col-span-4 flex flex-col items-center">
                {/* Barcode representation */}
                <div className="w-full h-8 bg-slate-950 flex flex-col justify-between p-0.5 relative">
                  <div className="flex justify-between h-full bg-white px-1">
                    {[1, 2, 4, 1, 3, 2, 1, 4, 2, 1, 3, 4, 1, 2, 1, 3, 1, 2, 4, 2, 1, 3, 2, 4, 1, 2].map((width, bIdx) => (
                      <div key={bIdx} className={`h-full ${bIdx % 2 === 0 ? 'bg-black' : 'bg-white'}`} style={{ width: `${width}px` }} />
                    ))}
                  </div>
                </div>
                <span className="text-[9px] font-mono mt-1 text-slate-400">SESSION AUTH TOKEN CR-HTX-9102</span>
              </div>
            </div>
          </div>

          {/* Actions panel post booking */}
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              onClick={() => onNavigate('auth')}
              className="px-6 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>Verify Under Patient Dashboard</span>
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                setStep(1);
                setSelectedHospitalId('');
                setSelectedDoctorId('');
                setSelectedDate('');
                setSelectedSlot('');
                setCompletedAppointment(null);
              }}
              className="px-6 py-2.5 bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 text-xs font-bold rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>Schedule Another Session</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
