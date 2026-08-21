from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config.config import settings
from app.database.session import engine, Base
from app.api import (
    auth_api,
    reports_api,
    qr_api,
    doctors_api,
    emergency_api,
    health_api,
    ai_api,
)

# Create database tables (in production, use Alembic migrations)
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title=settings.PROJECT_NAME,
    openapi_url=f"{settings.API_V1_STR}/openapi.json"
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict to whitelisted clients
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth_api.router, prefix=settings.API_V1_STR)
app.include_router(reports_api.router, prefix=settings.API_V1_STR)
app.include_router(qr_api.router, prefix=settings.API_V1_STR)
app.include_router(doctors_api.router, prefix=settings.API_V1_STR)
app.include_router(emergency_api.router, prefix=settings.API_V1_STR)
app.include_router(health_api.router, prefix=settings.API_V1_STR)
app.include_router(ai_api.router, prefix=settings.API_V1_STR)

@app.get("/")
def root():
    return {"message": "Welcome to MedNexus AI secure health ledger API."}
