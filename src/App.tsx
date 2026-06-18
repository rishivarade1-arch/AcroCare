/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import DoctorDirectory from './components/DoctorDirectory';
import BookingForm from './components/BookingForm';
import AuthPortal from './components/AuthPortal';
import AIHub from './components/AIHub';
import AboutUs from './components/AboutUs';
import Footer from './components/Footer';

import { 
  getHospitals, getDoctors, getAppointments, 
  saveHospitals, saveDoctors, saveAppointments 
} from './data/mockData';
import { Hospital, Doctor, Appointment, UserSession } from './types';
import { Activity, ShieldCheck, HeartPulse } from 'lucide-react';

export default function App() {
  // Navigation layout control: 'home' | 'directory' | 'booking' | 'about' | 'auth'
  const [currentTab, setCurrentTab] = useState<string>('home');

  // Shared application states reflecting Local Storage
  const [hospitals, setHospitals] = useState<Hospital[]>(() => getHospitals());
  const [doctors, setDoctors] = useState<Doctor[]>(() => getDoctors());
  const [appointments, setAppointments] = useState<Appointment[]>(() => getAppointments());

  // User session state (Patient, Doctor, or Admin; null means guest)
  const [userSession, setUserSession] = useState<UserSession | null>(null);

  // Dynamic filter handoff state from Hero search -> Directory
  const [directoryFilter, setDirectoryFilter] = useState<{ specialty?: string; location?: string; keyword?: string }>({});

  // Dynamic doctor ID handoff state from Directory/Hero -> Booking form
  const [bookingPreselectedDoctorId, setBookingPreselectedDoctorId] = useState<string | null>(null);

  // 1. Session state setters
  const handleLogin = (session: UserSession) => {
    setUserSession(session);
    // On login, take the user directly to the Portal Dashboard to review their roster
    setCurrentTab('auth');
  };

  const handleLogout = () => {
    setUserSession(null);
    setCurrentTab('home');
  };

  // 2. Search query bridge from Main Hero bar -> Doctors Directory
  const handleHeroSearchSelect = (filters: { specialty?: string; location?: string; keyword?: string }) => {
    setDirectoryFilter(filters);
  };

  const handleClearHeroFilter = () => {
    setDirectoryFilter({});
  };

  // 3. Navigate & Preselect doctor for booking
  const handleBookDoctorIntent = (doctorId: string) => {
    setBookingPreselectedDoctorId(doctorId);
    setCurrentTab('booking');
  };

  const handleClearPreselectedDoctor = () => {
    setBookingPreselectedDoctorId(null);
  };

  // 4. Booking Completion Callback
  const handleBookingComplete = (newApt: Appointment) => {
    const updated = [newApt, ...appointments];
    setAppointments(updated);
    saveAppointments(updated);
  };

  // 5. Update Appointment status (Doctor, Patient, or Admin status transition)
  const handleUpdateAppointmentStatus = (id: string, status: 'Pending' | 'Confirmed' | 'Completed' | 'Cancelled' | 'Checked In' | 'Admitted') => {
    const updated = appointments.map(apt => {
      if (apt.id === id) {
        return { ...apt, status };
      }
      return apt;
    });
    setAppointments(updated);
    saveAppointments(updated);
  };

  // 5b. Update Doctor Profile (Clinician Self-management or Admin update)
  const handleUpdateDoctorProfile = (doctorId: string, updatedData: Partial<Doctor>) => {
    const updatedDocs = doctors.map(doc => {
      if (doc.id === doctorId) {
        return { ...doc, ...updatedData };
      }
      return doc;
    });
    setDoctors(updatedDocs);
    saveDoctors(updatedDocs);

    // Maintain denormalized consistency for doctor name in upcoming appointments
    if (updatedData.name) {
      const updatedApts = appointments.map(apt => {
        if (apt.doctorId === doctorId) {
          return { ...apt, doctorName: updatedData.name! };
        }
        return apt;
      });
      setAppointments(updatedApts);
      saveAppointments(updatedApts);
    }
  };

  // 6. Administrative callbacks: Add Hospital Hub
  const handleAddHospital = (newHosp: Hospital) => {
    const updated = [newHosp, ...hospitals];
    setHospitals(updated);
    saveHospitals(updated);
  };

  const handleRegisterDoctor = (newDoc: Doctor) => {
    const updated = [...doctors, newDoc];
    setDoctors(updated);
    saveDoctors(updated);
  };

  // 7. Doctor callbacks: Add consultation shift slot
  const handleAddDoctorSlot = (doctorId: string, type: 'morning' | 'afternoon' | 'evening', time: string) => {
    const updated = doctors.map(doc => {
      if (doc.id === doctorId) {
        const categories = { ...doc.slots };
        if (!categories[type].includes(time)) {
          categories[type] = [...categories[type], time].sort();
        }
        return { ...doc, slots: categories };
      }
      return doc;
    });
    setDoctors(updated);
    saveDoctors(updated);
  };

  const handleRemoveDoctorSlot = (doctorId: string, type: 'morning' | 'afternoon' | 'evening', time: string) => {
    const updated = doctors.map(doc => {
      if (doc.id === doctorId) {
        const categories = { ...doc.slots };
        categories[type] = categories[type].filter(t => t !== time);
        return { ...doc, slots: categories };
      }
      return doc;
    });
    setDoctors(updated);
    saveDoctors(updated);
  };

  // Count of pending appointments (waiting for review)
  const pendingAppointmentsCount = useMemo(() => {
    return appointments.filter(a => a.status === 'Confirmed' && a.patientName === 'Alex Mercer').length;
  }, [appointments]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 font-sans text-slate-800 antialiased selection:bg-indigo-600 selection:text-white">
      {/* 24/7 Red Alert Banner Tracker */}
      <div id="air-infrastructure-alert" className="bg-rose-600 text-white text-xs py-2 px-4 text-center font-semibold tracking-wide flex items-center justify-center gap-2 relative z-50">
        <HeartPulse className="w-4 h-4 animate-pulse shrink-0 text-rose-200" />
        <span>Acrocare Emergency Service: If this is an immediate health emergency, dial <span className="font-mono bg-white/20 px-1 py-0.2 rounded font-black text-rose-100">911</span> immediately.</span>
      </div>

      {/* Main Sticky Header */}
      <Navbar 
        currentTab={currentTab} 
        onNavigate={setCurrentTab} 
        userSession={userSession}
        onLogout={handleLogout}
        pendingCount={pendingAppointmentsCount}
      />

      {/* PRIMARY CLIENT PORT STAGE */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="transition-all duration-300">
          
          {currentTab === 'home' && (
            <Hero 
              hospitals={hospitals} 
              doctors={doctors}
              onSearchSelect={handleHeroSearchSelect}
              onNavigate={setCurrentTab}
              onQuickBook={handleBookDoctorIntent}
            />
          )}

          {currentTab === 'directory' && (
            <DoctorDirectory 
              doctors={doctors}
              hospitals={hospitals}
              selectedFilter={directoryFilter}
              onClearHeroFilter={handleClearHeroFilter}
              onBookDoctor={handleBookDoctorIntent}
            />
          )}

          {currentTab === 'booking' && (
            <BookingForm 
              doctors={doctors}
              hospitals={hospitals}
              currentSession={userSession}
              onBookingComplete={handleBookingComplete}
              preselectedDoctorId={bookingPreselectedDoctorId}
              onClearPreselectedDoctor={handleClearPreselectedDoctor}
              onNavigate={setCurrentTab}
            />
          )}

          {currentTab === 'about' && (
            <AboutUs />
          )}

          {currentTab === 'ai_hub' && (
            <AIHub 
              userSession={userSession}
              onLogin={handleLogin}
              onLogout={handleLogout}
            />
          )}

          {currentTab === 'auth' && (
            <AuthPortal 
              userSession={userSession}
              onLogin={handleLogin}
              onLogout={handleLogout}
              appointments={appointments}
              doctors={doctors}
              hospitals={hospitals}
              onAddHospital={handleAddHospital}
              onUpdateAppointmentStatus={handleUpdateAppointmentStatus}
              onAddDoctorSlot={handleAddDoctorSlot}
              onRemoveDoctorSlot={handleRemoveDoctorSlot}
              onUpdateDoctorProfile={handleUpdateDoctorProfile}
              onRegisterDoctor={handleRegisterDoctor}
            />
          )}

        </div>
      </main>

      {/* Verified Footer */}
      <Footer onNavigate={setCurrentTab} />
    </div>
  );
}
