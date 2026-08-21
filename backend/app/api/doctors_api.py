from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.models import User, TrustedDoctor, Patient, Doctor
from app.auth.auth import get_current_user
import uuid

router = APIRouter(prefix="/doctors", tags=["Trusted Doctors"])

@router.post("/connect-doctor")
def connect_doctor(
    doctor_id: str,
    access_level: str = "full",
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "patient":
        raise HTTPException(status_code=403, detail="Only patients can whitelist doctor linkages.")
        
    patient = db.query(Patient).filter(Patient.user_id == current_user.id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient profile not found.")
        
    # Check if doctor exists
    doc = db.query(Doctor).filter(Doctor.id == doctor_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Doctor registry credentials not found.")
        
    # Check if duplicate
    existing = db.query(TrustedDoctor).filter(
        TrustedDoctor.patient_id == patient.id,
        TrustedDoctor.doctor_id == doctor_id,
        TrustedDoctor.status == "active"
    ).first()
    if existing:
        return {"detail": "Doctor linkage already verified."}
        
    link = TrustedDoctor(
        id=f"lnk-{uuid.uuid4().hex[:6]}",
        patient_id=patient.id,
        doctor_id=doctor_id,
        access_level=access_level,
        status="active"
    )
    db.add(link)
    db.commit()
    return {"detail": "Doctor successfully connected to circle."}

@router.get("/trusted", response_model=list)
def get_trusted_doctors(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role == "patient":
        patient = db.query(Patient).filter(Patient.user_id == current_user.id).first()
        if not patient:
            return []
        links = db.query(TrustedDoctor).filter(TrustedDoctor.patient_id == patient.id, TrustedDoctor.status == "active").all()
        return links
    elif current_user.role == "doctor":
        doctor = db.query(Doctor).filter(Doctor.user_id == current_user.id).first()
        if not doctor:
            return []
        links = db.query(TrustedDoctor).filter(TrustedDoctor.doctor_id == doctor.id, TrustedDoctor.status == "active").all()
        return links
    return []

@router.delete("/remove/{doctor_id}")
def remove_doctor(
    doctor_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "patient":
        raise HTTPException(status_code=403, detail="Only patients can revoke linkages.")
        
    patient = db.query(Patient).filter(Patient.user_id == current_user.id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient profile not found.")
        
    link = db.query(TrustedDoctor).filter(
        TrustedDoctor.patient_id == patient.id,
        TrustedDoctor.doctor_id == doctor_id,
        TrustedDoctor.status == "active"
    ).first()
    
    if not link:
        raise HTTPException(status_code=404, detail="Doctor connection not found.")
        
    link.status = "revoked"
    db.commit()
    return {"detail": "Doctor connection successfully revoked."}
