from sqlalchemy import Column, String, Integer, Float, Boolean, DateTime, ForeignKey, Text, Enum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database.session import Base

class User(Base):
    __tablename__ = "users"
    
    id = Column(String, primary_key=True, index=True)
    full_name = Column(String, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    phone = Column(String, nullable=True)
    password_hash = Column(String, nullable=False)
    role = Column(String, nullable=False)  # 'patient', 'doctor', 'hospital', 'admin'
    profile_photo = Column(String, nullable=True)
    status = Column(String, default="active")
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

class Patient(Base):
    __tablename__ = "patients"
    
    id = Column(String, primary_key=True, index=True)
    user_id = Column(String, ForeignKey("users.id", ondelete="CASCADE"), unique=True)
    dob = Column(String, nullable=True)
    gender = Column(String, nullable=True)
    blood_group = Column(String, nullable=True)
    address = Column(Text, nullable=True)
    insurance_status = Column(String, default="uninsured") # 'insured', 'uninsured'
    emergency_profile_enabled = Column(Boolean, default=True)
    health_score = Column(Integer, default=100)
    primary_hospital = Column(String, nullable=True)
    
    user = relationship("User")

class Doctor(Base):
    __tablename__ = "doctors"
    
    id = Column(String, primary_key=True, index=True)
    user_id = Column(String, ForeignKey("users.id", ondelete="CASCADE"), unique=True)
    registration_number = Column(String, unique=True, nullable=False)
    specialization = Column(String, nullable=False)
    experience = Column(Integer, default=0)
    hospital_name = Column(String, nullable=False)
    rating = Column(Float, default=5.0)
    availability = Column(String, default="available") # 'available', 'away'
    
    user = relationship("User")

class Hospital(Base):
    __tablename__ = "hospitals"
    
    id = Column(String, primary_key=True, index=True)
    user_id = Column(String, ForeignKey("users.id", ondelete="CASCADE"), unique=True)
    hospital_name = Column(String, nullable=False)
    license_number = Column(String, unique=True, nullable=False)
    address = Column(Text, nullable=False)
    admin_name = Column(String, nullable=False)
    is_verified = Column(Boolean, default=False)
    
    user = relationship("User")

class Department(Base):
    __tablename__ = "departments"
    
    id = Column(String, primary_key=True, index=True)
    hospital_id = Column(String, ForeignKey("hospitals.id", ondelete="CASCADE"))
    name = Column(String, nullable=False)
    head_name = Column(String, nullable=False)
    staff_count = Column(Integer, default=0)
    beds_occupied = Column(String, default="0 / 0")
    status = Column(String, default="Operational")
    description = Column(Text, nullable=True)

class MedicalReport(Base):
    __tablename__ = "medical_reports"
    
    id = Column(String, primary_key=True, index=True)
    patient_id = Column(String, ForeignKey("patients.id", ondelete="CASCADE"), index=True)
    doctor_id = Column(String, nullable=True)
    hospital_id = Column(String, nullable=True)
    report_type = Column(String, nullable=False)
    report_name = Column(String, nullable=False)
    storage_url = Column(String, nullable=False)
    thumbnail = Column(String, nullable=True)
    upload_date = Column(DateTime(timezone=True), server_default=func.now())
    ai_summary = Column(Text, nullable=True)
    status = Column(String, default="organized") # 'organized', 'processing'

class HealthMetric(Base):
    __tablename__ = "health_metrics"
    
    id = Column(String, primary_key=True, index=True)
    patient_id = Column(String, ForeignKey("patients.id", ondelete="CASCADE"), index=True)
    date = Column(String, index=True, nullable=False)
    bp_sys = Column(Integer, nullable=True)
    bp_dia = Column(Integer, nullable=True)
    heart_rate = Column(Integer, nullable=True)
    spo2 = Column(Integer, nullable=True)
    weight = Column(Float, nullable=True)
    temperature = Column(Float, nullable=True)
    blood_sugar = Column(Integer, nullable=True)
    sleep_hours = Column(Float, nullable=True)
    exercise_mins = Column(Integer, nullable=True)
    water_intake = Column(Integer, nullable=True)
    mood = Column(String, nullable=True)
    symptoms = Column(String, nullable=True)

class QrToken(Base):
    __tablename__ = "qr_tokens"
    
    id = Column(String, primary_key=True, index=True)
    patient_id = Column(String, ForeignKey("patients.id", ondelete="CASCADE"), index=True)
    doctor_id = Column(String, nullable=True)
    purpose = Column(String, nullable=False)
    permission_level = Column(String, nullable=False) # 'read_records', 'write_prescriptions'
    token = Column(String, unique=True, index=True, nullable=False)
    created_time = Column(DateTime(timezone=True), server_default=func.now())
    expiry_time = Column(DateTime(timezone=True), nullable=False)
    revoked = Column(Boolean, default=False)
    status = Column(String, default="active") # 'active', 'expired', 'revoked'

class TrustedDoctor(Base):
    __tablename__ = "trusted_doctors"
    
    id = Column(String, primary_key=True, index=True)
    patient_id = Column(String, ForeignKey("patients.id", ondelete="CASCADE"), index=True)
    doctor_id = Column(String, ForeignKey("doctors.id", ondelete="CASCADE"), index=True)
    access_level = Column(String, default="full") # 'full', 'limited'
    status = Column(String, default="active") # 'active', 'revoked'
    connected_since = Column(DateTime(timezone=True), server_default=func.now())

class EmergencyProfile(Base):
    __tablename__ = "emergency_profiles"
    
    id = Column(String, primary_key=True, index=True)
    patient_id = Column(String, ForeignKey("patients.id", ondelete="CASCADE"), unique=True)
    photo = Column(String, nullable=True)
    blood_group = Column(String, nullable=True)
    allergies = Column(Text, nullable=True)
    chronic_conditions = Column(Text, nullable=True)
    critical_medication = Column(Text, nullable=True)
    medical_implants = Column(Text, nullable=True)
    visibility_settings = Column(String, default="public_er") # 'public_er', 'private'

class EmergencyContact(Base):
    __tablename__ = "emergency_contacts"
    
    id = Column(String, primary_key=True, index=True)
    patient_id = Column(String, ForeignKey("patients.id", ondelete="CASCADE"), index=True)
    name = Column(String, nullable=False)
    relationship = Column(String, nullable=False)
    phone = Column(String, nullable=False)
    email = Column(String, nullable=True)
    priority = Column(Integer, default=1)

class Notification(Base):
    __tablename__ = "notifications"
    
    id = Column(String, primary_key=True, index=True)
    receiver_id = Column(String, index=True, nullable=False)
    title = Column(String, nullable=False)
    description = Column(Text, nullable=False)
    type = Column(String, nullable=False) # 'qr', 'emergency', 'appointment', 'system'
    status = Column(String, default="unread") # 'unread', 'read'
    timestamp = Column(DateTime(timezone=True), server_default=func.now())

class AccessLog(Base):
    __tablename__ = "access_logs"
    
    id = Column(String, primary_key=True, index=True)
    doctor_name = Column(String, nullable=False)
    hospital_name = Column(String, nullable=False)
    patient_name = Column(String, nullable=False)
    purpose = Column(String, nullable=False)
    permission = Column(String, nullable=False)
    time = Column(DateTime(timezone=True), server_default=func.now())
    duration_minutes = Column(Integer, default=0)
    status = Column(String, default="approved")

class AuditLog(Base):
    __tablename__ = "audit_logs"
    
    id = Column(String, primary_key=True, index=True)
    timestamp = Column(DateTime(timezone=True), server_default=func.now())
    action = Column(String, nullable=False)
    category = Column(String, nullable=False) # 'auth', 'consent', 'medical_record', 'emergency'
    actor_name = Column(String, nullable=False)
    actor_role = Column(String, nullable=False)
    details = Column(Text, nullable=False)
    ip_address = Column(String, nullable=True)

class Prescription(Base):
    __tablename__ = "prescriptions"
    
    id = Column(String, primary_key=True, index=True)
    patient_id = Column(String, ForeignKey("patients.id", ondelete="CASCADE"), index=True)
    doctor_id = Column(String, ForeignKey("doctors.id", ondelete="CASCADE"), index=True)
    date = Column(String, nullable=False)
    duration_days = Column(Integer, default=7)
    instructions = Column(Text, nullable=True)
    signature_hex = Column(String, nullable=True)

class ConsultationNote(Base):
    __tablename__ = "consultation_notes"
    
    id = Column(String, primary_key=True, index=True)
    patient_id = Column(String, ForeignKey("patients.id", ondelete="CASCADE"), index=True)
    doctor_id = Column(String, ForeignKey("doctors.id", ondelete="CASCADE"), index=True)
    date = Column(String, nullable=False)
    diagnosis = Column(String, nullable=False)
    observations = Column(Text, nullable=False)
    meds = Column(String, nullable=True)
    tests = Column(String, nullable=True)
    lifestyle = Column(String, nullable=True)
    status = Column(String, default="Draft") # 'Draft', 'Finalized'

class HospitalAdmission(Base):
    __tablename__ = "hospital_admissions"
    
    id = Column(String, primary_key=True, index=True)
    patient_id = Column(String, ForeignKey("patients.id", ondelete="CASCADE"), index=True)
    admit_date = Column(String, nullable=False)
    discharge_date = Column(String, nullable=True)
    bed = Column(String, nullable=False)
    department = Column(String, nullable=False)
    diagnosis = Column(Text, nullable=True)
    status = Column(String, default="Admitted") # 'Admitted', 'Discharged', 'Transferred'
