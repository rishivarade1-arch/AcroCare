/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Hospital, Doctor, Appointment } from '../types';

export const INITIAL_HOSPITALS: Hospital[] = [
  {
    id: 'hosp-1',
    name: 'St. Vincent General Hospital',
    city: 'Seattle',
    state: 'WA',
    address: '1200 Pine Street, Downtown',
    rating: 4.8,
    phone: '+1 (206) 555-0199',
    type: 'Private',
    imageUrl: 'https://images.unsplash.com/photo-1587351021759-3e566b6af7cc?auto=format&fit=crop&q=80&w=600',
    facilities: ['24/7 Emergency', 'ICU', 'Cardiology Lab', 'Pediatric Wing', 'Ambulance Service'],
  },
  {
    id: 'hosp-2',
    name: 'Metro National Medical Center',
    city: 'New York',
    state: 'NY',
    address: '550 Park Avenue, Manhattan',
    rating: 4.9,
    phone: '+1 (212) 555-0144',
    type: 'Specialty',
    imageUrl: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&q=80&w=600',
    facilities: ['Cancer Center', 'Neurological ICU', 'Robotic Surgery', 'Organ Transplant Lab', 'Helipad'],
  },
  {
    id: 'hosp-3',
    name: 'Mercy Community Trust Hospital',
    city: 'Chicago',
    state: 'IL',
    address: '88 West Madison Street',
    rating: 4.5,
    phone: '+1 (312) 555-0177',
    type: 'Trust',
    imageUrl: 'https://images.unsplash.com/photo-1586773860418-d3b3de97e683?auto=format&fit=crop&q=80&w=600',
    facilities: ['Outpatient Care', 'Maternity Ward', 'Clinical Laboratory', 'Community Vaccination', 'Standard Pharmacy'],
  },
  {
    id: 'hosp-4',
    name: 'San Francisco General Clinic',
    city: 'San Francisco',
    state: 'CA',
    address: '1001 Potrero Avenue',
    rating: 4.6,
    phone: '+1 (415) 555-0123',
    type: 'Government',
    imageUrl: 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&q=80&w=600',
    facilities: ['Level 1 Trauma Center', 'Public Health Liaison', 'Infectious Disease Ward', 'Psychiatry Unit'],
  },
  {
    id: 'hosp-5',
    name: 'Boston Memorial Childrens Hospital',
    city: 'Boston',
    state: 'MA',
    address: '300 Longwood Avenue',
    rating: 4.9,
    phone: '+1 (617) 555-0188',
    type: 'Specialty',
    imageUrl: 'https://images.unsplash.com/photo-1538108149393-fdfd81691435?auto=format&fit=crop&q=80&w=600',
    facilities: ['Neonatal ICU', 'Pediatric Surgery', 'Child Therapy Labs', 'Recreational Playrooms', '24/7 Pediatric Hotline'],
  }
];

export const INITIAL_DOCTORS: Doctor[] = [
  {
    id: 'doc-1',
    name: 'Dr. Sarah Jenkins',
    specialty: 'Cardiology',
    qualification: 'MD, FACC - Harvard Medical School',
    experience: 14,
    rating: 4.9,
    hospitalId: 'hosp-2',
    hospitalName: 'Metro National Medical Center',
    location: 'New York, NY',
    imageUrl: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=300',
    availability: ['Monday', 'Tuesday', 'Thursday'],
    slots: {
      morning: ['09:00 AM', '10:00 AM', '11:00 AM'],
      afternoon: ['01:30 PM', '02:30 PM', '03:30 PM'],
      evening: ['05:00 PM', '06:00 PM']
    },
    consultationFee: 180,
  },
  {
    id: 'doc-2',
    name: 'Dr. Marcus Vance',
    specialty: 'Pediatrics',
    qualification: 'MD, FAAP - Johns Hopkins University',
    experience: 9,
    rating: 4.8,
    hospitalId: 'hosp-5',
    hospitalName: 'Boston Memorial Childrens Hospital',
    location: 'Boston, MA',
    imageUrl: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=300',
    availability: ['Monday', 'Wednesday', 'Friday'],
    slots: {
      morning: ['08:30 AM', '09:30 AM', '10:30 AM', '11:30 AM'],
      afternoon: ['02:00 PM', '03:00 PM', '04:00 PM'],
      evening: ['05:30 PM', '06:30 PM']
    },
    consultationFee: 120,
  },
  {
    id: 'doc-3',
    name: 'Dr. Elena Rostova',
    specialty: 'Neurology',
    qualification: 'MD, PhD - Stanford Medicine',
    experience: 16,
    rating: 4.9,
    hospitalId: 'hosp-2',
    hospitalName: 'Metro National Medical Center',
    location: 'New York, NY',
    imageUrl: 'https://images.unsplash.com/photo-1594824813573-246434de83fb?auto=format&fit=crop&q=80&w=300',
    availability: ['Tuesday', 'Wednesday', 'Thursday'],
    slots: {
      morning: ['09:00 AM', '10:30 AM'],
      afternoon: ['01:30 PM', '03:00 PM', '04:30 PM'],
      evening: ['06:00 PM']
    },
    consultationFee: 220,
  },
  {
    id: 'doc-4',
    name: 'Dr. James Carter',
    specialty: 'Orthopedics',
    qualification: 'MD, FAAOS - Yale School of Medicine',
    experience: 11,
    rating: 4.7,
    hospitalId: 'hosp-1',
    hospitalName: 'St. Vincent General Hospital',
    location: 'Seattle, WA',
    imageUrl: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&q=80&w=300',
    availability: ['Monday', 'Tuesday', 'Friday'],
    slots: {
      morning: ['09:00 AM', '10:00 AM', '11:00 AM'],
      afternoon: ['01:00 PM', '02:00 PM', '03:30 PM'],
      evening: ['05:00 PM', '06:00 PM']
    },
    consultationFee: 150,
  },
  {
    id: 'doc-5',
    name: 'Dr. Amila Patel',
    specialty: 'General Medicine',
    qualification: 'MD (Internal Medicine) - UCSF Medical Center',
    experience: 8,
    rating: 4.6,
    hospitalId: 'hosp-3',
    hospitalName: 'Mercy Community Trust Hospital',
    location: 'Chicago, IL',
    imageUrl: 'https://images.unsplash.com/photo-1614608682850-e0d6ed316d47?auto=format&fit=crop&q=80&w=300',
    availability: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    slots: {
      morning: ['08:00 AM', '09:00 AM', '10:00 AM', '11:00 AM'],
      afternoon: ['01:00 PM', '02:00 PM', '03:00 PM', '04:00 PM'],
      evening: ['05:00 PM', '06:00 PM']
    },
    consultationFee: 95,
  },
  {
    id: 'doc-6',
    name: 'Dr. Robert Kim',
    specialty: 'Dermatology',
    qualification: 'MD - University of Washington',
    experience: 12,
    rating: 4.7,
    hospitalId: 'hosp-1',
    hospitalName: 'St. Vincent General Hospital',
    location: 'Seattle, WA',
    imageUrl: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&q=80&w=300',
    availability: ['Wednesday', 'Thursday', 'Friday'],
    slots: {
      morning: ['09:30 AM', '10:30 AM', '11:30 AM'],
      afternoon: ['02:00 PM', '03:00 PM', '04:00 PM'],
      evening: []
    },
    consultationFee: 130,
  },
  {
    id: 'doc-7',
    name: 'Dr. Sophia Martinez',
    specialty: 'Cardiology',
    qualification: 'MD, PhD - UCLA Cardiology Fellowship',
    experience: 15,
    rating: 4.9,
    hospitalId: 'hosp-4',
    hospitalName: 'San Francisco General Clinic',
    location: 'San Francisco, CA',
    imageUrl: 'https://images.unsplash.com/photo-1591604021695-0c69b7c05981?auto=format&fit=crop&q=80&w=300',
    availability: ['Tuesday', 'Friday'],
    slots: {
      morning: ['09:00 AM', '11:00 AM'],
      afternoon: ['02:30 PM', '03:30 PM', '04:30 PM'],
      evening: ['05:30 PM']
    },
    consultationFee: 160,
  }
];

export const INITIAL_APPOINTMENTS: Appointment[] = [
  {
    id: 'apt-9102',
    patientName: 'Alex Mercer',
    patientAge: 29,
    patientContact: '+1 (555) 124-5821',
    symptoms: 'Mild chest pain and elevated heart rate during training sessions.',
    hospitalId: 'hosp-2',
    hospitalName: 'Metro National Medical Center',
    doctorId: 'doc-1',
    doctorName: 'Dr. Sarah Jenkins',
    doctorSpecialty: 'Cardiology',
    date: '2026-06-25',
    timeSlot: '10:00 AM',
    status: 'Confirmed',
    priority: 'Urgent',
    createdAt: '2026-06-16T10:30:00Z',
  },
  {
    id: 'apt-7741',
    patientName: 'Alex Mercer',
    patientAge: 29,
    patientContact: '+1 (555) 124-5821',
    symptoms: 'Routine skin allergy inspection and mole mapping checkup.',
    hospitalId: 'hosp-1',
    hospitalName: 'St. Vincent General Hospital',
    doctorId: 'doc-6',
    doctorName: 'Dr. Robert Kim',
    doctorSpecialty: 'Dermatology',
    date: '2026-06-12',
    timeSlot: '10:30 AM',
    status: 'Completed',
    priority: 'Routine',
    createdAt: '2026-06-08T14:15:00Z',
  },
];

// Local Storage helpers
export const loadStorageList = <T>(key: string, initial: T[]): T[] => {
  const data = localStorage.getItem(key);
  if (!data) {
    localStorage.setItem(key, JSON.stringify(initial));
    return initial;
  }
  return JSON.parse(data);
};

export const saveStorageList = <T>(key: string, list: T[]): void => {
  localStorage.setItem(key, JSON.stringify(list));
};

export const getHospitals = (): Hospital[] => loadStorageList('cn_hospitals', INITIAL_HOSPITALS);
export const getDoctors = (): Doctor[] => loadStorageList('cn_doctors', INITIAL_DOCTORS);
export const getAppointments = (): Appointment[] => loadStorageList('cn_appointments', INITIAL_APPOINTMENTS);

export const saveHospitals = (hospitals: Hospital[]) => saveStorageList('cn_hospitals', hospitals);
export const saveDoctors = (doctors: Doctor[]) => saveStorageList('cn_doctors', doctors);
export const saveAppointments = (appointments: Appointment[]) => saveStorageList('cn_appointments', appointments);
