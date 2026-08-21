from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.models import User, HealthMetric, Patient
from app.schemas.schemas import HealthMetricCreate, HealthMetricOut
from app.auth.auth import get_current_user
from datetime import datetime
import uuid

router = APIRouter(prefix="/health", tags=["Health Monitoring"])

@router.post("/daily-health", response_model=HealthMetricOut)
def log_daily_health(
    metric_in: HealthMetricCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "patient":
        raise HTTPException(status_code=403, detail="Only patients can write daily biometric feeds.")
        
    patient = db.query(Patient).filter(Patient.user_id == current_user.id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient profile index not found.")
        
    today_str = datetime.utcnow().toISOString().split('T')[0]
    
    # Check if entry already exists for today
    existing = db.query(HealthMetric).filter(
        HealthMetric.patient_id == patient.id,
        HealthMetric.date == today_str
    ).first()
    
    if existing:
        # Update existing
        for k, v in metric_in.model_dump(exclude_unset=True).items():
            setattr(existing, k, v)
        db.commit()
        db.refresh(existing)
        return existing
        
    new_metric = HealthMetric(
        id=f"met-{uuid.uuid4().hex[:6]}",
        patient_id=patient.id,
        date=today_str,
        bp_sys=metric_in.bp_sys,
        bp_dia=metric_in.bp_dia,
        heart_rate=metric_in.heart_rate,
        spo2=metric_in.spo2,
        weight=metric_in.weight,
        temperature=metric_in.temperature,
        blood_sugar=metric_in.blood_sugar,
        sleep_hours=metric_in.sleep_hours,
        exercise_mins=metric_in.exercise_mins,
        water_intake=metric_in.water_intake,
        mood=metric_in.mood,
        symptoms=metric_in.symptoms
    )
    db.add(new_metric)
    db.commit()
    db.refresh(new_metric)
    return new_metric

@router.get("/health-history", response_model=list[HealthMetricOut])
def get_health_history(
    patient_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Verify permissions
    if current_user.role == "patient":
        patient = db.query(Patient).filter(Patient.user_id == current_user.id).first()
        if not patient or patient.id != patient_id:
            raise HTTPException(status_code=403, detail="Unauthorized vault metrics read.")
            
    metrics = db.query(HealthMetric).filter(HealthMetric.patient_id == patient_id).all()
    return metrics
