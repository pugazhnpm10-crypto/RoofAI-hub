import enum
from datetime import datetime

from sqlalchemy import (
    BigInteger, Boolean, DateTime, Enum, ForeignKey,
    Integer, String, Text, func,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class FileCategory(str, enum.Enum):
    OVERHEAD = "overhead"
    NORTH = "north"
    EAST = "east"
    WEST = "west"
    SOUTH = "south"
    STREET_VIEW = "street_view"
    GROUND_ALTITUDE = "ground_altitude"
    BEFORE = "before"
    AFTER = "after"
    ROOF_UNDER = "roof_under"
    VIEWER_3D = "3d_viewer"
    PITCH = "pitch"
    HEIGHT = "height"
    QA = "qa"
    VIDEO = "video"
    DOCUMENT = "document"
    OTHER = "other"


class JobFile(Base):
    __tablename__ = "job_files"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    job_id: Mapped[int] = mapped_column(ForeignKey("jobs.id"), nullable=False, index=True)
    job: Mapped["Job"] = relationship("Job", back_populates="files")  # type: ignore[name-defined]

    original_filename: Mapped[str] = mapped_column(String(500), nullable=False)
    stored_path: Mapped[str] = mapped_column(String(1000), nullable=False)
    thumbnail_path: Mapped[str | None] = mapped_column(String(1000), nullable=True)
    category: Mapped[FileCategory] = mapped_column(Enum(FileCategory), nullable=False)
    mime_type: Mapped[str] = mapped_column(String(100), nullable=False)
    size_bytes: Mapped[int] = mapped_column(BigInteger, nullable=False)
    width: Mapped[int | None] = mapped_column(Integer, nullable=True)   # image dims
    height: Mapped[int | None] = mapped_column(Integer, nullable=True)
    duration_seconds: Mapped[float | None] = mapped_column(Integer, nullable=True)  # video
    is_primary: Mapped[bool] = mapped_column(Boolean, default=False)     # main image for category
    sort_order: Mapped[int] = mapped_column(Integer, default=0)

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


# ─── Comment ───────────────────────────────────────────────────────────────────

class Comment(Base):
    __tablename__ = "comments"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    job_id: Mapped[int] = mapped_column(ForeignKey("jobs.id"), nullable=False, index=True)
    author_id: Mapped[int] = mapped_column(ForeignKey("users.id"), nullable=False)
    parent_id: Mapped[int | None] = mapped_column(ForeignKey("comments.id"), nullable=True)

    body: Mapped[str] = mapped_column(Text, nullable=False)

    job: Mapped["Job"] = relationship("Job", back_populates="comments")  # type: ignore
    author: Mapped["User"] = relationship("User", back_populates="comments")  # type: ignore
    replies: Mapped[list["Comment"]] = relationship("Comment", back_populates="parent")
    parent: Mapped["Comment | None"] = relationship("Comment", back_populates="replies", remote_side="Comment.id")

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())


# ─── Activity Log ──────────────────────────────────────────────────────────────

class ActivityAction(str, enum.Enum):
    CREATED = "created"
    UPDATED = "updated"
    IMAGES_ADDED = "images_added"
    VIDEOS_ADDED = "videos_added"
    FOLDER_UPLOADED = "folder_uploaded"
    COMMENT_ADDED = "comment_added"
    QA_APPROVED = "qa_approved"
    QA_REJECTED = "qa_rejected"
    DELETED = "deleted"
    FAVORITED = "favorited"


class ActivityLog(Base):
    __tablename__ = "activity_logs"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), nullable=False, index=True)
    job_id: Mapped[int | None] = mapped_column(ForeignKey("jobs.id"), nullable=True, index=True)
    action: Mapped[ActivityAction] = mapped_column(Enum(ActivityAction), nullable=False)
    detail: Mapped[str | None] = mapped_column(String(500), nullable=True)

    user: Mapped["User"] = relationship("User", back_populates="activity_logs")  # type: ignore
    job: Mapped["Job | None"] = relationship("Job", back_populates="activity_logs")  # type: ignore

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), index=True)


# ─── Favorite ──────────────────────────────────────────────────────────────────

class Favorite(Base):
    __tablename__ = "favorites"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), nullable=False, index=True)
    job_id: Mapped[int] = mapped_column(ForeignKey("jobs.id"), nullable=False, index=True)

    user: Mapped["User"] = relationship("User", back_populates="favorites")  # type: ignore
    job: Mapped["Job"] = relationship("Job", back_populates="favorites")  # type: ignore

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
