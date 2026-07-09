import uuid
from pathlib import Path

from PIL import Image
import io

from sqlalchemy import select, func, or_, and_
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.job import Job, JobType, QAStatus
from app.models.file import JobFile, FileCategory, ActivityLog, ActivityAction
from app.models.user import User
from app.schemas.job import JobCreate, JobUpdate
from app.services.storage_service import storage
from app.utils.file_detection import detect_category, detect_job_type, validate_folder
from app.core.config import settings


class JobService:
    def __init__(self, db: AsyncSession):
        self.db = db

    # ─── ID generation ─────────────────────────────────────────────────────────

    async def _next_job_id(self) -> str:
        result = await self.db.execute(select(func.count()).select_from(Job))
        count = result.scalar_one()
        return f"RF-{2401 + count:04d}"

    # ─── CRUD ──────────────────────────────────────────────────────────────────

    async def create(self, data: JobCreate, uploader: User) -> Job:
        job_id = await self._next_job_id()
        job = Job(
            job_id=job_id,
            property_address=data.property_address,
            client_name=data.client_name,
            notes=data.notes,
            tags=data.tags,
            job_type=data.job_type or JobType.JOB_2D,
            difficulty=data.difficulty,
            customer_email=data.customer_email,
            customer_phone=data.customer_phone,
            property_type=data.property_type,
            lot_size_sqft=data.lot_size_sqft,
            roof_type=data.roof_type,
            roof_age_years=data.roof_age_years,
            stories=data.stories,
            sales_rep_id=data.sales_rep_id,
            priority=data.priority,
            job_status=data.job_status,
            uploader_id=uploader.id,
        )
        self.db.add(job)
        await self.db.flush()
        # Eager-load relationships accessed by JobRead.from_orm_job() to avoid
        # async lazy-load (MissingGreenlet) errors when the router serializes
        # the response immediately after creation.
        await self.db.refresh(job, attribute_names=["uploader", "sales_rep"])
        await self._log(uploader.id, job.id, ActivityAction.CREATED)
        return job

    async def get_by_id(self, job_id: int) -> Job | None:
        result = await self.db.execute(
            select(Job)
            .options(
                selectinload(Job.uploader),
                selectinload(Job.sales_rep),
                selectinload(Job.files),
            )
            .where(Job.id == job_id)
        )
        return result.scalar_one_or_none()

    async def get_by_job_id(self, job_id: str) -> Job | None:
        result = await self.db.execute(
            select(Job)
            .options(
                selectinload(Job.uploader),
                selectinload(Job.sales_rep),
                selectinload(Job.files),
            )
            .where(Job.job_id == job_id)
        )
        return result.scalar_one_or_none()

    async def list_jobs(
        self,
        page: int = 1,
        per_page: int = 20,
        search: str | None = None,
        job_type: str | None = None,
        qa_status: str | None = None,
        has_video: bool | None = None,
        only_mine: bool = False,
        user_id: int | None = None,
        missing_files: bool | None = None,
    ) -> tuple[list[Job], int]:
        q = select(Job).options(
            selectinload(Job.uploader),
            selectinload(Job.sales_rep),
            selectinload(Job.files),
        )

        filters = []
        if search:
            filters.append(or_(
                Job.property_address.ilike(f"%{search}%"),
                Job.job_id.ilike(f"%{search}%"),
                Job.tags.ilike(f"%{search}%"),
            ))
        if job_type:
            filters.append(Job.job_type == job_type)
        if qa_status:
            filters.append(Job.qa_status == qa_status)
        if has_video is True:
            filters.append(Job.has_3d_viewer == True)
        if only_mine and user_id:
            filters.append(Job.uploader_id == user_id)
        if missing_files:
            filters.append(or_(
                Job.has_overhead == False,
                Job.has_north == False,
                Job.has_east == False,
                Job.has_west == False,
                Job.has_south == False,
            ))

        if filters:
            q = q.where(and_(*filters))

        count_q = await self.db.execute(select(func.count()).select_from(q.subquery()))
        total = count_q.scalar_one()

        q = q.order_by(Job.created_at.desc()).offset((page - 1) * per_page).limit(per_page)
        result = await self.db.execute(q)
        return result.scalars().all(), total

    async def update(self, job: Job, data: JobUpdate, user: User) -> Job:
        for field, value in data.model_dump(exclude_unset=True).items():
            setattr(job, field, value)
        await self.db.flush()
        await self.db.refresh(job, attribute_names=["uploader", "sales_rep"])
        await self._log(user.id, job.id, ActivityAction.UPDATED)
        return job

    async def delete(self, job: Job, user: User) -> None:
        # Delete all stored files
        for f in job.files:
            await storage.delete(f.stored_path)
            if f.thumbnail_path:
                await storage.delete(f.thumbnail_path)
        await self._log(user.id, job.id, ActivityAction.DELETED, job.job_id)
        await self.db.delete(job)
        await self.db.flush()

    # ─── File handling ─────────────────────────────────────────────────────────

    async def add_file(
        self,
        job: Job,
        filename: str,
        data: bytes,
        content_type: str,
        user: User,
        category: FileCategory | None = None,
    ) -> JobFile:
        if category is None:
            category = detect_category(filename)

        ext = Path(filename).suffix.lower()
        stored_name = f"jobs/{job.job_id}/{category.value}/{uuid.uuid4().hex}{ext}"
        await storage.save(data, stored_name, content_type)

        # Generate thumbnail for images
        thumb_path = None
        width = height = None
        if content_type.startswith("image/"):
            try:
                img = Image.open(io.BytesIO(data))
                width, height = img.size
                img.thumbnail((settings.THUMBNAIL_WIDTH, settings.THUMBNAIL_HEIGHT))
                thumb_buf = io.BytesIO()
                img.save(thumb_buf, format="JPEG", quality=settings.THUMBNAIL_QUALITY)
                thumb_path = stored_name.replace(ext, "_thumb.jpg")
                await storage.save(thumb_buf.getvalue(), thumb_path, "image/jpeg")
            except Exception:
                pass

        file_obj = JobFile(
            job_id=job.id,
            original_filename=filename,
            stored_path=stored_name,
            thumbnail_path=thumb_path,
            category=category,
            mime_type=content_type,
            size_bytes=len(data),
            width=width,
            height=height,
        )
        self.db.add(file_obj)

        # Update flags and counts
        self._update_job_flags(job, category)
        job.folder_size_bytes += len(data)

        if content_type.startswith("image/"):
            job.image_count += 1
        elif content_type.startswith("video/"):
            job.video_count += 1
        else:
            job.document_count += 1

        # Auto-detect job type after adding files
        categories = [f.category for f in job.files] + [category]
        directional = {FileCategory.NORTH, FileCategory.EAST, FileCategory.WEST, FileCategory.SOUTH}
        if set(categories) & directional:
            job.job_type = JobType.JOB_3D

        await self.db.flush()
        return file_obj

    def _update_job_flags(self, job: Job, category: FileCategory) -> None:
        flag_map = {
            FileCategory.OVERHEAD: "has_overhead",
            FileCategory.NORTH: "has_north",
            FileCategory.EAST: "has_east",
            FileCategory.WEST: "has_west",
            FileCategory.SOUTH: "has_south",
            FileCategory.STREET_VIEW: "has_street_view",
            FileCategory.GROUND_ALTITUDE: "has_ground_altitude",
            FileCategory.BEFORE: "has_before",
            FileCategory.AFTER: "has_after",
            FileCategory.ROOF_UNDER: "has_roof_under",
            FileCategory.VIEWER_3D: "has_3d_viewer",
            FileCategory.PITCH: "has_pitch",
            FileCategory.HEIGHT: "has_height",
            FileCategory.QA: "has_qa",
        }
        if flag := flag_map.get(category):
            setattr(job, flag, True)

    async def validate_filenames(self, filenames: list[str]) -> dict:
        return validate_folder(filenames)

    # ─── Duplicate detection ───────────────────────────────────────────────────

    async def check_duplicate(self, address: str) -> Job | None:
        result = await self.db.execute(
            select(Job).where(Job.property_address.ilike(f"%{address[:30]}%")).limit(1)
        )
        return result.scalar_one_or_none()

    # ─── Sales reps ────────────────────────────────────────────────────────────

    async def get_sales_reps(self) -> list[User]:
        result = await self.db.execute(
            select(User).where(User.is_active == True).order_by(User.full_name)
        )
        return result.scalars().all()

    # ─── Analytics ─────────────────────────────────────────────────────────────

    async def get_stats(self) -> dict:
        total = (await self.db.execute(select(func.count()).select_from(Job))).scalar_one()
        jobs_3d = (await self.db.execute(select(func.count()).select_from(Job).where(Job.job_type == JobType.JOB_3D))).scalar_one()
        jobs_2d = total - jobs_3d
        pending_qa = (await self.db.execute(select(func.count()).select_from(Job).where(Job.qa_status == QAStatus.PENDING))).scalar_one()
        total_imgs = (await self.db.execute(select(func.sum(Job.image_count)).select_from(Job))).scalar_one() or 0
        total_vids = (await self.db.execute(select(func.sum(Job.video_count)).select_from(Job))).scalar_one() or 0
        total_bytes = (await self.db.execute(select(func.sum(Job.folder_size_bytes)).select_from(Job))).scalar_one() or 0
        return {
            "total_jobs": total,
            "jobs_3d": jobs_3d,
            "jobs_2d": jobs_2d,
            "pending_qa": pending_qa,
            "total_images": total_imgs,
            "total_videos": total_vids,
            "total_storage_bytes": total_bytes,
        }

    # ─── Logging ───────────────────────────────────────────────────────────────

    async def _log(self, user_id: int, job_id: int, action: ActivityAction, detail: str | None = None) -> None:
        log = ActivityLog(user_id=user_id, job_id=job_id, action=action, detail=detail)
        self.db.add(log)
