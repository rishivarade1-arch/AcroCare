/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import React, { useState, useMemo } from 'react';
import { 
  User, Shield, Lock, ChevronRight, Stethoscope, Mail, Building2, Ticket, 
  Calendar, CheckCircle2, ShieldAlert, BadgeInfo, Key, Plus, FileSpreadsheet, 
  Trash2, Database, Clock, Send, Eye, LogOut, Check, X, Code, Copy, AlertTriangle,
  ShieldCheck
} from 'lucide-react';
import { Appointment, Doctor, Hospital, UserSession } from '../types';

interface AuthPortalProps {
  userSession: UserSession | null;
  onLogin: (session: UserSession) => void;
  onLogout: () => void;
  appointments: Appointment[];
  doctors: Doctor[];
  hospitals: Hospital[];
  onAddHospital: (newHosp: Hospital) => void;
  onUpdateAppointmentStatus: (id: string, status: 'Pending' | 'Confirmed' | 'Completed' | 'Cancelled' | 'Checked In' | 'Admitted') => void;
  onAddDoctorSlot: (doctorId: string, type: 'morning' | 'afternoon' | 'evening', time: string) => void;
  onRemoveDoctorSlot: (doctorId: string, type: 'morning' | 'afternoon' | 'evening', time: string) => void;
  onUpdateDoctorProfile?: (doctorId: string, updatedData: Partial<Doctor>) => void;
  onRegisterDoctor?: (newDoc: Doctor) => void;
}

export default function AuthPortal({
  userSession,
  onLogin,
  onLogout,
  appointments,
  doctors,
  hospitals,
  onAddHospital,
  onUpdateAppointmentStatus,
  onAddDoctorSlot,
  onRemoveDoctorSlot,
  onUpdateDoctorProfile,
  onRegisterDoctor
}: AuthPortalProps) {
  
  // Login phase parameters
  const [activeTab, setActiveTab] = useState<'Patient' | 'Doctor' | 'Admin'>('Patient');
  const [emailText, setEmailText] = useState('');
  const [passText, setPassText] = useState('');
  const [formError, setFormError] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [copiedNotification, setCopiedNotification] = useState(false);

  // Admin section: Add hospital modal / state
  const [showAddHospitalModal, setShowAddHospitalModal] = useState(false);
  const [hospForm, setHospForm] = useState({
    name: '',
    city: '',
    state: '',
    address: '',
    phone: '',
    type: 'Private' as 'Private' | 'Government' | 'Specialty' | 'Trust',
    imageUrl: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&q=80&w=600',
    facilitiesString: '24/7 Ward, Ambulance, Blood Bank'
  });

  // Doctor section: Add slot state representation
  const [newSlotTime, setNewSlotTime] = useState('');
  const [selectedSlotCategory, setSelectedSlotCategory] = useState<'morning' | 'afternoon' | 'evening'>('morning');

  // Doctor view sub-tabs & sub-states
  const [doctorActiveSubTab, setDoctorActiveSubTab] = useState<'queue' | 'schedule' | 'profile'>('queue');
  const [doctorQueueFilter, setDoctorQueueFilter] = useState<'All' | 'Confirmed' | 'Checked In' | 'Admitted' | 'Completed' | 'Cancelled'>('All');
  
  // Temporary Doctor profile editing state
  const [docProfileForm, setDocProfileForm] = useState({
    name: '',
    specialty: '',
    qualification: '',
    experience: 10,
    consultationFee: 100,
    location: '',
    imageUrl: '',
    hospitalId: '',
    availabilityStr: ''
  });
  
  // Guard condition to initialize doctor form once
  const [initializedDocId, setInitializedDocId] = useState<string | null>(null);

  // Admin view sub-tabs & sub-states
  const [adminActiveSubTab, setAdminActiveSubTab] = useState<'analytics' | 'hospitals' | 'doctors' | 'queue' | 'profile'>('analytics');
  const [adminQueueFilter, setAdminQueueFilter] = useState<'All' | 'Pending' | 'Confirmed' | 'Checked In' | 'Admitted' | 'Completed' | 'Cancelled'>('All');
  const [adminDoctorSearchText, setAdminDoctorSearchText] = useState('');
  const [adminSelectedDoctorForSlots, setAdminSelectedDoctorForSlots] = useState<string | null>(null);
  
  // Admin Profile management
  const [adminProfile, setAdminProfile] = useState(() => {
    const cached = localStorage.getItem('cn_admin_profile');
    if (cached) return JSON.parse(cached);
    return {
      name: 'Commander Sarah (Admin)',
      title: 'Chief Medical Integrity Director',
      email: 'sarah.chief@acrocare.org',
      clearance: 'Lvl-9 Super-Admin',
      assignedRegion: 'USA-West Federal Hub'
    };
  });
  const [isAdminProfileEditing, setIsAdminProfileEditing] = useState(false);
  const [adminProfileForm, setAdminProfileForm] = useState({ ...adminProfile });

  // Admin section: Add Doctor state/modal
  const [showAddDoctorModal, setShowAddDoctorModal] = useState(false);
  const [newDocForm, setNewDocForm] = useState({
    name: '',
    specialty: '',
    qualification: '',
    experience: 5,
    hospitalId: 'hosp-1',
    consultationFee: 100,
    imageUrl: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=300',
    availabilityDays: ['Monday', 'Wednesday', 'Friday']
  });

  // Trigger one-click demo logins
  const triggerDemoLogin = (role: 'Patient' | 'Doctor' | 'Admin') => {
    if (role === 'Patient') {
      onLogin({
        role: 'Patient',
        userId: 'user-primary',
        name: 'Alex Mercer',
        email: 'alex.mercer@gmail.com'
      });
    } else if (role === 'Doctor') {
      onLogin({
        role: 'Doctor',
        userId: 'doc-1',
        name: 'Dr. Sarah Jenkins',
        email: 's.jenkins@metropolitan.org',
        hospitalId: 'hosp-2',
        specialty: 'Cardiology'
      });
    } else if (role === 'Admin') {
      onLogin({
        role: 'Admin',
        userId: 'admin-chief',
        name: 'Commander Sarah (Admin)',
        email: 'sarah.chief@acrocare.org'
      });
    }
    setFormError('');
  };

  // Perform a simulated password login with simple input validation
  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailText.trim() || !passText.trim()) {
      setFormError('Please enter both sign in credentials');
      return;
    }
    
    // Fallback login mapping if typing custom stuff
    onLogin({
      role: activeTab,
      userId: `user-sim-${Math.floor(100 + Math.random() * 900)}`,
      name: emailText.split('@')[0].toUpperCase(),
      email: emailText
    });
    setFormError('');
  };

  // Pre-calculated filtered data arrays
  const patientAppointments = useMemo(() => {
    // Show appointments for logged in Patient "Alex Mercer" or custom simulation users
    return appointments.filter(a => a.patientName === (userSession?.name || 'Alex Mercer'));
  }, [appointments, userSession]);

  const doctorActiveAppointments = useMemo(() => {
    if (!userSession || userSession.role !== 'Doctor') return [];
    return appointments.filter(a => a.doctorId === userSession.userId);
  }, [appointments, userSession]);

  const activeDoctorData = useMemo(() => {
    if (!userSession || userSession.role !== 'Doctor') return null;
    return doctors.find(d => d.id === userSession.userId);
  }, [doctors, userSession]);

  // Synchronize doctor profile editing form with logged in doctor data
  React.useEffect(() => {
    if (userSession?.role === 'Doctor' && activeDoctorData && initializedDocId !== activeDoctorData.id) {
      setDocProfileForm({
        name: activeDoctorData.name,
        specialty: activeDoctorData.specialty,
        qualification: activeDoctorData.qualification,
        experience: activeDoctorData.experience,
        consultationFee: activeDoctorData.consultationFee,
        location: activeDoctorData.location,
        imageUrl: activeDoctorData.imageUrl || '',
        hospitalId: activeDoctorData.hospitalId,
        availabilityStr: activeDoctorData.availability.join(', ')
      });
      setInitializedDocId(activeDoctorData.id);
    }
  }, [activeDoctorData, userSession, initializedDocId]);

  // Handle addition of hospitals under Admin Dashboard
  const handleAddHospitalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hospForm.name.trim() || !hospForm.city.trim() || !hospForm.address.trim() || !hospForm.phone.trim()) {
      alert('Ensure all required fields are filled out');
      return;
    }

    const createdHospital: Hospital = {
      id: `hosp-${Math.floor(2000 + Math.random() * 8000)}`,
      name: hospForm.name,
      city: hospForm.city,
      state: hospForm.state || 'WA',
      address: hospForm.address,
      phone: hospForm.phone,
      type: hospForm.type,
      rating: 4.8,
      imageUrl: hospForm.imageUrl,
      facilities: hospForm.facilitiesString.split(',').map(f => f.trim()).filter(Boolean)
    };

    onAddHospital(createdHospital);
    setShowAddHospitalModal(false);
    // Reset form fields
    setHospForm({
      name: '',
      city: '',
      state: '',
      address: '',
      phone: '',
      type: 'Private',
      imageUrl: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&q=80&w=600',
      facilitiesString: '24/7 Ward, Ambulance, Blood Bank'
    });
  };

  // Helper SQL strings to showcase in Database Blueprint
  const postgres_schema_sql = `
-- ====================================================================
-- ACROCARE NATIONWIDE HOSPITAL DIRECTORY & SCHEDULING SCHEMAS (PostgreSQL)
-- Fully Relational Schema satisfying tight HIPAA Integrity parameters
-- ====================================================================

-- 1. HOSPITALS MASTER DATA GRID
CREATE TABLE hospitals (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(150) NOT NULL UNIQUE,
    address VARCHAR(255) NOT NULL,
    city VARCHAR(100) NOT NULL,
    state CHAR(2) NOT NULL,
    rating NUMERIC(2,1) DEFAULT 5.0 CONSTRAINT chk_rating CHECK (rating >= 0.0 AND rating <= 5.0),
    phone VARCHAR(30) NOT NULL,
    type VARCHAR(30) NOT NULL, -- 'Government', 'Private', 'Specialty', 'Trust'
    image_url TEXT,
    facilities TEXT[] DEFAULT '{}', -- PostgreSQL native Array type for fast mapping
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. DOCTOR/CLINICIAN SHIFT ROSTERS 
CREATE TABLE doctors (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    specialty VARCHAR(80) NOT NULL,
    qualification VARCHAR(200) NOT NULL,
    experience INTEGER NOT NULL, -- in years
    rating NUMERIC(2,1) DEFAULT 5.0,
    hospital_id VARCHAR(50) REFERENCES hospitals(id) ON DELETE CASCADE,
    location VARCHAR(120) NOT NULL,
    image_url TEXT,
    availability_days TEXT[] DEFAULT '{}', -- Array mapping e.g., '{"Monday","Wednesday"}'
    morning_slots TIME[] DEFAULT '{}',
    afternoon_slots TIME[] DEFAULT '{}',
    evening_slots TIME[] DEFAULT '{}',
    consultation_fee NUMERIC(6,2) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. CITIZEN/PATIENT USER BASE 
CREATE TABLE patients (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    age INTEGER NOT NULL CHECK (age > 0 AND age < 130),
    contact_phone VARCHAR(30) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL, -- Secure salt hashes ONLY
    medical_notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. REAL-TIME APPOINTMENTS DATA FLOW (Highly Audited)
CREATE TABLE appointments (
    id VARCHAR(50) PRIMARY KEY,
    patient_name VARCHAR(150) NOT NULL, -- Denormalized for security isolation
    patient_age INTEGER NOT NULL,
    patient_contact VARCHAR(30) NOT NULL,
    symptoms TEXT NOT NULL,
    hospital_id VARCHAR(50) REFERENCES hospitals(id) ON DELETE SET NULL,
    doctor_id VARCHAR(50) REFERENCES doctors(id) ON DELETE SET NULL,
    appointment_date DATE NOT NULL,
    time_slot VARCHAR(20) NOT NULL, -- E.g. '10:30 AM'
    status VARCHAR(20) DEFAULT 'Pending', -- 'Pending', 'Confirmed', 'Completed', 'Cancelled'
    priority VARCHAR(15) DEFAULT 'Routine', -- 'Routine', 'Urgent', 'Emergency'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- HIGH EFFICIENCY PRIMARY CLUSTER SEARCH INDEXES
CREATE INDEX idx_hospitals_location ON hospitals(city, state);
CREATE INDEX idx_doctors_specialty ON doctors(specialty);
CREATE INDEX idx_appointments_date_slot ON appointments(appointment_date, doctor_id);
`;

  const handleCopySQLAction = () => {
    navigator.clipboard.writeText(postgres_schema_sql);
    setCopiedNotification(true);
    setTimeout(() => setCopiedNotification(false), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto pb-16 animate-fadeIn text-left">
      {/* SECTION HEADER */}
      <div className="border-b border-slate-100 pb-5 mb-8">
        <h1 className="font-display text-3xl font-extrabold text-slate-950 tracking-tight">
          Acrocare Operational Spaces
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          A secure multi-role gateway coordinating citizen schedules, clinician queues, and master hospital registries.
        </p>
      </div>

      {userSession === null ? (
        /* PHASE 1: STANDARD MULTI-ROLE ENTRANCE PORTAL */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          
          {/* Left Column login credentials selector */}
          <div className="lg:col-span-4 bg-slate-900 text-white rounded-3xl p-6 flex flex-col justify-between border border-slate-800 shadow-xl relative overflow-hidden">
            <div className="absolute right-0 top-0 w-32 h-32 bg-indigo-500/15 rounded-full blur-3xl pointer-events-none" />
            
            <div className="space-y-6">
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-teal-400 shrink-0" />
                <span className="text-xs font-bold font-mono tracking-wider text-teal-400">ONE-CLICK DEMO SHORTCUT</span>
              </div>
              <div className="space-y-1">
                <h3 className="font-display font-medium text-white text-lg">Bypass Credential Typing</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Acrocare incorporates simulated rosters. Click below to boot right into any role sandbox.
                </p>
              </div>

              <div className="space-y-3 pt-2">
                {/* Demo: Patient */}
                <button
                  type="button"
                  onClick={() => triggerDemoLogin('Patient')}
                  className="w-full text-left p-3.5 bg-slate-800 hover:bg-slate-700/80 border border-slate-750 rounded-xl transition flex items-center justify-between group cursor-pointer"
                >
                  <div className="flex gap-3 items-center">
                    <div className="w-8 h-8 rounded-lg bg-teal-500/10 text-teal-400 border border-teal-500/20 flex items-center justify-center font-display font-bold text-xs shrink-0">
                      PA
                    </div>
                    <div>
                      <p className="text-xs font-bold text-white group-hover:text-teal-300">Patient Dashboard</p>
                      <p className="text-[10px] text-slate-400 font-mono">Profile: Alex Mercer</p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-teal-400 group-hover:translate-x-1 transition-all shrink-0" />
                </button>

                {/* Demo: Doctor */}
                <button
                  type="button"
                  onClick={() => triggerDemoLogin('Doctor')}
                  className="w-full text-left p-3.5 bg-slate-800 hover:bg-slate-700/80 border border-slate-750 rounded-xl transition flex items-center justify-between group cursor-pointer"
                >
                  <div className="flex gap-3 items-center">
                    <div className="w-8 h-8 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 flex items-center justify-center font-display font-bold text-xs shrink-0">
                      CL
                    </div>
                    <div>
                      <p className="text-xs font-bold text-white group-hover:text-indigo-300">Clinician Space</p>
                      <p className="text-[10px] text-slate-400 font-mono">Profile: Dr. Sarah Jenkins</p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-indigo-400 group-hover:translate-x-1 transition-all shrink-0" />
                </button>

                {/* Demo: Admin */}
                <button
                  type="button"
                  onClick={() => triggerDemoLogin('Admin')}
                  className="w-full text-left p-3.5 bg-slate-800 hover:bg-slate-700/80 border border-slate-750 rounded-xl transition flex items-center justify-between group cursor-pointer"
                >
                  <div className="flex gap-3 items-center">
                    <div className="w-8 h-8 rounded-lg bg-rose-500/10 text-rose-400 border border-rose-500/20 flex items-center justify-center font-display font-bold text-xs shrink-0">
                      AD
                    </div>
                    <div>
                      <p className="text-xs font-bold text-white group-hover:text-rose-300">National Administrator</p>
                      <p className="text-[10px] text-slate-400 font-mono">Level 9 System Token</p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-rose-400 group-hover:translate-x-1 transition-all shrink-0" />
                </button>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800 flex gap-2 text-[10px] text-indigo-400 leading-snug">
              <BadgeInfo className="w-4 h-4 shrink-0" />
              <span>Full local storage is fully integrated; edits made in patient or admin screens survive page reboots.</span>
            </div>
          </div>

          {/* Right Column Custom Login form */}
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-3xl p-6 md:p-8 flex flex-col justify-between shadow-xs">
            <div className="space-y-6">
              {/* Tab Header for logins */}
              <div className="border-b border-slate-100 flex gap-4">
                {(['Patient', 'Doctor', 'Admin'] as const).map((role) => (
                  <button
                    key={role}
                    onClick={() => {
                      setActiveTab(role);
                      setEmailText('');
                      setPassText('');
                      setFormError('');
                    }}
                    className={`pb-3 text-xs sm:text-sm font-semibold border-b-2 transition-all cursor-pointer ${
                      activeTab === role 
                        ? 'border-indigo-600 text-indigo-600 font-bold' 
                        : 'border-transparent text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {role === 'Patient' && '👤 Patient Space'}
                    {role === 'Doctor' && '👨‍⚕️ Clinician Space'}
                    {role === 'Admin' && '🛡️ Administrator'}
                  </button>
                ))}
              </div>

              <div className="space-y-2">
                <h3 className="font-display font-bold text-slate-900 text-xl">
                  {activeTab === 'Patient' && 'Patient Healthcare Vault Access'}
                  {activeTab === 'Doctor' && 'Verified Care Provider Login'}
                  {activeTab === 'Admin' && 'Master Registry Control Login'}
                </h3>
                <p className="text-xs text-slate-500">
                  Authenticate your registered federal identity token to log session logs.
                </p>
              </div>

              <form onSubmit={handleAuthSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Email address field */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 block">Identifier Email</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                      <input
                        type="email"
                        required
                        value={emailText}
                        onChange={(e) => setEmailText(e.target.value)}
                        placeholder={
                          activeTab === 'Patient' ? 'alex.mercer@gmail.com' :
                          activeTab === 'Doctor' ? 's.jenkins@metropolitan.org' : 'systems@acrocare.org'
                        }
                        className="w-full text-xs font-semibold pl-9 pr-3 py-2.5 border border-slate-200 bg-slate-50 rounded-xl focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Password hashes field */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 block">Identity Password</label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                      <input
                        type="password"
                        required
                        value={passText}
                        onChange={(e) => setPassText(e.target.value)}
                        placeholder="••••••••"
                        className="w-full text-xs font-semibold pl-9 pr-3 py-2.5 border border-slate-200 bg-slate-50 rounded-xl focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {formError && (
                  <p className="text-xs text-rose-600 font-bold flex items-center gap-1">
                    <ShieldAlert className="w-3.5 h-3.5" />
                    <span>{formError}</span>
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-xs">
                  <div className="flex items-center gap-2">
                    <input type="checkbox" id="keep-log" className="rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer" />
                    <label htmlFor="keep-log" className="text-slate-500 font-medium cursor-pointer">Stay Authenticated for 30 days</label>
                  </div>
                  <button
                    type="button"
                    onClick={() => alert('[Admin Message]\nPassword retrieval request logged dynamically.\nA certified verification block has been dispatched to your primary phone roster.')}
                    className="text-xs font-semibold text-indigo-600 hover:underline"
                  >
                    Forgot Password?
                  </button>
                </div>

                <div className="pt-4 flex gap-3">
                  <button
                    type="submit"
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs px-6 py-3 rounded-xl transition flex items-center gap-1 cursor-pointer"
                  >
                    <span>Secure Sign In</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => alert(`[Register Sandbox Mode]\nPlease use the One-Click shortcuts on the left to immediately enter live sandboxes with realistic logs filled out!`)}
                    className="p-3 border border-slate-200 text-slate-600 hover:text-slate-900 rounded-xl text-xs font-semibold"
                  >
                    Register New Account
                  </button>
                </div>
              </form>
            </div>

            {/* Core Privacy footer */}
            <div className="pt-6 border-t border-slate-100 flex items-center gap-2.5 text-[11px] text-slate-400 leading-snug">
              <ShieldCheck className="w-5 h-5 text-teal-500 shrink-0" />
              <span>Certified Acrocare Federal Cryptography protects HIPAA-secured health exchanges. Authorized personnel only.</span>
            </div>
          </div>

        </div>
      ) : (
        /* PHASE 2: AUTHENTICATED LIVE ROSTER SYSTEMS */
        <div className="space-y-8">
          
          {/* USER SESSION SUMMARY BANNER */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="flex gap-4 items-center text-left">
              <div className="w-12 h-12 rounded-2xl bg-indigo-500 text-white flex items-center justify-center font-display font-medium text-lg shrink-0">
                {userSession.name.charAt(0)}
              </div>
              <div>
                <span className="text-[10px] font-mono font-bold bg-indigo-50 border border-indigo-200 text-indigo-700 rounded-md px-2 py-0.5 uppercase tracking-wide">
                  Active {userSession.role} Session
                </span>
                <h3 className="font-display font-bold text-slate-950 text-base sm:text-lg mt-0.5">{userSession.name}</h3>
                <p className="text-xs text-slate-550 font-mono italic -mt-0.5 leading-none">{userSession.email}</p>
              </div>
            </div>

            <button
              onClick={onLogout}
              className="px-4 py-2 bg-white hover:bg-rose-50 border border-slate-250 hover:border-rose-150 text-slate-700 hover:text-rose-600 font-bold rounded-xl text-xs transition flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out Session</span>
            </button>
          </div>

          {/* PORTAL INTERFACE BRANCHES */}
          
          {/* 1. PATIENT PORTAL INTERFACE */}
          {userSession.role === 'Patient' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* Left Patient metrics sidebar */}
              <div className="lg:col-span-4 space-y-6">
                <div className="bg-white border border-slate-200 rounded-3xl p-5 space-y-4">
                  <h3 className="font-display font-bold text-slate-900 border-b border-slate-100 pb-3">Patient Health Wallet</h3>
                  <div className="space-y-3 font-sans text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Target Registered ID:</span>
                      <span className="font-mono font-semibold text-slate-800">PN-7749-XMD</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">National Priority Tier:</span>
                      <span className="font-bold text-teal-600 bg-teal-50 px-2 py-0.5 rounded">Standard Citizen</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Biological Age:</span>
                      <span className="font-bold text-slate-800">29 Years</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Blood Profile Group:</span>
                      <span className="font-mono font-bold text-rose-600">O Positive (O+)</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Registered City Area:</span>
                      <span className="font-bold text-slate-800">Seattle Metropolitan</span>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-teal-500/5 border border-teal-500/10 rounded-2xl flex gap-3 text-xs text-slate-600 leading-relaxed">
                  <BadgeInfo className="w-5 h-5 text-teal-600 shrink-0" />
                  <span>Your active consultations are archived automatically. Present download slips at physical clinic admission grids.</span>
                </div>
              </div>

              {/* Right Patient Appointments Stream queue */}
              <div className="lg:col-span-8 space-y-5 text-left">
                <h3 className="font-display font-black text-slate-900 text-xl">Active Healthcare Consultations</h3>
                
                {patientAppointments.length > 0 ? (
                  <div className="space-y-4">
                    {patientAppointments.map((apt) => (
                      <div
                        key={apt.id}
                        className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs relative overflow-hidden flex flex-col justify-between group gap-4"
                      >
                        {/* Upper Card segment */}
                        <div className="flex flex-col sm:flex-row justify-between items-start gap-2 border-b border-slate-100 pb-3.5">
                          <div className="space-y-1">
                            <span className="text-[10px] font-mono font-bold bg-indigo-50 border border-indigo-200 text-indigo-700 px-2 py-0.5 rounded-md">
                              Reference: {apt.id}
                            </span>
                            <h4 className="font-display font-extrabold text-slate-900 text-base">{apt.doctorName}</h4>
                            <p className="text-xs text-indigo-600 font-mono tracking-wide uppercase font-bold">{apt.doctorSpecialty} Department</p>
                          </div>

                          <div className="sm:text-right flex flex-row sm:flex-col items-center sm:items-end gap-2 shrink-0">
                            <span className={`text-[9px] font-mono font-bold px-2.5 py-0.5 rounded-full ${
                              apt.status === 'Confirmed' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                              apt.status === 'Completed' ? 'bg-sky-50 text-sky-700 border border-sky-200' :
                              'bg-rose-50 text-rose-700 border border-rose-200'
                            }`}>
                              ● {apt.status}
                            </span>
                            <span className="text-[10px] font-mono text-slate-400">Logged {new Date(apt.createdAt).toLocaleDateString()}</span>
                          </div>
                        </div>

                        {/* Middle metadata segment */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                          <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Clinician Facility</p>
                            <p className="font-extrabold text-slate-800">{apt.hospitalName}</p>
                          </div>
                          <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Date / Slot hour</p>
                            <p className="font-extrabold text-slate-850">{apt.date} • <span className="text-teal-600 font-bold font-mono">{apt.timeSlot}</span></p>
                          </div>
                        </div>

                        <div className="p-3 bg-slate-50 border border-slate-150 rounded-xl space-y-1">
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Outlined Symptoms</p>
                          <p className="text-xs text-slate-600 italic">"{apt.symptoms}"</p>
                        </div>

                        {/* Action buttons */}
                        {apt.status === 'Confirmed' && (
                          <div className="pt-3 border-t border-slate-100 flex justify-end gap-2">
                            <button
                              onClick={() => {
                                if (confirm('Are you certain you wish to cancel this scheduled clinical session?')) {
                                  onUpdateAppointmentStatus(apt.id, 'Cancelled');
                                }
                              }}
                              className="px-3.5 py-2 hover:bg-rose-50 border border-rose-100 rounded-xl text-rose-600 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                              <span>Request Cancellation</span>
                            </button>
                            <button
                              onClick={() => alert(`[Electronic Admission Slip Token]\n\nReference Code: ${apt.id}\nPatient: ${apt.patientName}\nCaregiver: ${apt.doctorName}\nReporting Date: ${apt.date}\nTimeslot: ${apt.timeSlot}\n\nPlease present this alert message to physical receptionist on arrival.`)}
                              className="px-4 py-2 bg-indigo-600 hover:bg-slate-900 text-white rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1"
                            >
                              <Ticket className="w-3.5 h-3.5" />
                              <span>Mobile Gateway Token</span>
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="bg-white border border-slate-200 rounded-3xl p-12 text-center space-y-3">
                    <p className="text-slate-400 text-xs">No logged sessions recorded in Patient state.</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 2. CLINICIAN SPECIALIST PORTAL */}
          {userSession.role === 'Doctor' && (
            <div className="space-y-6 text-left">
              
              {/* Doctor Dashboard Tab Header Card */}
              <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-xs">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div>
                    <h2 className="font-display font-extrabold text-slate-900 text-xl flex items-center gap-2">
                       <span>Clinician Command Center</span>
                    </h2>
                    <p className="text-slate-550 text-xs mt-1">
                      Manage patient queue flows, configure your shift availability hours, and maintain your professional public registry settings.
                    </p>
                  </div>

                  {/* Sub-Tabs Nav */}
                  <div className="flex bg-slate-100 p-1 rounded-xl w-full md:w-auto shrink-0 select-none">
                    {(['queue', 'schedule', 'profile'] as const).map((tab) => (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => setDoctorActiveSubTab(tab)}
                        className={`flex-1 md:flex-none text-center px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                          doctorActiveSubTab === tab 
                            ? 'bg-indigo-600 text-white shadow-xs' 
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {tab === 'queue' && '📋 Patient Queue'}
                        {tab === 'schedule' && '📅 Shift Availability'}
                        {tab === 'profile' && '⚙️ Profile Settings'}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Micro KPI strips */}
                {activeDoctorData && (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-5 border-t border-slate-100 text-xs">
                    <div className="bg-slate-50 p-3 rounded-2xl border border-slate-150">
                      <p className="text-[10px] uppercase font-mono font-bold text-slate-400">Registry Name</p>
                      <p className="font-extrabold text-slate-800 truncate mt-0.5">{activeDoctorData.name}</p>
                    </div>
                    <div className="bg-slate-50 p-3 rounded-2xl border border-slate-150">
                      <p className="text-[10px] uppercase font-mono font-bold text-slate-400">Department Specialty</p>
                      <p className="font-extrabold text-indigo-700 mt-0.5">{activeDoctorData.specialty}</p>
                    </div>
                    <div className="bg-slate-50 p-3 rounded-2xl border border-slate-150">
                      <p className="text-[10px] uppercase font-mono font-bold text-slate-400">Checked In / Queue</p>
                      <p className="font-extrabold text-emerald-600 mt-0.5">
                        {doctorActiveAppointments.filter(a => a.status === 'Checked In').length} Patients
                      </p>
                    </div>
                    <div className="bg-slate-50 p-3 rounded-2xl border border-slate-150">
                      <p className="text-[10px] uppercase font-mono font-bold text-slate-400">Facility Station</p>
                      <p className="font-extrabold text-slate-800 truncate mt-0.5">{activeDoctorData.hospitalName}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* A. CLINIC PATIENT QUEUE SUB-TAB */}
              {doctorActiveSubTab === 'queue' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  
                  {/* Left Column - Roster & Queue Cards */}
                  <div className="lg:col-span-8 space-y-6">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                      <div>
                        <h3 className="font-display font-extrabold text-slate-900 text-lg">Intake Patient List</h3>
                        <p className="text-xs text-slate-500 font-medium">Scheduled slots awaiting administrative progression or consultation.</p>
                      </div>

                      {/* Status quick filters */}
                      <div className="flex flex-wrap gap-1 bg-slate-105 p-0.5 rounded-lg select-none">
                        {(['All', 'Confirmed', 'Checked In', 'Admitted', 'Completed', 'Cancelled'] as const).map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setDoctorQueueFilter(opt)}
                            className={`px-3 py-1.5 text-[10px] font-bold rounded-md uppercase transition cursor-pointer ${
                              doctorQueueFilter === opt 
                                ? 'bg-indigo-600 text-white' 
                                : 'text-slate-500 hover:text-slate-800'
                            }`}
                          >
                            {opt === 'Checked In' ? 'Queue (Checked In)' : opt}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Filtered appointments */}
                    {(() => {
                      const filtered = doctorActiveAppointments.filter(apt => {
                        if (doctorQueueFilter === 'All') return true;
                        return apt.status === doctorQueueFilter;
                      });

                      if (filtered.length === 0) {
                        return (
                          <div className="bg-white border border-slate-200 rounded-3xl p-12 text-center space-y-3">
                            <p className="text-slate-400 text-xs">No patients matching status "{doctorQueueFilter}" recorded in your files catalog.</p>
                          </div>
                        );
                      }

                      // Sorted by date/time sequence to determine queue position
                      const checkedInSortedList = [...doctorActiveAppointments]
                        .filter(a => a.status === 'Checked In')
                        .sort((a, b) => a.id.localeCompare(b.id));

                      return (
                        <div className="space-y-4">
                          {filtered.map((apt) => {
                            // Find checked in queue position
                            const queuePos = apt.status === 'Checked In' 
                              ? checkedInSortedList.findIndex(q => q.id === apt.id) + 1 
                              : null;

                            return (
                              <div
                                key={apt.id}
                                className={`bg-white border rounded-2xl p-5 shadow-xs transition relative flex flex-col justify-between text-left gap-4 hover:border-slate-300 ${
                                  apt.status === 'Checked In' ? 'ring-2 ring-indigo-650/10 border-indigo-200' :
                                  apt.status === 'Admitted' ? 'ring-2 ring-amber-650/10 border-amber-200' : 'border-slate-200'
                                }`}
                              >
                                {/* Priority & Status headers */}
                                <div className="flex flex-col sm:flex-row justify-between items-start gap-2 border-b border-slate-100 pb-3">
                                  <div>
                                    <div className="flex flex-wrap items-center gap-1.5">
                                      <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded uppercase tracking-wider ${
                                        apt.priority === 'Emergency' ? 'bg-rose-100 text-rose-700 animate-pulse border border-rose-200' :
                                        apt.priority === 'Urgent' ? 'bg-amber-100 text-amber-700 border border-amber-200' :
                                        'bg-teal-50 text-teal-700 border border-teal-200'
                                      }`}>
                                        Priority: {apt.priority}
                                      </span>

                                      {queuePos !== null && (
                                        <span className="text-[10px] font-mono font-extrabold bg-indigo-600 text-white px-2 py-0.5 rounded">
                                          Queue Position: Active #{queuePos}
                                        </span>
                                      )}
                                    </div>
                                    <h4 className="font-display font-black text-slate-900 text-base mt-2">{apt.patientName}</h4>
                                    <p className="text-xs text-slate-500 font-medium">Age: {apt.patientAge} Years • Contact: {apt.patientContact}</p>
                                  </div>

                                  <div className="flex flex-row sm:flex-col items-start sm:items-end gap-1.5 min-w-0">
                                    <span className={`text-[10px] font-mono font-black px-2.5 py-0.5 rounded-full ${
                                      apt.status === 'Confirmed' ? 'bg-emerald-50 text-emerald-800' :
                                      apt.status === 'Checked In' ? 'bg-indigo-50 text-indigo-850' :
                                      apt.status === 'Admitted' ? 'bg-amber-50 text-amber-850' :
                                      apt.status === 'Completed' ? 'bg-slate-100 text-slate-500' :
                                      'bg-rose-50 text-rose-850'
                                    }`}>
                                      ● {apt.status}
                                    </span>
                                    <span className="text-xs text-indigo-600 font-mono font-bold">{apt.date} at {apt.timeSlot}</span>
                                  </div>
                                </div>

                                {/* Symptoms Intake */}
                                <div className="p-3 bg-slate-50 border border-slate-150 rounded-xl space-y-1">
                                  <p className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-wider">Outlined Symptom Log</p>
                                  <p className="text-xs text-slate-650 leading-relaxed italic pr-4">"{apt.symptoms}"</p>
                                </div>

                                {/* Command center state progression controllers */}
                                <div className="pt-2 flex flex-wrap justify-between items-center gap-3">
                                  <span className="text-[10px] font-mono text-slate-400">ID Reference: {apt.id}</span>
                                  
                                  <div className="flex gap-2">
                                    {apt.status === 'Confirmed' && (
                                      <button
                                        onClick={() => {
                                          onUpdateAppointmentStatus(apt.id, 'Checked In');
                                        }}
                                        className="px-4 py-2 bg-indigo-600 hover:bg-slate-900 text-white rounded-xl text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                                      >
                                        <span>Check In Patient</span>
                                      </button>
                                    )}

                                    {apt.status === 'Checked In' && (
                                      <button
                                        onClick={() => {
                                          onUpdateAppointmentStatus(apt.id, 'Admitted');
                                        }}
                                        className="px-4 py-2 bg-amber-500 hover:bg-slate-900 text-white rounded-xl text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                                      >
                                        <span>Admit to Cabin</span>
                                      </button>
                                    )}

                                    {apt.status === 'Admitted' && (
                                      <button
                                        onClick={() => {
                                          if (confirm('Are you certain you wish to mark this clinical session as finished?')) {
                                            onUpdateAppointmentStatus(apt.id, 'Completed');
                                          }
                                        }}
                                        className="px-4.5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                                      >
                                        <Check className="w-4 h-4" />
                                        <span>Mark Completed</span>
                                      </button>
                                    )}

                                    {/* Cancellation for active progression states */}
                                    {(apt.status === 'Confirmed' || apt.status === 'Checked In' || apt.status === 'Admitted') && (
                                      <button
                                        onClick={() => {
                                          if (confirm('Are you certain you wish to cancel this scheduled checkup?')) {
                                            onUpdateAppointmentStatus(apt.id, 'Cancelled');
                                          }
                                        }}
                                        className="px-3.5 py-2 border border-slate-200 hover:bg-rose-50 hover:border-rose-200 text-slate-500 hover:text-rose-600 rounded-xl text-xs font-semibold transition cursor-pointer flex items-center gap-1"
                                      >
                                        <X className="w-3.5 h-3.5" />
                                        <span>No-Show / Cancel</span>
                                      </button>
                                    )}
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      );
                    })()}
                  </div>

                  {/* Right Column Queue Instructions Panel */}
                  <div className="lg:col-span-4 bg-white border border-slate-200 rounded-3xl p-5 space-y-4">
                    <h4 className="font-display font-bold text-slate-900 border-b border-slate-105 pb-3">Clinician Queue Guideline</h4>
                    <ul className="text-xs text-slate-600 space-y-3 list-disc pl-4 leading-relaxed">
                      <li>Use the <span className="font-bold text-indigo-650">Check In Patient</span> command when they report at physical reception or arrival grids.</li>
                      <li>Admission of a patient places them in <span className="font-bold text-amber-600">Active Consultation</span> status which isolates telemetry view.</li>
                      <li>Completing a session logs their report into HIPAA-safe databases.</li>
                      <li>Priority categories like <span className="font-mono bg-rose-50 text-rose-705 px-1 font-bold">Emergency</span> are always ranked higher in system queries.</li>
                    </ul>
                  </div>
                </div>
              )}

              {/* B. SHIFT AVAILABILITY & SLOTS SUB-TAB */}
              {doctorActiveSubTab === 'schedule' && activeDoctorData && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  
                  {/* Left panel: Add timeslots */}
                  <div className="lg:col-span-8 bg-white border border-slate-200 rounded-3xl p-5 space-y-6">
                    <div>
                      <h3 className="font-display font-extrabold text-slate-900 text-lg">Manage Consult Hour Time Slots</h3>
                      <p className="text-xs text-slate-500 mt-1">Configure active timeslots for patient online selection in booking flow.</p>
                    </div>

                    <div className="p-4 bg-indigo-50/50 border border-indigo-100 rounded-2xl space-y-4 text-xs">
                      <p className="font-bold text-slate-850 text-sm">Add New Open Timeslot Slot</p>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wide block">Cycle Classification</label>
                          <div className="flex bg-slate-200 p-0.5 rounded-lg select-none">
                            {(['morning', 'afternoon', 'evening'] as const).map((cat) => (
                              <button
                                key={cat}
                                type="button"
                                onClick={() => setSelectedSlotCategory(cat)}
                                className={`flex-1 text-center py-1.5 rounded-md text-[10px] font-black uppercase transition cursor-pointer ${
                                  selectedSlotCategory === cat ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:text-slate-800'
                                }`}
                              >
                                {cat}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="space-y-1 sm:col-span-2">
                          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wide block">Slot Hour String</label>
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={newSlotTime}
                              onChange={(e) => setNewSlotTime(e.target.value)}
                              placeholder="E.g., 11:15 AM or 03:45 PM"
                              className="flex-1 border border-slate-250 bg-white rounded-lg p-2 text-xs font-bold font-mono focus:outline-none focus:border-indigo-500"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                if (!newSlotTime.trim()) return;
                                onAddDoctorSlot(userSession.userId, selectedSlotCategory, newSlotTime.trim());
                                setNewSlotTime('');
                              }}
                              className="px-5 bg-indigo-600 hover:bg-slate-900 text-white rounded-lg text-xs font-bold transition cursor-pointer shrink-0"
                            >
                              Add Slot
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Display slots */}
                    <div className="space-y-4 pt-2">
                      <h4 className="font-display font-extrabold text-slate-900 text-sm border-b border-slate-100 pb-2">Active Timeslot Matrix</h4>
                      
                      {/* Morning */}
                      <div className="space-y-2">
                        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider font-mono">Morning Shifts ({activeDoctorData.slots.morning.length})</p>
                        {activeDoctorData.slots.morning.length > 0 ? (
                          <div className="flex flex-wrap gap-2">
                            {activeDoctorData.slots.morning.map(s => (
                              <span key={s} className="inline-flex items-center gap-1.5 bg-slate-50 border border-slate-200 text-slate-700 font-mono text-xs font-bold rounded-lg px-2.5 py-1">
                                <span>{s}</span>
                                <button type="button" onClick={() => onRemoveDoctorSlot(userSession.userId, 'morning', s)} className="text-rose-500 hover:text-rose-700 font-extrabold text-sm ml-1">×</button>
                              </span>
                            ))}
                          </div>
                        ) : (
                          <p className="text-xs text-slate-400 italic">No morning slots registered.</p>
                        )}
                      </div>

                      {/* Afternoon */}
                      <div className="space-y-2 pt-2">
                        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider font-mono">Afternoon Shifts ({activeDoctorData.slots.afternoon.length})</p>
                        {activeDoctorData.slots.afternoon.length > 0 ? (
                          <div className="flex flex-wrap gap-2">
                            {activeDoctorData.slots.afternoon.map(s => (
                              <span key={s} className="inline-flex items-center gap-1.5 bg-slate-50 border border-slate-200 text-slate-700 font-mono text-xs font-bold rounded-lg px-2.5 py-1">
                                <span>{s}</span>
                                <button type="button" onClick={() => onRemoveDoctorSlot(userSession.userId, 'afternoon', s)} className="text-rose-500 hover:text-rose-700 font-extrabold text-sm ml-1">×</button>
                              </span>
                            ))}
                          </div>
                        ) : (
                          <p className="text-xs text-slate-400 italic">No afternoon slots registered.</p>
                        )}
                      </div>

                      {/* Evening */}
                      <div className="space-y-2 pt-2">
                        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider font-mono">Evening Shifts ({activeDoctorData.slots.evening.length})</p>
                        {activeDoctorData.slots.evening.length > 0 ? (
                          <div className="flex flex-wrap gap-2">
                            {activeDoctorData.slots.evening.map(s => (
                              <span key={s} className="inline-flex items-center gap-1.5 bg-slate-50 border border-slate-200 text-slate-700 font-mono text-xs font-bold rounded-lg px-2.5 py-1">
                                <span>{s}</span>
                                <button type="button" onClick={() => onRemoveDoctorSlot(userSession.userId, 'evening', s)} className="text-rose-500 hover:text-rose-700 font-extrabold text-sm ml-1">×</button>
                              </span>
                            ))}
                          </div>
                        ) : (
                          <p className="text-xs text-slate-400 italic">No evening slots registered.</p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right Panel: Availability Days config */}
                  <div className="lg:col-span-4 bg-white border border-slate-200 rounded-3xl p-5 space-y-4 text-left">
                    <h3 className="font-display font-bold text-slate-900 border-b border-slate-100 pb-3">Available Weekdays</h3>
                    <p className="text-xs text-slate-500 leading-relaxed">Specify the weekly rotation days when your office accepts online bookings.</p>
                    
                    {/* Checkboxes days checklist */}
                    <div className="space-y-2 pt-2 text-xs">
                      {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((day) => {
                        const currentDays = activeDoctorData.availability;
                        const hasDay = currentDays.includes(day);
                        return (
                          <label key={day} className="flex items-center gap-2.5 p-2 bg-slate-50 hover:bg-slate-100/70 border border-slate-150 rounded-lg cursor-pointer">
                            <input
                              type="checkbox"
                              checked={hasDay}
                              className="rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer w-4 h-4"
                              onChange={() => {
                                const updatedDays = hasDay 
                                  ? currentDays.filter(d => d !== day)
                                  : [...currentDays, day];
                                if (onUpdateDoctorProfile) {
                                  onUpdateDoctorProfile(activeDoctorData.id, { availability: updatedDays });
                                }
                              }}
                            />
                            <span className="font-bold text-slate-700">{day}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* C. CLINICIAN PROFILE SETTINGS SUB-TAB */}
              {doctorActiveSubTab === 'profile' && activeDoctorData && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  
                  {/* Left Column - Live Cards visual preview */}
                  <div className="lg:col-span-4 space-y-6">
                    <div className="bg-white border border-slate-200 rounded-3xl p-5 text-center space-y-4">
                      <h4 className="font-display font-bold text-slate-900 text-sm border-b border-slate-150 pb-2.5">Citizen-Facing Preview</h4>
                      
                      <div className="relative w-28 h-28 mx-auto rounded-3xl overflow-hidden border border-slate-200 shadow-xs bg-slate-50">
                        <img 
                          src={docProfileForm.imageUrl || activeDoctorData.imageUrl} 
                          alt="Clinician Preview"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=300';
                          }}
                        />
                      </div>

                      <div className="space-y-1">
                        <h4 className="font-display font-black text-slate-900 text-base">{docProfileForm.name || activeDoctorData.name}</h4>
                        <p className="text-xs text-indigo-600 font-mono font-bold uppercase">{docProfileForm.specialty || activeDoctorData.specialty}</p>
                        <p className="text-xs text-slate-400 font-mono italic">{docProfileForm.qualification || activeDoctorData.qualification}</p>
                      </div>

                      <div className="pt-2 grid grid-cols-2 gap-2 text-xs">
                        <div className="bg-slate-50 p-2 rounded-xl text-center border border-slate-150">
                          <p className="text-[10px] text-slate-400 font-bold">FEES</p>
                          <p className="font-mono font-bold text-slate-800">${docProfileForm.consultationFee || activeDoctorData.consultationFee}</p>
                        </div>
                        <div className="bg-slate-50 p-2 rounded-xl text-center border border-slate-150">
                          <p className="text-[10px] text-slate-400 font-bold">EXPERIENCE</p>
                          <p className="font-bold text-slate-800">{docProfileForm.experience || activeDoctorData.experience} Years</p>
                        </div>
                      </div>

                      <div className="text-xs bg-indigo-50 text-indigo-800 rounded-xl p-3 text-left leading-relaxed">
                        <p className="font-bold">Automated Location Hub:</p>
                        <p className="font-semibold text-slate-700 font-mono mt-0.5">
                          {hospitals.find(h => h.id === docProfileForm.hospitalId)?.name || activeDoctorData.hospitalName}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Right Column - Profile Editor Form */}
                  <div className="lg:col-span-8 bg-white border border-slate-200 rounded-3xl p-6 md:p-8">
                    <div className="border-b border-slate-100 pb-4 mb-6">
                      <h3 className="font-display font-extrabold text-slate-950 text-lg">Update Registry Profile Information</h3>
                      <p className="text-xs text-slate-550">Edit clinical licenses, medical credentials, consult fees, or hospital affiliations.</p>
                    </div>

                    <form 
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!docProfileForm.name.trim()) return;
                        const targetHosp = hospitals.find(h => h.id === docProfileForm.hospitalId);
                        if (onUpdateDoctorProfile) {
                          onUpdateDoctorProfile(activeDoctorData.id, {
                            name: docProfileForm.name,
                            specialty: docProfileForm.specialty,
                            qualification: docProfileForm.qualification,
                            experience: Number(docProfileForm.experience),
                            consultationFee: Number(docProfileForm.consultationFee),
                            hospitalId: docProfileForm.hospitalId,
                            hospitalName: targetHosp ? targetHosp.name : activeDoctorData.hospitalName,
                            location: targetHosp ? `${targetHosp.city}, ${targetHosp.state}` : activeDoctorData.location,
                            imageUrl: docProfileForm.imageUrl || activeDoctorData.imageUrl
                          });
                          alert('Signature registry updated successfully inside physical Acrocare memory!');
                        }
                      }} 
                      className="space-y-4 text-xs font-sans"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {/* Name */}
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-slate-700">Full Signature Roster Name</label>
                          <input
                            type="text"
                            required
                            value={docProfileForm.name}
                            onChange={(e) => setDocProfileForm({ ...docProfileForm, name: e.target.value })}
                            className="w-full pl-3 pr-3 py-2 border border-slate-200 bg-slate-50 rounded-xl focus:outline-none font-bold"
                          />
                        </div>

                        {/* Specialty Dropdown */}
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-slate-700">Specialty Field Category</label>
                          <select
                            value={docProfileForm.specialty}
                            onChange={(e) => setDocProfileForm({ ...docProfileForm, specialty: e.target.value })}
                            className="w-full pl-3 pr-3 py-2 border border-slate-200 bg-[#f8fafc] rounded-xl font-bold"
                          >
                            <option value="Cardiology">Cardiology Department</option>
                            <option value="Pediatrics">Pediatrics Department</option>
                            <option value="Neurology">Neurology Department</option>
                            <option value="Orthopedics">Orthopedics Department</option>
                            <option value="General Medicine">General Family Medicine</option>
                            <option value="Dermatology">Dermatology Board</option>
                          </select>
                        </div>

                        {/* Qualification */}
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-slate-700">Clinician Qualifications</label>
                          <input
                            type="text"
                            required
                            value={docProfileForm.qualification}
                            onChange={(e) => setDocProfileForm({ ...docProfileForm, qualification: e.target.value })}
                            className="w-full pl-3 pr-3 py-2 border border-slate-200 bg-slate-50 rounded-xl focus:outline-none"
                          />
                        </div>

                        {/* Experience */}
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-slate-700">Experience (Years in Practice)</label>
                          <input
                            type="number"
                            required
                            min={1}
                            max={60}
                            value={docProfileForm.experience}
                            onChange={(e) => setDocProfileForm({ ...docProfileForm, experience: Number(e.target.value) })}
                            className="w-full pl-3 pr-3 py-2 border border-slate-200 bg-slate-50 rounded-xl focus:outline-none font-mono font-bold"
                          />
                        </div>

                        {/* Consultation Fee */}
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-slate-700">Private Consultation Fee ($ USD)</label>
                          <input
                            type="number"
                            required
                            min={10}
                            max={1000}
                            value={docProfileForm.consultationFee}
                            onChange={(e) => setDocProfileForm({ ...docProfileForm, consultationFee: Number(e.target.value) })}
                            className="w-full pl-3 pr-3 py-2 border border-slate-200 bg-slate-50 rounded-xl focus:outline-none font-mono font-bold"
                          />
                        </div>

                        {/* Image URL */}
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-slate-700">Professional Photo Image URL</label>
                          <input
                            type="text"
                            required
                            value={docProfileForm.imageUrl}
                            onChange={(e) => setDocProfileForm({ ...docProfileForm, imageUrl: e.target.value })}
                            className="w-full pl-3 pr-3 py-2 border border-slate-200 bg-slate-50 rounded-xl focus:outline-none font-mono"
                          />
                        </div>

                        {/* Hospital Station Assignment */}
                        <div className="space-y-1.5 sm:col-span-2">
                          <label className="text-xs font-bold text-slate-700 font-sans block">Primary Affiliated Hospital Hub Station</label>
                          <select
                            value={docProfileForm.hospitalId}
                            onChange={(e) => setDocProfileForm({ ...docProfileForm, hospitalId: e.target.value })}
                            className="w-full pl-3 pr-3 py-2.5 border border-slate-200 bg-[#f8fafc] rounded-xl font-bold"
                          >
                            {hospitals.map((hosp) => (
                              <option key={hosp.id} value={hosp.id}>{hosp.name} • {hosp.city}</option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="pt-6 border-t border-slate-100 flex justify-end">
                        <button
                          type="submit"
                          className="px-6 py-3 bg-indigo-600 hover:bg-slate-900 text-white rounded-xl text-xs font-extrabold transition cursor-pointer shadow-sm"
                        >
                          Save Profile Changes
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 3. MASTER NATIONAL ADMINISTRATOR PORTAL */}
          {userSession.role === 'Admin' && (
            <div className="space-y-6 text-left">
              
              {/* Admin Portal Header Card */}
              <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-xs">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div>
                    <h2 className="font-display font-extrabold text-slate-900 text-xl flex items-center gap-2">
                       <span>Corporate Operations Roster Dashboard</span>
                    </h2>
                    <p className="text-slate-550 text-xs mt-1">
                      Central control room to override appointment queues, supervise national hospital stations, register specialist doctors, and review telemetry databases.
                    </p>
                  </div>

                  {/* Sub-Tabs Nav */}
                  <div className="flex flex-wrap bg-slate-100 p-1 rounded-xl select-none gap-0.5">
                    {(['analytics', 'hospitals', 'doctors', 'queue', 'profile'] as const).map((tab) => (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => setAdminActiveSubTab(tab)}
                        className={`text-center px-3 py-1.5 rounded-lg text-[10px] sm:text-xs font-black uppercase transition-all cursor-pointer ${
                          adminActiveSubTab === tab 
                            ? 'bg-indigo-600 text-white shadow-xs' 
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {tab === 'analytics' && '📊 Analytics & SQL'}
                        {tab === 'hospitals' && '🏢 Stations'}
                        {tab === 'doctors' && '🩺 Doctor Rota'}
                        {tab === 'queue' && '📞 Central Queue'}
                        {tab === 'profile' && '👮 Authority Profile'}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Authority Signature Badge */}
                <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-mono">
                  <span>Authorized Operator: <span className="font-bold text-slate-800">{adminProfile.name}</span></span>
                  <span className="text-emerald-600 font-bold">● Security: Level-9 Super-Admin Certificate</span>
                </div>
              </div>

              {/* A. ANALYTICS & DATABASE SCHEMAS SUB-TAB */}
              {adminActiveSubTab === 'analytics' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <div className="p-4 bg-white border border-slate-200 rounded-2xl">
                      <p className="text-[10px] font-mono font-bold text-slate-400 uppercase">National Stations</p>
                      <p className="text-3xl font-extrabold font-mono text-indigo-700 mt-1">{hospitals.length}</p>
                      <p className="text-[10px] text-slate-400 mt-1">Hospitals online</p>
                    </div>
                    <div className="p-4 bg-white border border-slate-200 rounded-2xl">
                      <p className="text-[10px] font-mono font-bold text-slate-400 uppercase">Specialist Roster</p>
                      <p className="text-3xl font-extrabold font-mono text-indigo-700 mt-1">{doctors.length}</p>
                      <p className="text-[10px] text-slate-400 mt-1">Physicians cataloged</p>
                    </div>
                    <div className="p-4 bg-white border border-slate-200 rounded-2xl">
                      <p className="text-[10px] font-mono font-bold text-slate-400 uppercase">Outpatient Telemetries</p>
                      <p className="text-3xl font-extrabold font-mono text-emerald-600 mt-1">{appointments.length}</p>
                      <p className="text-[10px] text-slate-400 mt-1">Bookings captured</p>
                    </div>
                    <div className="p-4 bg-white border border-slate-200 rounded-2xl">
                      <p className="text-[10px] font-mono font-bold text-slate-400 uppercase">Active Queues</p>
                      <p className="text-3xl font-extrabold font-mono text-amber-500 mt-1">
                        {appointments.filter(a => a.status === 'Checked In').length} Patients
                      </p>
                      <p className="text-[10px] text-slate-400 mt-1">Awaiting cabin care</p>
                    </div>
                  </div>

                  {/* Relational DDL Blueprint */}
                  <div id="database-blueprint-tab" className="bg-slate-950 text-white rounded-3xl p-6 md:p-8 space-y-6 border border-slate-800 relative shadow-xl overflow-hidden">
                    <div className="absolute right-0 top-0 w-96 h-96 bg-teal-500/5 rounded-full blur-3xl pointer-events-none" />
                    
                    <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-slate-800 pb-5">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <Database className="w-5 h-5 text-teal-400 shrink-0" />
                          <span className="text-xs font-bold font-mono tracking-wider text-teal-400">DATABASE INTEGRITY SCHEMAS</span>
                        </div>
                        <h2 className="font-display text-xl sm:text-2xl font-black text-white">Relational DDL Blueprint Suggested</h2>
                        <p className="text-xs text-slate-400">
                          Standard PostgreSQL schema definitions establishing direct FK mapping and cluster search indexes.
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={handleCopySQLAction}
                        className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-350 hover:text-white border border-slate-700 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer select-none"
                      >
                        {copiedNotification ? <Check className="w-4 h-4 text-emerald-400 animate-pulse" /> : <Code className="w-4 h-4" />}
                        <span>{copiedNotification ? 'SQL Copied!' : 'Copy SQL Script'}</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-xs text-slate-400 leading-relaxed">
                      <div className="space-y-1 bg-slate-900 p-4 rounded-xl border border-slate-800">
                        <p className="font-bold text-white uppercase font-display text-xs">A. Fast Location Search</p>
                        <p>Includes lookup index (<code className="font-mono text-teal-300">city, state</code>) on hospitals table to allow O(1) query latency nationwide.</p>
                      </div>
                      <div className="space-y-1 bg-slate-900 p-4 rounded-xl border border-slate-800">
                        <p className="font-bold text-white uppercase font-display text-xs">B. Relational Referrals</p>
                        <p>Strict cascading <code className="font-mono text-teal-300">Foreign Key</code> rules linking Clinics to their respective Doctor directory pools.</p>
                      </div>
                      <div className="space-y-1 bg-slate-900 p-4 rounded-xl border border-slate-800">
                        <p className="font-bold text-white uppercase font-display text-xs">C. HIPAA Security Isolation</p>
                        <p>Demarcated separation between private hashes and clinical checklist logs keeping customer details isolated.</p>
                      </div>
                    </div>

                    <div className="relative">
                      <div className="max-h-60 overflow-y-auto rounded-xl border border-slate-800 bg-slate-950 p-4 font-mono text-[10px] leading-relaxed text-slate-400 scrollbar-thin">
                        <pre className="whitespace-pre">{postgres_schema_sql}</pre>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* B. FACILITIES DIRECTORIES SUB-TAB */}
              {adminActiveSubTab === 'hospitals' && (
                <div className="space-y-6">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                      <h3 className="font-display font-extrabold text-slate-905 text-lg">Hospital Facility Registries</h3>
                      <p className="text-xs text-slate-500">Live directory of active medical hubs registered nationwide.</p>
                    </div>
                    
                    <button
                      type="button"
                      onClick={() => setShowAddHospitalModal(true)}
                      className="px-4.5 py-3 bg-indigo-650 hover:bg-indigo-750 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-md"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Register New Station Hub</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {hospitals.map((hosp) => (
                      <div key={hosp.id} className="bg-white border border-slate-200 rounded-3xl p-5 hover:border-slate-350 transition relative overflow-hidden flex flex-col justify-between">
                        <div className="space-y-3">
                          <div className="h-28 w-full bg-slate-100 rounded-2xl overflow-hidden relative border border-slate-150">
                            <img src={hosp.imageUrl} alt={hosp.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                            <span className="absolute right-3 top-3 bg-white/95 text-indigo-700 font-mono text-[9px] font-black tracking-normal px-2 py-0.5 rounded-md border border-slate-150">
                              {hosp.type} CLASS
                            </span>
                          </div>

                          <div className="space-y-1">
                            <h4 className="font-display font-black text-slate-950 text-sm truncate">{hosp.name}</h4>
                            <p className="text-xs text-slate-550 font-medium font-mono">{hosp.city}, {hosp.state}</p>
                            <p className="text-xs text-slate-400 font-medium font-mono">{hosp.phone} • {hosp.rating} ★</p>
                          </div>

                          <div className="flex flex-wrap gap-1">
                            {hosp.facilities.map((fac) => (
                              <span key={fac} className="bg-slate-50 text-[9px] font-bold text-slate-500 border border-slate-150 rounded px-1.5 py-0.5">
                                {fac}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="pt-4 border-t border-slate-100 mt-4 flex justify-between items-center text-[10px] font-mono text-slate-400">
                          <span>Hub ID: {hosp.id}</span>
                          <span className="text-teal-650 font-bold">Activated</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* C. CLINICIANS ROSTER & AVAILABLE SLOTS MANAGER */}
              {adminActiveSubTab === 'doctors' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  
                  {/* Left panel: List search select */}
                  <div className="lg:col-span-6 bg-white border border-slate-200 rounded-3xl p-5 space-y-6">
                    <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
                      <div>
                        <h3 className="font-display font-extrabold text-slate-900 text-base">Clinicians Registrar ({doctors.length})</h3>
                        <p className="text-xs text-slate-500">Configure appointment timeslots for any expert.</p>
                      </div>

                      <button
                        onClick={() => setShowAddDoctorModal(true)}
                        className="px-3.5 py-2.5 bg-indigo-600 hover:bg-slate-900 text-white rounded-xl text-[10px] font-extrabold transition cursor-pointer select-none"
                      >
                        Add Specialist
                      </button>
                    </div>

                    {/* Search box */}
                    <div className="relative">
                      <input
                        type="text"
                        value={adminDoctorSearchText}
                        onChange={(e) => setAdminDoctorSearchText(e.target.value)}
                        placeholder="Search roster by physician name or specialty..."
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs text-slate-850 pl-3 focus:outline-none focus:border-indigo-500"
                      />
                    </div>

                    {/* Scrollable list */}
                    <div className="space-y-3.5 max-h-96 overflow-y-auto scrollbar-thin pr-1">
                      {doctors.filter(d => {
                        const s = adminDoctorSearchText.toLowerCase();
                        return d.name.toLowerCase().includes(s) || d.specialty.toLowerCase().includes(s);
                      }).map((doc) => {
                        const isSelected = adminSelectedDoctorForSlots === doc.id;
                        return (
                          <div
                            key={doc.id}
                            onClick={() => setAdminSelectedDoctorForSlots(doc.id)}
                            className={`p-3.5 rounded-xl border transition text-xs cursor-pointer text-left relative flex items-center justify-between gap-4 ${
                              isSelected 
                                ? 'bg-indigo-50/50 border-indigo-400 ring-1 ring-indigo-400/20' 
                                : 'bg-white border-slate-150 hover:bg-slate-50/50'
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <img src={doc.imageUrl} alt={doc.name} className="w-10 h-10 rounded-xl object-cover border border-slate-200" referrerPolicy="no-referrer" />
                              <div className="min-w-0">
                                <h4 className="font-bold text-slate-900 truncate">{doc.name}</h4>
                                <p className="text-[10px] text-indigo-750 font-mono font-bold mt-0.5">{doc.specialty} • {doc.qualification}</p>
                                <p className="text-[10px] text-slate-500 truncate mt-0.5">{doc.hospitalName}</p>
                              </div>
                            </div>

                            <span className="text-[10px] font-mono font-bold text-slate-400">
                              Slots: {doc.slots.morning.length + doc.slots.afternoon.length + doc.slots.evening.length}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Right panel: override slot availability for selected doctor */}
                  <div className="lg:col-span-6 bg-white border border-slate-200 rounded-3xl p-5 space-y-6">
                    {adminSelectedDoctorForSlots ? (
                      (() => {
                        const matchedDoc = doctors.find(d => d.id === adminSelectedDoctorForSlots);
                        if (!matchedDoc) return <p className="text-xs text-slate-400">Select a specialist doctor from lists to control slots.</p>;
                        return (
                          <div className="space-y-5">
                            <div className="border-b border-slate-100 pb-3">
                              <h4 className="font-display font-extrabold text-slate-950 text-base">Schedule Rota Control Panels</h4>
                              <p className="text-xs text-slate-500 mt-1">Sovereign overrides for: <span className="font-bold text-indigo-700">{matchedDoc.name}</span></p>
                            </div>

                            {/* Add Inline Slots */}
                            <div className="p-3 bg-slate-50 border border-slate-150 rounded-xl space-y-3.5 text-xs">
                              <p className="font-bold text-slate-800">Add Open Hour Roster</p>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                <select
                                  value={selectedSlotCategory}
                                  onChange={(e) => setSelectedSlotCategory(e.target.value as any)}
                                  className="border border-slate-250 bg-white rounded-lg p-2 font-bold"
                                >
                                  <option value="morning">Morning Cycle</option>
                                  <option value="afternoon">Afternoon Cycle</option>
                                  <option value="evening">Evening Cycle</option>
                                </select>
                                <div className="flex gap-1.5">
                                  <input
                                    type="text"
                                    value={newSlotTime}
                                    onChange={(e) => setNewSlotTime(e.target.value)}
                                    placeholder="E.g., 08:30 AM"
                                    className="flex-1 border border-slate-250 bg-white rounded-lg p-2 font-mono font-bold focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                  />
                                  <button
                                    onClick={() => {
                                      if (!newSlotTime.trim()) return;
                                      onAddDoctorSlot(matchedDoc.id, selectedSlotCategory, newSlotTime.trim());
                                      setNewSlotTime('');
                                    }}
                                    className="px-3 bg-indigo-600 hover:bg-slate-900 text-white font-bold rounded-lg"
                                  >
                                    Add
                                  </button>
                                </div>
                              </div>
                            </div>

                            {/* View / Clear existing slots */}
                            <div className="space-y-3">
                              <div>
                                <p className="text-[10px] font-bold text-slate-400 uppercase font-mono tracking-wider">Morning Slots</p>
                                <div className="flex flex-wrap gap-1.5 mt-1.5">
                                  {matchedDoc.slots.morning.map(s => (
                                    <span key={s} className="inline-flex items-center gap-1 bg-slate-50 border border-indigo-100 text-slate-700 font-mono text-[10px] font-bold rounded-md px-1.5 py-0.5">
                                      <span>{s}</span>
                                      <button onClick={() => onRemoveDoctorSlot(matchedDoc.id, 'morning', s)} className="text-rose-500 hover:text-rose-700 font-extrabold text-xs ml-1">×</button>
                                    </span>
                                  ))}
                                  {matchedDoc.slots.morning.length === 0 && <span className="text-[10px] text-slate-400 italic">None</span>}
                                </div>
                              </div>

                              <div className="pt-2">
                                <p className="text-[10px] font-bold text-slate-400 uppercase font-mono tracking-wider">Afternoon Slots</p>
                                <div className="flex flex-wrap gap-1.5 mt-1.5">
                                  {matchedDoc.slots.afternoon.map(s => (
                                    <span key={s} className="inline-flex items-center gap-1 bg-slate-50 border border-indigo-100 text-slate-700 font-mono text-[10px] font-bold rounded-md px-1.5 py-0.5">
                                      <span>{s}</span>
                                      <button onClick={() => onRemoveDoctorSlot(matchedDoc.id, 'afternoon', s)} className="text-rose-500 hover:text-rose-700 font-extrabold text-xs ml-1">×</button>
                                    </span>
                                  ))}
                                  {matchedDoc.slots.afternoon.length === 0 && <span className="text-[10px] text-slate-400 italic">None</span>}
                                </div>
                              </div>

                              <div className="pt-2">
                                <p className="text-[10px] font-bold text-slate-400 uppercase font-mono tracking-wider">Evening Slots</p>
                                <div className="flex flex-wrap gap-1.5 mt-1.5">
                                  {matchedDoc.slots.evening.map(s => (
                                    <span key={s} className="inline-flex items-center gap-1 bg-slate-50 border border-indigo-100 text-slate-700 font-mono text-[10px] font-bold rounded-md px-1.5 py-0.5">
                                      <span>{s}</span>
                                      <button onClick={() => onRemoveDoctorSlot(matchedDoc.id, 'evening', s)} className="text-rose-500 hover:text-rose-700 font-extrabold text-xs ml-1">×</button>
                                    </span>
                                  ))}
                                  {matchedDoc.slots.evening.length === 0 && <span className="text-[10px] text-slate-400 italic">None</span>}
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })()
                    ) : (
                      <div className="py-12 text-center text-slate-400 flex flex-col items-center justify-center space-y-2">
                        <BadgeInfo className="w-8 h-8 text-slate-300" />
                        <p className="text-xs">No doctor selected. Simply click on any roster physician to override timeslots.</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* D. CENTRAL QUEUE DISPATCH BOARD */}
              {adminActiveSubTab === 'queue' && (
                <div className="space-y-6">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-4">
                    <div>
                      <h3 className="font-display font-black text-slate-950 text-lg">Central Dispatcher Clinic Queue</h3>
                      <p className="text-xs text-slate-500"> центра receptionist module supervising queues across all hospitals nationally.</p>
                    </div>

                    {/* Filter queue by status */}
                    <div className="flex p-0.5 bg-slate-100 rounded-lg select-none">
                      {(['All', 'Confirmed', 'Checked In', 'Admitted', 'Completed', 'Cancelled'] as const).map(f => (
                        <button
                          key={f}
                          onClick={() => setAdminQueueFilter(f)}
                          className={`px-3 py-1.5 text-[10px] font-bold uppercase rounded-lg cursor-pointer ${
                            adminQueueFilter === f ? 'bg-indigo-650 text-white' : 'text-slate-500 hover:text-slate-800'
                          }`}
                        >
                          {f === 'Checked In' ? 'Queue (Checked In)' : f}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Appointments grid */}
                  {(() => {
                    const filteredApts = appointments.filter(apt => {
                      if (adminQueueFilter === 'All') return true;
                      return apt.status === adminQueueFilter;
                    });

                    if (filteredApts.length === 0) {
                      return (
                        <div className="bg-white border border-slate-150 rounded-2xl p-12 text-center text-slate-400 text-xs">
                          No nationwide bookings matching status "{adminQueueFilter}" were captured.
                        </div>
                      );
                    }

                    return (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {filteredApts.map((apt) => (
                          <div
                            key={apt.id}
                            className={`p-4 bg-white border rounded-2xl relative shadow-xs text-xs space-y-3.5 text-slate-700 text-left ${
                              apt.priority === 'Emergency' ? 'border-l-4 border-l-rose-600' :
                              apt.priority === 'Urgent' ? 'border-l-4 border-l-amber-500' : 'border-l-4 border-l-teal-500'
                            }`}
                          >
                            <div className="flex justify-between items-start border-b border-slate-100 pb-2">
                              <div>
                                <h4 className="font-bold text-slate-900 text-sm">{apt.patientName} (Age: {apt.patientAge})</h4>
                                <p className="text-slate-400 text-[10px] font-mono">{apt.patientContact} • ID: {apt.id}</p>
                              </div>
                              <span className={`px-2 py-0.5 text-[9px] font-mono font-bold rounded uppercase tracking-wider ${
                                apt.priority === 'Emergency' ? 'bg-rose-100 text-rose-700 animate-pulse' :
                                apt.priority === 'Urgent' ? 'bg-amber-100 text-amber-700' : 'bg-teal-50 text-teal-700'
                              }`}>
                                {apt.priority}
                              </span>
                            </div>

                            <div className="grid grid-cols-2 gap-2 text-[11px] leading-relaxed">
                              <div>
                                <p className="font-bold text-slate-400 uppercase text-[9px]">Station Hospital</p>
                                <p className="font-semibold text-slate-800 truncate">{apt.hospitalName}</p>
                              </div>
                              <div>
                                <p className="font-bold text-slate-400 uppercase text-[9px]">Physician Allocated</p>
                                <p className="font-semibold text-indigo-700 truncate">{apt.doctorName}</p>
                              </div>
                              <div>
                                <p className="font-bold text-slate-400 uppercase text-[9px]">Timeslot Log</p>
                                <p className="font-medium text-slate-700">{apt.date} • {apt.timeSlot}</p>
                              </div>
                              <div>
                                <p className="font-bold text-slate-400 uppercase text-[9px]">Current Status Flow</p>
                                <p className="font-bold text-indigo-600">{apt.status}</p>
                              </div>
                            </div>

                            {/* Symptoms */}
                            <p className="italic text-slate-500 p-2 bg-slate-50 border border-slate-150 rounded-lg">
                              Symptom card: "{apt.symptoms}"
                            </p>

                            {/* Dynamic status modification buttons */}
                            <div className="flex gap-2 justify-end pt-1">
                              {apt.status === 'Confirmed' && (
                                <button
                                  onClick={() => onUpdateAppointmentStatus(apt.id, 'Checked In')}
                                  className="px-2.5 py-1.5 bg-indigo-650 hover:bg-slate-900 text-white rounded-lg text-[10px] font-bold"
                                >
                                  Check In Patient
                                </button>
                              )}
                              {apt.status === 'Checked In' && (
                                <button
                                  onClick={() => onUpdateAppointmentStatus(apt.id, 'Admitted')}
                                  className="px-2.5 py-1.5 bg-amber-500 hover:bg-slate-900 text-white rounded-lg text-[10px] font-bold"
                                >
                                  Admit to Cabin
                                </button>
                              )}
                              {apt.status === 'Admitted' && (
                                <button
                                  onClick={() => onUpdateAppointmentStatus(apt.id, 'Completed')}
                                  className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[10px] font-bold"
                                >
                                  Mark Completed
                                </button>
                              )}
                              {(apt.status === 'Confirmed' || apt.status === 'Checked In' || apt.status === 'Admitted') && (
                                <button
                                  onClick={() => {
                                    if (confirm('Cancel this booking in database registries?')) {
                                      onUpdateAppointmentStatus(apt.id, 'Cancelled');
                                    }
                                  }}
                                  className="px-2 border border-slate-200 text-slate-500 hover:bg-rose-50 hover:text-rose-600 rounded-lg text-[10px] font-medium"
                                >
                                  Cancel
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    );
                  })()}
                </div>
              )}

              {/* E. AUTHORITY PROFILE SETTINGS */}
              {adminActiveSubTab === 'profile' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  
                  {/* Left Column visual preview card */}
                  <div className="lg:col-span-4 bg-white border border-slate-200 rounded-3xl p-5 text-center space-y-4">
                    <h4 className="font-display font-bold text-slate-900 text-xs border-b border-slate-150 pb-2.5">Security Credentials Badge</h4>
                    
                    <div className="w-20 h-20 bg-slate-900 text-indigo-400 rounded-full flex items-center justify-center mx-auto shadow-sm ring-4 ring-indigo-50 border border-indigo-200">
                      <Shield className="w-10 h-10 shrink-0 text-indigo-400" />
                    </div>

                    <div className="space-y-1">
                      <h4 className="font-display font-extrabold text-slate-900 text-base">{adminProfile.name}</h4>
                      <p className="text-xs text-indigo-700 font-bold font-mono">{adminProfile.title}</p>
                      <p className="text-[10px] text-slate-400 font-mono italic">{adminProfile.email}</p>
                    </div>

                    <div className="bg-slate-50 p-3 rounded-xl text-left text-[11px] leading-relaxed border border-slate-150 font-mono">
                      <p className="font-bold text-indigo-805">AUTHORITY CLEARANCE:</p>
                      <p className="text-slate-800 font-bold mt-0.5">{adminProfile.clearance}</p>
                      
                      <p className="font-bold text-indigo-805 mt-2">ASSIGNED HUB COMPLEX:</p>
                      <p className="text-slate-800 mt-0.5">{adminProfile.assignedRegion}</p>
                    </div>
                  </div>

                  {/* Right Column: Profile modifier */}
                  <div className="lg:col-span-8 bg-white border border-slate-200 rounded-3xl p-6 md:p-8">
                    <div className="border-b border-slate-100 pb-3 mb-5">
                      <h3 className="font-display font-extrabold text-slate-950 text-lg">Modify Administrator Authority Metadata</h3>
                      <p className="text-xs text-slate-500">Set clearance levels, official signatures, and hub assignments across the system.</p>
                    </div>

                    {isAdminProfileEditing ? (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          setAdminProfile(adminProfileForm);
                          localStorage.setItem('cn_admin_profile', JSON.stringify(adminProfileForm));
                          setIsAdminProfileEditing(false);
                          alert('Administrative integrity credentials refreshed successfully!');
                        }}
                        className="space-y-4 text-xs"
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-700">Official Roster Name</label>
                            <input
                              type="text"
                              required
                              value={adminProfileForm.name}
                              onChange={(e) => setAdminProfileForm({ ...adminProfileForm, name: e.target.value })}
                              className="w-full pl-3 pr-3 py-2 border border-slate-200 bg-slate-50 rounded-xl focus:outline-none"
                            />
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-700">Operational Title</label>
                            <input
                              type="text"
                              required
                              value={adminProfileForm.title}
                              onChange={(e) => setAdminProfileForm({ ...adminProfileForm, title: e.target.value })}
                              className="w-full pl-3 pr-3 py-2 border border-slate-200 bg-slate-50 rounded-xl focus:outline-none"
                            />
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-700">Official Email Gateway</label>
                            <input
                              type="email"
                              required
                              value={adminProfileForm.email}
                              onChange={(e) => setAdminProfileForm({ ...adminProfileForm, email: e.target.value })}
                              className="w-full pl-3 pr-3 py-2 border border-slate-200 bg-slate-50 rounded-xl focus:outline-none"
                            />
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-700">Assigned Geographical Hub Complex</label>
                            <input
                              type="text"
                              required
                              value={adminProfileForm.assignedRegion}
                              onChange={(e) => setAdminProfileForm({ ...adminProfileForm, assignedRegion: e.target.value })}
                              className="w-full pl-3 pr-3 py-2 border border-slate-200 bg-slate-50 rounded-xl focus:outline-none"
                            />
                          </div>
                        </div>

                        <div className="flex justify-end gap-2 pt-4">
                          <button
                            type="button"
                            onClick={() => setIsAdminProfileEditing(false)}
                            className="px-4 py-2 border border-slate-200 rounded-xl"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            className="px-5 py-2 bg-indigo-655 hover:bg-slate-900 text-white font-extrabold rounded-xl"
                          >
                            Save Credentials
                          </button>
                        </div>
                      </form>
                    ) : (
                      <div className="space-y-6">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                          <div>
                            <p className="text-slate-400 font-mono uppercase text-[9px]">Official Signature</p>
                            <p className="font-bold text-slate-800 text-sm mt-0.5">{adminProfile.name}</p>
                          </div>
                          <div>
                            <p className="text-slate-400 font-mono uppercase text-[9px]">Regulatory Title</p>
                            <p className="font-semibold text-slate-800 text-sm mt-0.5">{adminProfile.title}</p>
                          </div>
                          <div>
                            <p className="text-slate-400 font-mono uppercase text-[9px]">Email Gate</p>
                            <p className="font-medium text-slate-800 text-sm mt-0.5">{adminProfile.email}</p>
                          </div>
                          <div>
                            <p className="text-slate-400 font-mono uppercase text-[9px]">Operational Node</p>
                            <p className="font-medium text-slate-800 text-sm mt-0.5">{adminProfile.assignedRegion}</p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            setAdminProfileForm({ ...adminProfile });
                            setIsAdminProfileEditing(true);
                          }}
                          className="px-5 py-2.5 bg-indigo-600 hover:bg-slate-900 text-white font-extrabold rounded-xl"
                        >
                          Modify Security Record
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* REGISTER HOSPITAL MODAL (Admin only) */}
          {showAddHospitalModal && (
            <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
              <form onSubmit={handleAddHospitalSubmit} className="bg-white rounded-3xl w-full max-w-lg overflow-hidden p-6 md:p-8 space-y-5 text-left animate-slideUp shadow-2xl border border-slate-100">
                <div className="flex justify-between items-start border-b border-slate-150 pb-3">
                  <div>
                    <h3 className="font-display font-extrabold text-slate-950 text-lg">Register National Hospital Hub</h3>
                    <p className="text-xs text-slate-500">Insert certified physical metrics into live gateways.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowAddHospitalModal(false)}
                    className="p-1 px-1.5 border border-slate-200 rounded-md hover:bg-slate-50 font-bold"
                  >
                    ×
                  </button>
                </div>

                <div className="space-y-3 TEXT-xs">
                  {/* Name */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">Hub Name</label>
                    <input
                      type="text"
                      required
                      value={hospForm.name}
                      onChange={(e) => setHospForm({ ...hospForm, name: e.target.value })}
                      placeholder="E.g., Seattle Swedish General Hospital"
                      className="w-full border border-slate-250 bg-slate-50 rounded-lg p-2 text-xs focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    {/* City */}
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700">City</label>
                      <input
                        type="text"
                        required
                        value={hospForm.city}
                        onChange={(e) => setHospForm({ ...hospForm, city: e.target.value })}
                        placeholder="E.g., Seattle"
                        className="w-full border border-slate-250 bg-slate-50 rounded-lg p-2 text-xs focus:outline-none"
                      />
                    </div>
                    {/* State */}
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700">State Code</label>
                      <input
                        type="text"
                        required
                        maxLength={2}
                        value={hospForm.state}
                        onChange={(e) => setHospForm({ ...hospForm, state: e.target.value.toUpperCase() })}
                        placeholder="E.g., WA"
                        className="w-full border border-slate-250 bg-slate-50 rounded-lg p-2 text-xs focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Address */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">Street Address</label>
                    <input
                      type="text"
                      required
                      value={hospForm.address}
                      onChange={(e) => setHospForm({ ...hospForm, address: e.target.value })}
                      placeholder="E.g., 805 First Avenue, Medical Hill"
                      className="w-full border border-slate-250 bg-slate-50 rounded-lg p-2 text-xs focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    {/* Phone */}
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700">Regulatory Helpline</label>
                      <input
                        type="text"
                        required
                        value={hospForm.phone}
                        onChange={(e) => setHospForm({ ...hospForm, phone: e.target.value })}
                        placeholder="E.g., +1 (206) 555-0105"
                        className="w-full border border-slate-250 bg-slate-50 rounded-lg p-2 text-xs focus:outline-none"
                      />
                    </div>
                    {/* Class Type */}
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700">Facility Type Class</label>
                      <select
                        value={hospForm.type}
                        onChange={(e) => setHospForm({ ...hospForm, type: e.target.value as any })}
                        className="w-full border border-slate-250 bg-slate-55 rounded-lg p-2 text-xs"
                      >
                        <option value="Private">Private Facility</option>
                        <option value="Government">Government / Public</option>
                        <option value="Specialty">Specialty Board</option>
                        <option value="Trust">Trust / Mercy</option>
                      </select>
                    </div>
                  </div>

                  {/* Facilities list */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">Available services / units (Comma separated)</label>
                    <input
                      type="text"
                      value={hospForm.facilitiesString}
                      onChange={(e) => setHospForm({ ...hospForm, facilitiesString: e.target.value })}
                      placeholder="ICU, 24/7 Red Alert, Cardiology, Neonatal"
                      className="w-full border border-slate-250 bg-slate-50 rounded-lg p-2 text-xs focus:outline-none"
                    />
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => setShowAddHospitalModal(false)}
                    className="p-2.5 px-4 bg-slate-105 hover:bg-slate-205 rounded-lg text-xs font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="p-2.5 px-5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold"
                  >
                    Publish Facility
                  </button>
                </div>
              </form>
            </div>
          )}

        </div>
      )}
    </div>
  );
}
