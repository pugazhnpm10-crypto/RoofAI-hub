import enum
from datetime import datetime

from sqlalchemy import (
    BigInteger,
    Boolean,
    DateTime,
    Enum,
    ForeignKey,
    Integer,
    String,
    Text,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class JobType(str, enum.Enum):
    JOB_2D = "2d"
    JOB_3D = "3d"


class JobDifficulty(str, enum.Enum):
    STANDARD = "standard"
    COMPLEX = "complex"
    DIFFICULT = "difficult"


class QAStatus(str, enum.Enum):
    PENDING = "pending"
    APPROVED = "approved"
    REJECTED = "rejected"


class PropertyType(str, enum.Enum):
    RESIDENTIAL = "residential"
    COMMERCIAL = "commercial"
    INDUSTRIAL = "industrial"

class RoofType(str, enum.Enum):
    SHINGLE = "shingle"
    TILE = "tile"
    METAL = "metal"
    FLAT = "flat"
    SLATE = "slate"
    OTHER = "other"

print("JOB FILE:", __file__)
print("PropertyType:", [e.value for e in PropertyType])
print("RoofType:", [e.value for e in RoofType])

class JobPriority(str, enum.Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    URGENT = "urgent"


class JobStatus(str, enum.Enum):
    NEW = "new"
    SCHEDULED = "scheduled"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"
    CANCELLED = "cancelled"


class Job(Base):
    __tablename__ = "jobs"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    job_id: Mapped[str] = mapped_column(String(20), unique=True, index=True, nullable=False)  # RF-2401
    property_address: Mapped[str] = mapped_column(String(500), nullable=False, index=True)
    client_name: Mapped[str | None] = mapped_column(String(255), nullable=True)
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    tags: Mapped[str | None] = mapped_column(String(500), nullable=True)  # comma-separated

    # Customer Information
    customer_email: Mapped[str | None] = mapped_column(String(255), nullable=True)
    customer_phone: Mapped[str | None] = mapped_column(String(30), nullable=True)

    # Property Information
    property_type: Mapped[PropertyType] = mapped_column(
    Enum(
        PropertyType,
        values_callable=lambda x: [e.value for e in x],
    ),
    default=PropertyType.RESIDENTIAL,
    nullable=False,
)
    lot_size_sqft: Mapped[int | None] = mapped_column(Integer, nullable=True)

    # Roof Information
    roof_type: Mapped[RoofType] = mapped_column(
    Enum(
        RoofType,
        values_callable=lambda x: [e.value for e in x],
    ),
    default=RoofType.SHINGLE,
    nullable=False,
)
    roof_age_years: Mapped[int | None] = mapped_column(Integer, nullable=True)
    stories: Mapped[int | None] = mapped_column(Integer, nullable=True)

    # Workflow
    sales_rep_id: Mapped[int | None] = mapped_column(ForeignKey("users.id"), nullable=True, index=True)
    priority: Mapped[JobPriority] = mapped_column(
    Enum(
        JobPriority,
        values_callable=lambda x: [e.value for e in x],
    ),
    default=JobPriority.MEDIUM,
    nullable=False,
    index=True,
)
    job_status: Mapped[JobStatus] = mapped_column(
    Enum(
        JobStatus,
        values_callable=lambda x: [e.value for e in x],
    ),
    default=JobStatus.NEW,
    nullable=False,
    index=True,
)

    # Classification
    job_type: Mapped[JobType] = mapped_column(
    Enum(
        JobType,
        values_callable=lambda x: [e.value for e in x],
    ),
    nullable=False,
)
    difficulty: Mapped[JobDifficulty] = mapped_column(
    Enum(
        JobDifficulty,
        values_callable=lambda x: [e.value for e in x],
    ),
    default=JobDifficulty.STANDARD,
)
    qa_status: Mapped[QAStatus] = mapped_column(
    Enum(
        QAStatus,
        values_callable=lambda x: [e.value for e in x],
    ),
    default=QAStatus.PENDING,
)

    # Counts (denormalized for performance)
    image_count: Mapped[int] = mapped_column(Integer, default=0)
    video_count: Mapped[int] = mapped_column(Integer, default=0)
    document_count: Mapped[int] = mapped_column(Integer, default=0)
    folder_size_bytes: Mapped[int] = mapped_column(BigInteger, default=0)

    # File availability flags (quick lookup without joining files table)
    has_overhead: Mapped[bool] = mapped_column(Boolean, default=False)
    has_north: Mapped[bool] = mapped_column(Boolean, default=False)
    has_east: Mapped[bool] = mapped_column(Boolean, default=False)
    has_west: Mapped[bool] = mapped_column(Boolean, default=False)
    has_south: Mapped[bool] = mapped_column(Boolean, default=False)
    has_street_view: Mapped[bool] = mapped_column(Boolean, default=False)
    has_ground_altitude: Mapped[bool] = mapped_column(Boolean, default=False)
    has_before: Mapped[bool] = mapped_column(Boolean, default=False)
    has_after: Mapped[bool] = mapped_column(Boolean, default=False)
    has_roof_under: Mapped[bool] = mapped_column(Boolean, default=False)
    has_3d_viewer: Mapped[bool] = mapped_column(Boolean, default=False)
    has_pitch: Mapped[bool] = mapped_column(Boolean, default=False)
    has_height: Mapped[bool] = mapped_column(Boolean, default=False)
    has_qa: Mapped[bool] = mapped_column(Boolean, default=False)

    # Relations
    uploader_id: Mapped[int] = mapped_column(
        ForeignKey("users.id"),
        nullable=False,
        index=True,
    )

    uploader: Mapped["User"] = relationship(
        "User",
        back_populates="jobs",
        foreign_keys=[uploader_id],
    )

    sales_rep: Mapped["User"] = relationship(
        "User",
        back_populates="assigned_jobs",
        foreign_keys=[sales_rep_id],
    )

    files: Mapped[list["JobFile"]] = relationship(
        "JobFile",
        back_populates="job",
        cascade="all, delete-orphan",
    )

    comments: Mapped[list["Comment"]] = relationship(
        "Comment",
        back_populates="job",
        cascade="all, delete-orphan",
    )

    activity_logs: Mapped[list["ActivityLog"]] = relationship(
        "ActivityLog",
        back_populates="job",
    )

    favorites: Mapped[list["Favorite"]] = relationship(
        "Favorite",
        back_populates="job",
        cascade="all, delete-orphan",
    )

    # Timestamps
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        index=True,
    )

    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
    )

    def __repr__(self) -> str:
        return f"<Job id={self.id} job_id={self.job_id} type={self.job_type}>"
