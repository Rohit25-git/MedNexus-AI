export type UserRole = 'patient' | 'doctor' | 'hospital' | 'admin';

export interface BaseUser {
  id: string;
  email: string;
  role: UserRole;
  fullName: string;
  phone: string;
  photo?: string;
}

export interface PatientProfile extends BaseUser {
  dob: string;
  gender: string;
  bloodGroup: string;
  emergencyContact: {
    name: string;
    relationship: string;
    phone: string;
  };
  address: string;
  medicalConditions: string[];
  insuranceStatus: 'insured' | 'uninsured';
  insuranceProvider?: string;
  insurancePolicyNo?: string;
}

export interface DoctorProfile extends BaseUser {
  registrationNumber: string;
  specialization: string;
  hospitalName: string;
  experience: number; // in years
  isVerified: boolean;
}

export interface HospitalProfile extends BaseUser {
  hospitalName: string;
  licenseNumber: string;
  address: string;
  adminName: string;
  isVerified: boolean;
}

export interface AdminProfile extends BaseUser {
  department: string;
}

export type UserProfile = PatientProfile | DoctorProfile | HospitalProfile | AdminProfile;

export interface AISummary {
  summary: string;
  keyFindings: string[];
  recommendations: string[];
  riskLevel: 'low' | 'medium' | 'high';
  detectedVitals?: {
    bloodPressure?: string;
    heartRate?: number;
    bloodSugar?: number;
    temperature?: number;
  };
  abnormalValues?: string[];
  normalValues?: string[];
  medicines?: string[];
  doctorAdvice?: string;
  medicalTerms?: { term: string; explanation: string }[];
  simpleLanguage?: string;
}

export interface MedicalRecord {
  id: string;
  patientId: string;
  title: string;
  category: string; // Made generic to easily support all 10+ report type categories
  date: string;
  fileSize: string;
  fileName: string;
  status: 'organized' | 'processing';
  doctorAccess: string[]; // List of doctor IDs that have access
  aiInsights?: AISummary;
  hospitalName?: string;
  doctorName?: string;
  notes?: string;
}

export interface DoctorConnection {
  doctorId: string;

  // NEW
  patientId: string;
  patientName: string;

  doctorName: string;
  specialization: string;
  hospitalName: string;

  email: string;
  phone: string;

  photo?: string;

  status: 'active' | 'revoked' | 'pending';

  expiryDate?: string;
  grantedAt?: string;

  permissions: (
    | 'read_records'
    | 'write_prescriptions'
    | 'emergency_access'
  )[];
}
export interface HospitalConnection {
  hospitalId: string;
  hospitalName: string;
  licenseNumber: string;
  address: string;
  status: 'active' | 'revoked';
  grantedAt?: string;
}

export interface VitalRecord {
  id: string;
  patientId: string;
  date: string;
  timestamp: string;
  heartRate: number;
  bloodPressureSys: number;
  bloodPressureDia: number;
  bloodSugar?: number; // mg/dL
  sleepHours?: number;
  steps?: number;
  weight?: number;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  action: string;
  category: 'auth' | 'consent' | 'medical_record' | 'emergency' | 'system';
  actorName: string;
  actorRole: UserRole;
  details: string;
  ipAddress: string;
}

export interface ConsentRequest {
  id: string;
  doctorId: string;
  doctorName: string;
  specialization: string;
  patientId: string;
  patientName: string;
  requestDate: string;
  status: 'pending' | 'approved' | 'rejected';
  reason: string;
  requestedPermissions: ('read_records' | 'write_prescriptions')[];
  expiryDurationHours: number;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
  relatedRecordId?: string;
}
