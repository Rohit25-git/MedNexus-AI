from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.models import User, QrToken, Patient
from app.schemas.schemas import QrTokenCreate, QrTokenOut
from app.auth.auth import get_current_user
from datetime import datetime, timedelta
import uuid

router = APIRouter(prefix="/qr", tags=["QR Consent Codes"])

@router.post("/generate-qr", response_model=QrTokenOut)
def generate_qr(
    qr_in: QrTokenCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "patient":
        raise HTTPException(status_code=403, detail="Only patients can generate whitelisted QR tokens.")
        
    patient = db.query(Patient).filter(Patient.user_id == current_user.id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient profile not found.")
        
    token_str = f"mednexus_qr_{uuid.uuid4().hex}"
    expiry = datetime.utcnow() + timedelta(minutes=qr_in.duration_minutes)
    
    new_qr = QrToken(
        id=f"tok-{uuid.uuid4().hex[:6]}",
        patient_id=patient.id,
        purpose=qr_in.purpose,
        permission_level=qr_in.permission_level,
        token=token_str,
        expiry_time=expiry,
        revoked=False,
        status="active"
    )
    db.add(new_qr)
    db.commit()
    db.refresh(new_qr)
    return new_qr

@router.post("/verify-qr")
def verify_qr(token: str, db: Session = Depends(get_db)):
    qr = db.query(QrToken).filter(QrToken.token == token).first()
    if not qr:
        raise HTTPException(status_code=404, detail="Invalid token. QR code not found in ledger.")
        
    if qr.revoked:
        raise HTTPException(status_code=400, detail="This QR authorization has been revoked by the patient.")
        
    if datetime.utcnow() > qr.expiry_time:
        qr.status = "expired"
        db.commit()
        raise HTTPException(status_code=400, detail="This QR token has expired.")
        
    return {
        "status": "valid",
        "patient_id": qr.patient_id,
        "permission_level": qr.permission_level,
        "purpose": qr.purpose
    }

@router.post("/revoke-qr/{token_id}")
def revoke_qr(token_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    qr = db.query(QrToken).filter(QrToken.id == token_id).first()
    if not qr:
        raise HTTPException(status_code=404, detail="Token not found.")
        
    # Verify patient ownership
    patient = db.query(Patient).filter(Patient.user_id == current_user.id).first()
    if not patient or qr.patient_id != patient.id:
        raise HTTPException(status_code=403, detail="Unauthorized token manipulation.")
        
    qr.revoked = True
    qr.status = "revoked"
    db.commit()
    return {"detail": "QR token access successfully revoked."}
