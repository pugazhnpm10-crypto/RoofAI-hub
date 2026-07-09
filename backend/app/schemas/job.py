import re
from datetime import datetime

from pydantic import BaseModel, EmailStr, Field, field_validator

from app.models.job import (
    JobDifficulty,
    JobPriority,
    JobStatus,
    JobType,
    PropertyType,
    QAStatus,
    RoofType,
)
from app.models.file import FileCategory

PHONE_REGEX = re.compile(r"^\+?[0-9\s\-\(\)]{7,20}$")


# ─── File ──────────────────────────────────────────────────────────────────────

class JobFileRead(BaseModel):
    id: int
    original_filename: str
    stored_path: str
    thumbnail_path: str | None
    category: FileCategory
    mime_type: str
    size_bytes: int
    width: int | None
    height: int | None
    duration_seconds: float | None
    is_primary: bool
    sort_order: int
    created_at: datetime

    model_config = {"from_attributes": True}


# ─── Job ───────────────────────────────────────────────────────────────────────

class JobCreate(BaseModel):
    property_address: str = Field(min_length=5, max_length=500)
    client_name: str | None = None
    notes: str | None = None
    tags: str | None = None
    job_type: JobType | None = None   # None = auto-detect
    difficulty: JobDifficulty = JobDifficulty.STANDARD

    # Customer Information
    customer_email: EmailStr | None = None
    customer_phone: str | None = None

    # Property Information
    property_type: PropertyType = PropertyType.RESIDENTIAL
    lot_size_sqft: int | None = Field(default=None, gt=0, le=10_000_000)

    # Roof Information
    roof_type: RoofType = RoofType.SHINGLE
    roof_age_years: int | None = Field(default=None, ge=0, le=150)
    stories: int | None = Field(default=None, ge=1, le=50)

    # Sales Rep / Priority / Status
    sales_rep_id: int | None = None
    priority: JobPriority = JobPriority.MEDIUM
    job_status: JobStatus = JobStatus.NEW

    # Duplicate-detection override
    force_create: bool = False

    @field_validator("customer_phone")
    @classmethod
    def validate_phone(cls, v: str | None) -> str | None:
        if v is None or v.strip() == "":
            return None
        if not PHONE_REGEX.match(v):
            raise ValueError("Invalid phone number format")
        return v


class JobUpdate(BaseModel):
    property_address: str | None = None
    client_name: str | None = None
    notes: str | None = None
    tags: str | None = None
    job_type: JobType | None = None
    difficulty: JobDifficulty | None = None
    qa_status: QAStatus | None = None

    # Customer Information
    customer_email: EmailStr | None = None
    customer_phone: str | None = None

    # Property Information
    property_type: PropertyType | None = None
    lot_size_sqft: int | None = Field(default=None, gt=0, le=10_000_000)

    # Roof Information
    roof_type: RoofType | None = None
    roof_age_years: int | None = Field(default=None, ge=0, le=150)
    stories: int | None = Field(default=None, ge=1, le=50)

    # Sales Rep / Priority / Status
    sales_rep_id: int | None = None
    priority: JobPriority | None = None
    job_status: JobStatus | None = None

    @field_validator("customer_phone")
    @classmethod
    def validate_phone(cls, v: str | None) -> str | None:
        if v is None or v.strip() == "":
            return None
        if not PHONE_REGEX.match(v):
            raise ValueError("Invalid phone number format")
        return v


class JobAvailability(BaseModel):
    """Checklist of available file categories."""
    overhead: bool
    north: bool
    east: bool
    west: bool
    south: bool
    street_view: bool
    ground_altitude: bool
    before: bool
    after: bool
    roof_under: bool
    viewer_3d: bool
    pitch: bool
    height: bool
    qa: bool


class JobRead(BaseModel):
    id: int
    job_id: str
    property_address: str
    client_name: str | None
    notes: str | None
    tags: str | None
    job_type: JobType
    difficulty: JobDifficulty
    qa_status: QAStatus

    # Customer Information
    customer_email: str | None
    customer_phone: str | None

    # Property Information
    property_type: PropertyType
    lot_size_sqft: int | None

    # Roof Information
    roof_type: RoofType
    roof_age_years: int | None
    stories: int | None

    # Sales Rep / Priority / Status
    sales_rep_id: int | None
    sales_rep_name: str | None
    priority: JobPriority
    job_status: JobStatus

    image_count: int
    video_count: int
    document_count: int
    folder_size_bytes: int
    availability: JobAvailability
    files: list[JobFileRead] = []
    uploader_id: int
    uploader_name: str
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}

    @classmethod
    def from_orm_job(cls, job: "Job") -> "JobRead":  # type: ignore
        return cls(
            id=job.id,
            job_id=job.job_id,
            property_address=job.property_address,
            client_name=job.client_name,
            notes=job.notes,
            tags=job.tags,
            job_type=job.job_type,
            difficulty=job.difficulty,
            qa_status=job.qa_status,
            customer_email=job.customer_email,
            customer_phone=job.customer_phone,
            property_type=job.property_type,
            lot_size_sqft=job.lot_size_sqft,
            roof_type=job.roof_type,
            roof_age_years=job.roof_age_years,
            stories=job.stories,
            sales_rep_id=job.sales_rep_id,
            sales_rep_name=job.sales_rep.full_name if job.sales_rep else None,
            priority=job.priority,
            job_status=job.job_status,
            image_count=job.image_count,
            video_count=job.video_count,
            document_count=job.document_count,
            folder_size_bytes=job.folder_size_bytes,
            availability=JobAvailability(
                overhead=job.has_overhead,
                north=job.has_north,
                east=job.has_east,
                west=job.has_west,
                south=job.has_south,
                street_view=job.has_street_view,
                ground_altitude=job.has_ground_altitude,
                before=job.has_before,
                after=job.has_after,
                roof_under=job.has_roof_under,
                viewer_3d=job.has_3d_viewer,
                pitch=job.has_pitch,
                height=job.has_height,
                qa=job.has_qa,
            ),

            files=[
                JobFileRead.model_validate(f)
                for f in job.files
            ],

            uploader_id=job.uploader_id,
            uploader_name=job.uploader.full_name if job.uploader else "Unknown",
            created_at=job.created_at,
            updated_at=job.updated_at,
        )


class JobListResponse(BaseModel):
    items: list[JobRead]
    total: int
    page: int
    per_page: int
    pages: int


# ─── Duplicate detection ───────────────────────────────────────────────────────

class DuplicateJobInfo(BaseModel):
    job_id: str
    property_address: str
    client_name: str | None
    created_at: datetime


class DuplicateJobError(BaseModel):
    message: str = "Possible duplicate found"
    existing_job: DuplicateJobInfo


# ─── Sales rep lookup ───────────────────────────────────────────────────────────

class SalesRepRead(BaseModel):
    id: int
    full_name: str
    email: str

    model_config = {"from_attributes": True}


# ─── Validation report ─────────────────────────────────────────────────────────

class ValidationItem(BaseModel):
    name: str
    category: str
    found: bool
    filename: str | None = None


class FolderValidationReport(BaseModel):
    folder_name: str
    image_count: int
    video_count: int
    document_count: int
    total_size_bytes: int
    detected_job_type: JobType
    items: list[ValidationItem]
    missing_required: list[str]
    can_proceed: bool
    duplicate_warning: str | None = None


# ─── Comments ──────────────────────────────────────────────────────────────────

class CommentCreate(BaseModel):
    body: str = Field(min_length=1, max_length=5000)
    parent_id: int | None = None


class CommentRead(BaseModel):
    id: int
    body: str
    author_id: int
    author_name: str
    author_avatar: str | None
    parent_id: int | None
    created_at: datetime
    updated_at: datetime
    replies: list["CommentRead"] = []

    model_config = {"from_attributes": True}


CommentRead.model_rebuild()
