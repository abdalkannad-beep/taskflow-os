import os
from pathlib import Path
from pydantic import BaseModel
class Settings(BaseModel):
    app_name: str = 'TaskFlow OS'
    version: str = '1.0.0-student-pro-cloud-db'
    secret_key: str = os.getenv('TASKFLOW_SECRET_KEY', 'change-this-secret-in-production')
    algorithm: str = 'HS256'
    access_token_expire_minutes: int = 60 * 24 * 30
    database_url: str = os.getenv('DATABASE_URL', f"sqlite:///{Path(__file__).resolve().parents[2] / 'taskflow.db'}")
settings = Settings()
