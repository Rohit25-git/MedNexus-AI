from pydantic_settings import BaseSettings
from typing import Optional

class Settings(BaseSettings):
    PROJECT_NAME: str = "MedNexus AI API"
    API_V1_STR: str = "/api/v1"
    
    # Security
    JWT_SECRET_KEY: str = "supersecretkeychangeinproductionjwt"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60
    
    # DB
    DATABASE_URL: str = "postgresql://postgres:postgres@localhost:5432/mednexus"
    
    # Redis & Celery
    REDIS_URL: str = "redis://localhost:6379/0"
    
    # AWS S3 compatible configurations
    AWS_ACCESS_KEY_ID: Optional[str] = None
    AWS_SECRET_ACCESS_KEY: Optional[str] = None
    AWS_BUCKET_NAME: Optional[str] = None
    
    class Config:
        env_file = ".env"
        case_sensitive = True

settings = Settings()
