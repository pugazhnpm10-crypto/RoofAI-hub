"""
Pluggable storage backend.
Switch via STORAGE_BACKEND env var: local | s3 | azure | gcs
"""
import io
import os
from abc import ABC, abstractmethod
from pathlib import Path

import aiofiles

from app.core.config import settings


class StorageBackend(ABC):
    @abstractmethod
    async def save(self, data: bytes, path: str, content_type: str = "application/octet-stream") -> str:
        """Save bytes and return the public/stored path."""

    @abstractmethod
    async def delete(self, path: str) -> None:
        """Delete a stored file by path."""

    @abstractmethod
    async def get_url(self, path: str, expires_seconds: int = 3600) -> str:
        """Return a (pre-signed) URL for the given path."""

    @abstractmethod
    async def exists(self, path: str) -> bool:
        """Return True if the file exists."""


# ─── Local ─────────────────────────────────────────────────────────────────────

class LocalStorage(StorageBackend):
    def __init__(self, base_path: str = settings.LOCAL_STORAGE_PATH):
        self.base = Path(base_path)
        self.base.mkdir(parents=True, exist_ok=True)

    async def save(self, data: bytes, path: str, content_type: str = "application/octet-stream") -> str:
        full = self.base / path
        full.parent.mkdir(parents=True, exist_ok=True)
        async with aiofiles.open(full, "wb") as f:
            await f.write(data)
        return path

    async def delete(self, path: str) -> None:
        full = self.base / path
        if full.exists():
            full.unlink()

    async def get_url(self, path: str, expires_seconds: int = 3600) -> str:
        return f"/files/{path}"   # served by FastAPI static files

    async def exists(self, path: str) -> bool:
        return (self.base / path).exists()


# ─── S3 ────────────────────────────────────────────────────────────────────────

class S3Storage(StorageBackend):
    def __init__(self):
        import boto3
        self.s3 = boto3.client(
            "s3",
            aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
            aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
            region_name=settings.AWS_REGION,
        )
        self.bucket = settings.AWS_BUCKET_NAME

    async def save(self, data: bytes, path: str, content_type: str = "application/octet-stream") -> str:
        self.s3.put_object(Bucket=self.bucket, Key=path, Body=data, ContentType=content_type)
        return path

    async def delete(self, path: str) -> None:
        self.s3.delete_object(Bucket=self.bucket, Key=path)

    async def get_url(self, path: str, expires_seconds: int = 3600) -> str:
        return self.s3.generate_presigned_url(
            "get_object",
            Params={"Bucket": self.bucket, "Key": path},
            ExpiresIn=expires_seconds,
        )

    async def exists(self, path: str) -> bool:
        try:
            self.s3.head_object(Bucket=self.bucket, Key=path)
            return True
        except Exception:
            return False


# ─── Azure ─────────────────────────────────────────────────────────────────────

class AzureStorage(StorageBackend):
    def __init__(self):
        from azure.storage.blob import BlobServiceClient
        self.client = BlobServiceClient.from_connection_string(settings.AZURE_CONNECTION_STRING)
        self.container = settings.AZURE_CONTAINER_NAME

    async def save(self, data: bytes, path: str, content_type: str = "application/octet-stream") -> str:
        blob = self.client.get_blob_client(container=self.container, blob=path)
        blob.upload_blob(data, overwrite=True, content_settings={"content_type": content_type})
        return path

    async def delete(self, path: str) -> None:
        blob = self.client.get_blob_client(container=self.container, blob=path)
        blob.delete_blob()

    async def get_url(self, path: str, expires_seconds: int = 3600) -> str:
        from datetime import datetime, timedelta
        from azure.storage.blob import generate_blob_sas, BlobSasPermissions
        sas = generate_blob_sas(
            self.client.account_name,
            self.container,
            path,
            account_key=self.client.credential.account_key,
            permission=BlobSasPermissions(read=True),
            expiry=datetime.utcnow() + timedelta(seconds=expires_seconds),
        )
        return f"https://{self.client.account_name}.blob.core.windows.net/{self.container}/{path}?{sas}"

    async def exists(self, path: str) -> bool:
        blob = self.client.get_blob_client(container=self.container, blob=path)
        return blob.exists()


# ─── Factory ───────────────────────────────────────────────────────────────────

def get_storage() -> StorageBackend:
    backend = settings.STORAGE_BACKEND
    if backend == "s3":
        return S3Storage()
    if backend == "azure":
        return AzureStorage()
    # gcs and local both fall through to local for now
    return LocalStorage()


# Singleton (module-level)
storage: StorageBackend = get_storage()
