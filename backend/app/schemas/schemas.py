from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime

# --- Token & Session Schemas ---
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None
    role: Optional[str] = None

# --- User Base & Auth Schemas ---
class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    full_name: str
    role: str # 'patient', 'doctor', 'hospital'
    phone: Optional[str] = None
    registration_number: Optional[str] = None # For Doctor
    specialization: Optional[str] = None # For Doctor
    hospital_name: Optional[str] = None # For Doctor/Hospital
    license_number: Optional[str] = None # For Hospital
    address: Optional[str] = None # For Hospital/Patient

class UserOut(BaseModel):
    id: str
    email: EmailStr
    full_name: str
    role: str
    phone: Optional[str] = None
    profile_photo: Optional[str] = None
    status: str
    created_at: datetime
    
    class Config:
        from_attributes = True

# --- Patient Specific Schemas ---
class PatientOut(BaseModel):
    id: str
    user_id: str
    dob: Optional[str] = None
    gender: Optional[str] = None
    blood_group: Optional[str] = None
    address: Optional[str] = None
    insurance_status: str
    health_score: int
    
    class Config:
        from_attributes = True

class PatientUpdate(BaseModel):
    dob: Optional[str] = None
    gender: Optional[str] = None
    blood_group: Optional[str] = None
    address: Optional[str] = None
    insurance_status: Optional[str] = None

# --- Doctor Specific Schemas ---
class DoctorOut(BaseModel):
    id: str
    user_id: str
    registration_number: str
    specialization: str
    experience: int
    hospital_name: str
    rating: float
    availability: str
    
    class Config:
        from_attributes = True

# --- Medical Report Schemas ---
class MedicalReportCreate(BaseModel):
    patient_id: str
    report_type: str
    report_name: str
    storage_url: str
    thumbnail: Optional[str] = None
    ai_summary: Optional[str] = None

class MedicalReportOut(BaseModel):
    id: str
    patient_id: str
    doctor_id: Optional[str] = None
    hospital_id: Optional[str] = None
    report_type: str
    report_name: str
    storage_url: str
    thumbnail: Optional[str] = None
    upload_date: datetime
    ai_summary: Optional[str] = None
    status: str
    
    class Config:
        from_attributes = True

# --- Health Metrics Schemas ---
class HealthMetricCreate(BaseModel):
    bp_sys: int
    bp_dia: int
    heart_rate: int
    spo2: Optional[int] = None
    weight: Optional[float] = None
    temperature: Optional[float] = None
    blood_sugar: Optional[int] = None
    sleep_hours: Optional[float] = None
    exercise_mins: Optional[int] = None
    water_intake: Optional[int] = None
    mood: Optional[str] = None
    symptoms: Optional[str] = None

class HealthMetricOut(BaseModel):
    id: str
    patient_id: str
    date: str
    bp_sys: Optional[int] = None
    bp_dia: Optional[int] = None
    heart_rate: Optional[int] = None
    spo2: Optional[int] = None
    weight: Optional[float] = None
    temperature: Optional[float] = None
    blood_sugar: Optional[int] = None
    sleep_hours: Optional[float] = None
    exercise_mins: Optional[int] = None
    water_intake: Optional[int] = None
    mood: Optional[str] = None
    symptoms: Optional[str] = None
    
    class Config:
        from_attributes = True

# --- QR Code & Sharing Schemas ---
class QrTokenCreate(BaseModel):
    purpose: str
    permission_level: str # 'read_records', 'write_prescriptions'
    duration_minutes: int

class QrTokenOut(BaseModel):
    id: str
    patient_id: str
    doctor_id: Optional[str] = None
    purpose: str
    permission_level: str
    token: str
    created_time: datetime
    expiry_time: datetime
    revoked: bool
    status: str
    
    class Config:
        from_attributes = True

# --- Emergency Contact & Profile Schemas ---
class EmergencyContactCreate(BaseModel):
    name: str
    relationship: str
    phone: str
    email: Optional[EmailStr] = None
    priority: int = 1

class EmergencyContactOut(BaseModel):
    id: str
    patient_id: str
    name: str
    relationship: str
    phone: str
    email: Optional[str] = None
    priority: int
    
    class Config:
        from_attributes = True

class EmergencyProfileOut(BaseModel):
    id: str
    patient_id: str
    photo: Optional[str] = None
    blood_group: Optional[str] = None
    allergies: Optional[str] = None
    chronic_conditions: Optional[str] = None
    critical_medication: Optional[str] = None
    visibility_settings: str
    
    class Config:
        from_attributes = True

# --- Consultation Note Schemas ---
class ConsultationNoteCreate(BaseModel):
    patient_id: str
    date: str
    diagnosis: str
    observations: str
    meds: Optional[str] = None
    tests: Optional[str] = None
    lifestyle: Optional[str] = None
    status: str = "Draft"

class ConsultationNoteOut(BaseModel):
    id: str
    patient_id: str
    doctor_id: str
    date: str
    diagnosis: str
    observations: str
    meds: Optional[str] = None
    tests: Optional[str] = None
    lifestyle: Optional[str] = None
    status: str
    
    class Config:
        from_attributes = True

# --- Prescription Schemas ---
class PrescriptionCreate(BaseModel):
    patient_id: str
    date: str
    duration_days: int
    instructions: str
    signature_hex: Optional[str] = None

class PrescriptionOut(BaseModel):
    id: str
    patient_id: str
    doctor_id: str
    date: str
    duration_days: int
    instructions: str
    signature_hex: Optional[str] = None
    
    class Config:
        from_attributes = True
