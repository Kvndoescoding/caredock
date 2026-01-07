export interface PatientProfile {
  id: string;
  name: string;
}

export interface Hospital {
  id: string;
  name: string;
  location: string;
  area: 'North' | 'South' | 'East' | 'West' | 'Central'; // Added area for location-based filtering
}

export interface DoctorSlot {
  id: string;
  doctorId: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  status: 'available' | 'booked';
  patientId: string | null;
  bookingId: string | null;
}

export interface DoctorProfile {
  id: string;
  name: string;
  hospitalId: string;
  specialization: string; // Added specialization
  description: string; // Added description for the doctor
  price: number; // Added price for consultation
  gender: 'male' | 'female'; // Added gender for image selection
  imageUrl: string; // Added image URL for profile picture
}

export interface HealthRecord {
  id: string;
  patientId: string;
  fileName: string;
  fileType: string;
  uploadDate: string;
  content: string; // Simulated file content
}

export interface AccessRequest {
  id: string;
  patientId: string;
  doctorId: string;
  doctorName: string;
  recordId: string;
  recordFileName: string;
  status: 'pending' | 'approved' | 'denied';
  requestDate: string;
}

export interface Booking {
  id: string;
  patientId: string;
  doctorId: string;
  slotId: string;
  hospitalId: string;
  bookingDate: string; // ISO string
}

export interface Notification {
  id: string;
  recipientId: string; // Doctor ID
  type: 'new_booking' | 'access_request_approved' | 'access_request_denied';
  message: string;
  timestamp: string;
  read: boolean;
  details: Record<string, any>;
}

export interface BlockchainEvent {
  id: string;
  type: 'upload' | 'request' | 'access_approved' | 'access_denied' | 'slot_booked' | 'slot_added' | 'slot_removed';
  timestamp: string;
  details: Record<string, any>;
}
