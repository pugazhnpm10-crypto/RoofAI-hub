from pydantic_settings import BaseSettings
from typing import Literal


class Settings(BaseSettings):
    # App
    APP_NAME: str = "RoofAI Hub"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = False

    # Database
    DATABASE_URL: str = "postgresql+asyncpg://postgres:password@localhost/roofai_hub"
    DATABASE_POOL_SIZE: int = 20
    DATABASE_MAX_OVERFLOW: int = 10

    # Security
    SECRET_KEY: str = "change-me-in-production-use-256-bit-random-key"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    # Storage
    STORAGE_BACKEND: Literal["local", "s3", "azure", "gcs"] = "local"
    LOCAL_STORAGE_PATH: str = "./uploads"
    MAX_FILE_SIZE_MB: int = 500
    MAX_FOLDER_SIZE_GB: int = 10
    CHUNK_SIZE_MB: int = 5

    # AWS S3 (optional)
    AWS_ACCESS_KEY_ID: str = ""
    AWS_SECRET_ACCESS_KEY: str = ""
    AWS_BUCKET_NAME: str = ""
    AWS_REGION: str = "us-east-1"

    # Azure (optional)
    AZURE_CONNECTION_STRING: str = ""
    AZURE_CONTAINER_NAME: str = ""

    # GCS (optional)
    GCS_BUCKET_NAME: str = ""
    GCS_CREDENTIALS_PATH: str = ""

    # Redis / Celery
    REDIS_URL: str = "redis://localhost:6379/0"

    # CORS
    ALLOWED_ORIGINS: list[str] = ["http://localhost:3000"]

    # Thumbnails
    THUMBNAIL_WIDTH: int = 400
    THUMBNAIL_HEIGHT: int = 300
    THUMBNAIL_QUALITY: int = 85

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


settings = Settings()
