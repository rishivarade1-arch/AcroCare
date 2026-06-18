/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Hospital {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  rating: number;
  phone: string;
  type: 'Government' | 'Private' | 'Specialty' | 'Trust';
  imageUrl: string;
  facilities: string[];
}

export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  qualification: string;
  experience: number; // in years
  rating: number;
  hospitalId: string;
  hospitalName: string; // denormalized for speed
  location: string;
  imageUrl: string;
  availability: string[]; // e.g. ["Monday", "Wednesday", "Friday"]
  slots: {
    morning: string[];
    afternoon: string[];
    evening: string[];
  };
  consultationFee: number;
}

export interface Appointment {
  id: string;
  patientName: string;
  patientAge: number;
  patientContact: string;
  symptoms: string;
  hospitalId: string;
  hospitalName: string;
  doctorId: string;
  doctorName: string;
  doctorSpecialty: string;
  date: string; // YYYY-MM-DD
  timeSlot: string; // e.g., "10:30 AM"
  status: 'Pending' | 'Confirmed' | 'Completed' | 'Cancelled' | 'Checked In' | 'Admitted';
  priority: 'Routine' | 'Urgent' | 'Emergency';
  createdAt: string;
}

export interface UserSession {
  role: 'Patient' | 'Doctor' | 'Admin';
  userId: string;
  name: string;
  email: string;
  hospitalId?: string; // For Doctors
  specialty?: string; // For Doctors
}
