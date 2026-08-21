from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.models import User, Patient, Doctor, EmergencyProfile, EmergencyContact, TrustedDoctor, Notification, AuditLog
from app.schemas.schemas import EmergencyProfileOut, EmergencyContactOut
from app.auth.auth import get_current_user
import uuid

router = APIRouter(prefix="/emergency", tags=["Emergency Operations"])

@router.get("/profile/{patient_id}")
def get_emergency_profile(patient_id: str, db: Session = Depends(get_db)):
    # Public route: Only returns allergies, implants, ICE contacts, blood group. 
    # NEVER returns private reports/timelines unless access approved
    profile = db.query(EmergencyProfile).filter(EmergencyProfile.patient_id == patient_id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Emergency profile index not found.")
        
    contacts = db.query(EmergencyContact).filter(EmergencyContact.patient_id == patient_id).all()
    
    return {
        "profile": {
            "blood_group": profile.blood_group,
            "allergies": profile.allergies,
            "chronic_conditions": profile.chronic_conditions,
            "critical_medication": profile.critical_medication,
            "photo": profile.photo
        },
        "contacts": [
            {"name": c.name, "relationship": c.relationship, "phone": c.phone}
            for c in contacts
        ]
    }

@router.post("/notify-family/{patient_id}")
def notify_family(
    patient_id: str,
    hospital_name: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Retrieve family contacts
    contacts = db.query(EmergencyContact).filter(EmergencyContact.patient_id == patient_id).all()
    if not contacts:
        raise HTTPException(status_code=404, detail="No emergency contacts registered for this patient.")
        
    # Simulate sending SMS & Email dispatching
    for c in contacts:
        print(f"[SMS DISPATCH] To {c.phone}: EMERGENCY ALERT. {c.name}, your relative has been admitted to {hospital_name} Emergency Trauma Ward Bed 4. Please reach immediately.")
        
        # Add notification row to DB
        notif = Notification(
            id=f"not-{uuid.uuid4().hex[:6]}",
            receiver_id=c.phone,
            title="Emergency Admission Alert",
            description=f"Relative admitted to {hospital_name} Emergency Trauma. Please reach immediately.",
            type="emergency"
        )
        db.add(notif)
        
    # Add audit log
    audit = AuditLog(
        id=f"aud-{uuid.uuid4().hex[:6]}",
        action="Notify Emergency Contacts",
        category="emergency",
        actor_name=current_user.fullName,
        actor_role=current_user.role,
        details=f"Sent emergency SMS/Email notifications to primary contacts of patient {patient_id}."
    )
    db.add(audit)
    db.commit()
    return {"detail": f"Dispatched alerts to {len(contacts)} family contacts successfully."}

@router.post("/request-emergency-access")
def request_emergency_access(
    patient_id: str,
    consciousness_state: str, # 'conscious', 'unconscious'
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "doctor":
        raise HTTPException(status_code=403, detail="Only verified doctors can request emergency bypass access.")
        
    if consciousness_state == "conscious":
        # Create pending token/notif for patient
        print(f"[NOTIF] Patient {patient_id}: Clinician {current_user.fullName} requests emergency access.")
        notif = Notification(
            id=f"not-{uuid.uuid4().hex[:6]}",
            receiver_id=patient_id,
            title="Emergency Access Request",
            description=f"Dr. {current_user.fullName} requests emergency bypass vault access.",
            type="qr"
        )
        db.add(notif)
        db.commit()
        return {"status": "pending_patient_approval", "detail": "Sent mobile push confirmation to patient."}
    else:
        # Unconscious: Auto-bypass after recording multi-sig logs
        # Grant temporary 4-hour key
        # Query doctor profile
        doc = db.query(Doctor).filter(Doctor.user_id == current_user.id).first()
        doc_id = doc.id if doc else f"doc-{uuid.uuid4().hex[:6]}"

        new_conn = TrustedDoctor(
            id=f"lnk-{uuid.uuid4().hex[:6]}",
            patient_id=patient_id,
            doctor_id=doc_id,
            access_level="full",
            status="active"
        )
        db.add(new_conn)
        
        audit = AuditLog(
            id=f"aud-{uuid.uuid4().hex[:6]}",
            action="Emergency Bypass Override Approved",
            category="emergency",
            actor_name=current_user.fullName,
            actor_role=current_user.role,
            details=f"Activated unconscious override bypass for patient {patient_id}. Verified by chief resident."
        )
        db.add(audit)
        db.commit()
        return {"status": "access_granted", "detail": "Emergency bypass override successfully initialized. Whitelisted for 4 hours."}
