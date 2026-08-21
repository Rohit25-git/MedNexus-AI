from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.models import User, Patient, Doctor, Hospital
from app.schemas.schemas import UserCreate, UserOut, Token
from app.auth.auth import get_password_hash, verify_password, create_access_token, get_current_user
import uuid

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/register", response_model=UserOut, status_code=status.HTTP_201_CREATED)
def register(user_in: UserCreate, db: Session = Depends(get_db)):
    # Check if user exists
    db_user = db.query(User).filter(User.email == user_in.email).first()
    if db_user:
        raise HTTPException(
            status_code=400,
            detail="A user with this email address already exists in the regional directory."
        )
        
    # Generate ID and password hash
    user_id = f"usr-{uuid.uuid4().hex[:8]}"
    hashed_pwd = get_password_hash(user_in.password)
    
    # Create base user
    new_user = User(
        id=user_id,
        email=user_in.email,
        full_name=user_in.full_name,
        phone=user_in.phone,
        password_hash=hashed_pwd,
        role=user_in.role,
        status="active"
    )
    db.add(new_user)
    
    # Create secondary profiles
    if user_in.role == "patient":
        pat_id = f"pat-{uuid.uuid4().hex[:6]}"
        new_patient = Patient(
            id=pat_id,
            user_id=user_id,
            address=user_in.address,
            insurance_status="uninsured",
            health_score=100
        )
        db.add(new_patient)
    elif user_in.role == "doctor":
        doc_id = f"doc-{uuid.uuid4().hex[:6]}"
        new_doctor = Doctor(
            id=doc_id,
            user_id=user_id,
            registration_number=user_in.registration_number or f"REG-{uuid.uuid4().hex[:5].upper()}",
            specialization=user_in.specialization or "General Physician",
            hospital_name=user_in.hospital_name or "Metro General Hospital",
            experience=0
        )
        db.add(new_doctor)
    elif user_in.role == "hospital":
        hosp_id = f"hosp-{uuid.uuid4().hex[:6]}"
        new_hospital = Hospital(
            id=hosp_id,
            user_id=user_id,
            hospital_name=user_in.hospital_name or "Metro General Hospital",
            license_number=user_in.license_number or f"LIC-{uuid.uuid4().hex[:5].upper()}",
            address=user_in.address or "Main City Road",
            admin_name=user_in.full_name
        )
        db.add(new_hospital)
        
    db.commit()
    db.refresh(new_user)
    return new_user

@router.post("/login", response_model=Token)
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == form_data.username).first()
    if not user or not verify_password(form_data.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password combination."
        )
    if user.status != "active":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This account has been suspended by system administrators."
        )
        
    access_token = create_access_token(subject=user.email, role=user.role)
    return {"access_token": access_token, "token_type": "bearer"}

@router.get("/profile", response_model=UserOut)
def read_profile(current_user: User = Depends(get_current_user)):
    return current_user
