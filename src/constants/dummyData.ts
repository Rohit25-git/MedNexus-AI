import { PatientProfile, DoctorProfile, HospitalProfile, AdminProfile, MedicalRecord, DoctorConnection, VitalRecord, AuditLog, ConsentRequest } from '../types';

export const DEFAULT_PATIENT: PatientProfile = {
  id: 'pat-001',
  email: 'patient@mednexus.ai',
  role: 'patient',
  fullName: 'Alex Rivera',
  phone: '+1 555-0199',
  photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
  dob: '1990-05-14',
  gender: 'Male',
  bloodGroup: 'O+',
  emergencyContact: {
    name: 'Sarah Rivera',
    relationship: 'Sister',
    phone: '+1 555-0244'
  },
  address: '102 Seattle Tech District, WA 98101',
  medicalConditions: ['Mild Asthma', 'Allergy to Penicillin'],
  insuranceStatus: 'insured',
  insuranceProvider: 'BlueCross Shield',
  insurancePolicyNo: 'BCX-98829103'
};

export const DEFAULT_DOCTOR: DoctorProfile = {
  id: 'doc-001',
  email: 'doctor@mednexus.ai',
  role: 'doctor',
  fullName: 'Dr. Evelyn Harper',
  phone: '+1 555-0122',
  photo: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=200',
  registrationNumber: 'MED-774921',
  specialization: 'Cardiologist',
  hospitalName: 'Metro General Hospital',
  experience: 12,
  isVerified: true
};

export const OTHER_DOCTORS: DoctorProfile[] = [
  {
    id: 'doc-002',
    email: 'dr.marcus@mednexus.ai',
    role: 'doctor',
    fullName: 'Dr. Marcus Vance',
    phone: '+1 555-0143',
    photo: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=200',
    registrationNumber: 'MED-881923',
    specialization: 'Pulmonologist',
    hospitalName: 'Mercy Medical Center',
    experience: 8,
    isVerified: true
  },
  {
    id: 'doc-003',
    email: 'dr.sarah@mednexus.ai',
    role: 'doctor',
    fullName: 'Dr. Sarah Chen',
    phone: '+1 555-0164',
    photo: 'https://images.unsplash.com/photo-1594824813573-246434de83fb?auto=format&fit=crop&q=80&w=200',
    registrationNumber: 'MED-994812',
    specialization: 'General Physician',
    hospitalName: 'City Health Clinic',
    experience: 6,
    isVerified: true
  }
];

export const DEFAULT_HOSPITAL: HospitalProfile = {
  id: 'hosp-001',
  email: 'hospital@mednexus.ai',
  role: 'hospital',
  fullName: 'City Health Admin',
  phone: '+1 555-0900',
  hospitalName: 'Metro General Hospital',
  licenseNumber: 'HOSP-LC-88291',
  address: '452 Medical Parkway, Seattle, WA',
  adminName: 'Robert Vance',
  isVerified: true
};

export const DEFAULT_ADMIN: AdminProfile = {
  id: 'admin-001',
  email: 'admin@mednexus.ai',
  role: 'admin',
  fullName: 'Sarah Jenkins',
  phone: '+1 555-0800',
  department: 'Security & Compliance'
};

export const INITIAL_RECORDS: MedicalRecord[] = [
  {
    id: 'rec-001',
    patientId: 'pat-001',
    title: 'Annual Cardiac Screening Report',
    category: 'report',
    date: '2026-05-10',
    fileName: 'cardiac_screening_2026.pdf',
    fileSize: '2.4 MB',
    status: 'organized',
    doctorAccess: ['doc-001'],
    aiInsights: {
      summary: 'Electrocardiogram (ECG) reveals normal sinus rhythm at 72 bpm. Echocardiogram demonstrates normal left ventricular systolic function with ejection fraction of 62%. No significant valvular abnormalities detected.',
      keyFindings: [
        'Normal sinus rhythm (72 bpm)',
        'Ejection fraction at 62% (Healthy range: 55-70%)',
        'Mild trace mitral regurgitation (hemodynamically insignificant)'
      ],
      recommendations: [
        'Maintain current aerobic exercise regime (150 min/week)',
        'Re-evaluate in 12 months for routine follow-up',
        'Limit dietary sodium to under 2,000 mg daily'
      ],
      riskLevel: 'low',
      detectedVitals: {
        bloodPressure: '118/76',
        heartRate: 72,
        temperature: 98.4
      }
    }
  },
  {
    id: 'rec-002',
    patientId: 'pat-001',
    title: 'Pulmonary Function Test (PFT)',
    category: 'lab',
    date: '2026-03-15',
    fileName: 'pulmonary_pft_march2026.pdf',
    fileSize: '1.8 MB',
    status: 'organized',
    doctorAccess: ['doc-001', 'doc-002'],
    aiInsights: {
      summary: 'Spirometry values show a mild obstructive pattern, consistent with history of mild asthma. FEV1/FVC ratio is 74%. Significant improvement observed post-bronchodilator administration (+14% FEV1).',
      keyFindings: [
        'FEV1/FVC ratio is 74% (Mild obstruction)',
        'Positive bronchodilator response (+14% increase in FEV1)',
        'Normal total lung capacity'
      ],
      recommendations: [
        'Keep Albuterol inhaler handy during strenuous exercise',
        'Follow daily preventative inhaler (Budesonide) if symptoms worsen',
        'Avoid triggers (pollen, heavy dust)'
      ],
      riskLevel: 'medium',
      detectedVitals: {
        heartRate: 78
      }
    }
  },
  {
    id: 'rec-003',
    patientId: 'pat-001',
    title: 'Basic Blood Panel & Lipid Profile',
    category: 'lab',
    date: '2026-01-20',
    fileName: 'blood_lipid_jan2026.pdf',
    fileSize: '1.2 MB',
    status: 'organized',
    doctorAccess: ['doc-001'],
    aiInsights: {
      summary: 'Fast blood glucose level is normal. Lipid panel shows slightly elevated LDL cholesterol (135 mg/dL) and borderline low HDL cholesterol (39 mg/dL). Triglycerides are within normal range.',
      keyFindings: [
        'Fasting Blood Glucose: 92 mg/dL (Normal)',
        'LDL Cholesterol: 135 mg/dL (Elevated, target is < 100 mg/dL)',
        'HDL Cholesterol: 39 mg/dL (Borderline low, target is > 40 mg/dL)',
        'Triglycerides: 145 mg/dL (Normal)'
      ],
      recommendations: [
        'Increase intake of soluble fiber and Omega-3 fatty acids',
        'Reduce saturated fat intake (red meat, full-fat dairy)',
        'Repeat lipid profile in 6 months'
      ],
      riskLevel: 'medium',
      detectedVitals: {
        bloodSugar: 92
      }
    }
  }
];

export const INITIAL_CONNECTIONS: DoctorConnection[] = [
  {
    doctorId: 'doc-001',
    doctorName: 'Dr. Evelyn Harper',
    specialization: 'Cardiologist',
    hospitalName: 'Metro General Hospital',
    email: 'doctor@mednexus.ai',
    phone: '+1 555-0122',
    photo: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=200',
    status: 'active',
    grantedAt: '2026-01-10T10:30:00Z',
    expiryDate: '2027-01-10T10:30:00Z',
    permissions: ['read_records', 'write_prescriptions', 'emergency_access']
  },
  {
    doctorId: 'doc-002',
    doctorName: 'Dr. Marcus Vance',
    specialization: 'Pulmonologist',
    hospitalName: 'Mercy Medical Center',
    email: 'dr.marcus@mednexus.ai',
    phone: '+1 555-0143',
    photo: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=200',
    status: 'active',
    grantedAt: '2026-03-12T14:15:00Z',
    expiryDate: '2026-09-12T14:15:00Z',
    permissions: ['read_records']
  }
];

export const INITIAL_VITALS: VitalRecord[] = [
  {
    id: 'vit-1',
    patientId: 'pat-001',
    date: '2026-07-06',
    timestamp: '08:00 AM',
    heartRate: 72,
    bloodPressureSys: 118,
    bloodPressureDia: 76,
    bloodSugar: 92,
    sleepHours: 7.5,
    steps: 8400,
    weight: 78.5
  },
  {
    id: 'vit-2',
    patientId: 'pat-001',
    date: '2026-07-07',
    timestamp: '08:30 AM',
    heartRate: 74,
    bloodPressureSys: 120,
    bloodPressureDia: 78,
    bloodSugar: 96,
    sleepHours: 6.8,
    steps: 9200,
    weight: 78.4
  },
  {
    id: 'vit-3',
    patientId: 'pat-001',
    date: '2026-07-08',
    timestamp: '08:00 AM',
    heartRate: 68,
    bloodPressureSys: 115,
    bloodPressureDia: 74,
    bloodSugar: 89,
    sleepHours: 8.2,
    steps: 10500,
    weight: 78.2
  },
  {
    id: 'vit-4',
    patientId: 'pat-001',
    date: '2026-07-09',
    timestamp: '08:15 AM',
    heartRate: 71,
    bloodPressureSys: 117,
    bloodPressureDia: 75,
    bloodSugar: 91,
    sleepHours: 7.1,
    steps: 7900,
    weight: 78.3
  },
  {
    id: 'vit-5',
    patientId: 'pat-001',
    date: '2026-07-10',
    timestamp: '08:00 AM',
    heartRate: 75,
    bloodPressureSys: 122,
    bloodPressureDia: 80,
    bloodSugar: 104,
    sleepHours: 6.5,
    steps: 11200,
    weight: 78.1
  },
  {
    id: 'vit-6',
    patientId: 'pat-001',
    date: '2026-07-11',
    timestamp: '08:00 AM',
    heartRate: 70,
    bloodPressureSys: 116,
    bloodPressureDia: 75,
    bloodSugar: 94,
    sleepHours: 7.8,
    steps: 8800,
    weight: 78.0
  }
];

export const INITIAL_AUDIT_LOGS: AuditLog[] = [
  {
    id: 'aud-001',
    timestamp: '2026-07-11T08:05:12Z',
    action: 'Patient Login',
    category: 'auth',
    actorName: 'Alex Rivera',
    actorRole: 'patient',
    details: 'Login successful via Web client.',
    ipAddress: '192.168.1.45'
  },
  {
    id: 'aud-002',
    timestamp: '2026-07-11T10:14:22Z',
    action: 'Record Accessed',
    category: 'medical_record',
    actorName: 'Dr. Evelyn Harper',
    actorRole: 'doctor',
    details: 'Accessed file "cardiac_screening_2026.pdf". Consent verified (expires 2027-01-10).',
    ipAddress: '10.0.12.33'
  },
  {
    id: 'aud-003',
    timestamp: '2026-07-11T14:45:00Z',
    action: 'Consent Updated',
    category: 'consent',
    actorName: 'Alex Rivera',
    actorRole: 'patient',
    details: 'Granted Pulmonologist Dr. Marcus Vance read permission on medical history.',
    ipAddress: '192.168.1.45'
  },
  {
    id: 'aud-004',
    timestamp: '2026-07-11T16:20:10Z',
    action: 'Emergency Profile Scan',
    category: 'emergency',
    actorName: 'Metro General Hospital Admin',
    actorRole: 'hospital',
    details: 'Patient QR scanned in ER. Emergency profile details released automatically.',
    ipAddress: '10.0.12.5'
  }
];

export const INITIAL_CONSENT_REQUESTS: ConsentRequest[] = [
  {
    id: 'req-c1',
    doctorId: 'doc-003',
    doctorName: 'Dr. Sarah Chen',
    specialization: 'General Physician',
    patientId: 'pat-001',
    patientName: 'Alex Rivera',
    requestDate: '2026-07-11T18:00:00Z',
    status: 'pending',
    reason: 'Routine verification of immunization records and lipid blood test results to prepare prescription refills.',
    requestedPermissions: ['read_records', 'write_prescriptions'],
    expiryDurationHours: 72
  }
];
