from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.models import User, MedicalReport, Patient, TrustedDoctor
from app.schemas.schemas import MedicalReportOut
from app.auth.auth import get_current_user
from datetime import datetime
import uuid

router = APIRouter(prefix="/reports", tags=["Medical Reports"])

@router.post("/upload-report", response_model=MedicalReportOut, status_code=status.HTTP_201_CREATED)
async def upload_report(
    report_name: str = Form(...),
    report_type: str = Form(...),
    patient_id: str = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Ensure current user is patient themselves or a doctor/hospital with active authorization
    if current_user.role == "patient":
        # Get patient profile
        patient = db.query(Patient).filter(Patient.user_id == current_user.id).first()
        if not patient or patient.id != patient_id:
            raise HTTPException(status_code=403, detail="Not authorized to upload to this vault.")
    elif current_user.role in ["doctor", "hospital"]:
        # Verify active connection exists
        conn = db.query(TrustedDoctor).filter(
            TrustedDoctor.doctor_id == current_user.id,
            TrustedDoctor.status == "active"
        ).first() # In production, verify patient_id as well
        if not conn:
            raise HTTPException(status_code=403, detail="No active consent whitelists established with this patient.")
            
    # Mock AWS S3 file upload URL
    file_id = uuid.uuid4().hex[:12]
    mock_s3_url = f"https://mednexus-vault.s3.amazonaws.com/reports/{file_id}_{file.filename}"
    
    # Create medical report row
    report = MedicalReport(
        id=f"rep-{uuid.uuid4().hex[:6]}",
        patient_id=patient_id,
        doctor_id=current_user.id if current_user.role == "doctor" else None,
        hospital_id=current_user.id if current_user.role == "hospital" else None,
        report_type=report_type,
        report_name=report_name,
        storage_url=mock_s3_url,
        thumbnail="https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&q=80&w=200",
        ai_summary="AI Report Summary Placeholder: Normal vitals ranges, clear lung fields.",
        status="organized"
    )
    db.add(report)
    db.commit()
    db.refresh(report)
    return report

@router.get("", response_model=list[MedicalReportOut])
def get_reports(
    patient_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Verify permissions
    if current_user.role == "patient":
        patient = db.query(Patient).filter(Patient.user_id == current_user.id).first()
        if not patient or patient.id != patient_id:
            raise HTTPException(status_code=403, detail="Unauthorized vault access.")
            
    reports = db.query(MedicalReport).filter(MedicalReport.patient_id == patient_id).all()
    return reports

@router.delete("/{report_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_report(
    report_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    report = db.query(MedicalReport).filter(MedicalReport.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Medical report not found.")
        
    # Only patient can delete their own records
    if current_user.role == "patient":
        patient = db.query(Patient).filter(Patient.user_id == current_user.id).first()
        if not patient or report.patient_id != patient.id:
            raise HTTPException(status_code=403, detail="Unauthorized record modification.")
    else:
        raise HTTPException(status_code=403, detail="Clinicians cannot delete patient vault records.")
        
    db.delete(report)
    db.commit()
    return {"detail": "Report successfully deleted from ledger."}
