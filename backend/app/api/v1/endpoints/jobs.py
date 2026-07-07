import math
from typing import Annotated

from fastapi import APIRouter, File, Form, HTTPException, Query, UploadFile, status

from app.core.config import settings
from app.core.dependencies import AdminUser, CurrentUser, DBSession
from app.models.file import FileCategory
from app.schemas.job import (
    CommentCreate,
    CommentRead,
    DuplicateJobError,
    DuplicateJobInfo,
    FolderValidationReport,
    JobCreate,
    JobListResponse,
    JobRead,
    JobUpdate,
    SalesRepRead,
)
from app.services.job_service import JobService
from app.models.file import Comment, ActivityLog
from sqlalchemy import select, desc
from sqlalchemy.orm import selectinload

router = APIRouter(prefix="/jobs", tags=["jobs"])

MAX_BYTES = settings.MAX_FILE_SIZE_MB * 1024 * 1024


# ─── List / Search ─────────────────────────────────────────────────────────────

@router.get("", response_model=JobListResponse)
async def list_jobs(
    db: DBSession,
    current_user: CurrentUser,
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    search: str | None = None,
    job_type: str | None = None,
    qa_status: str | None = None,
    has_video: bool | None = None,
    only_mine: bool = False,
    missing_files: bool | None = None,
):
    svc = JobService(db)
    jobs, total = await svc.list_jobs(
        page=page,
        per_page=per_page,
        search=search,
        job_type=job_type,
        qa_status=qa_status,
        has_video=has_video,
        only_mine=only_mine,
        user_id=current_user.id,
        missing_files=missing_files,
    )
    return JobListResponse(
        items=[JobRead.from_orm_job(j) for j in jobs],
        total=total,
        page=page,
        per_page=per_page,
        pages=math.ceil(total / per_page),
    )


# ─── Create ────────────────────────────────────────────────────────────────────

@router.post("", response_model=JobRead, status_code=status.HTTP_201_CREATED)
async def create_job(data: JobCreate, db: DBSession, current_user: CurrentUser):
    svc = JobService(db)

    # Enterprise duplicate detection with force_create override.
    # Backward compatible: force_create defaults to False, so existing callers
    # that never send this field keep the original hard-block 409 behavior.
    if not data.force_create:
        dup = await svc.check_duplicate(data.property_address)
        if dup:
            raise HTTPException(
                status_code=409,
                detail=DuplicateJobError(
                    existing_job=DuplicateJobInfo(
                        job_id=dup.job_id,
                        property_address=dup.property_address,
                        client_name=dup.client_name,
                        created_at=dup.created_at,
                    )
                ).model_dump(mode="json"),
            )

    job = await svc.create(data, current_user)
    return JobRead.from_orm_job(job)


# ─── Validate folder ───────────────────────────────────────────────────────────

@router.post("/validate-folder", response_model=FolderValidationReport)
async def validate_folder(
    db: DBSession,
    current_user: CurrentUser,
    filenames: list[str],
    folder_name: str = "Job_Folder",
    total_size_bytes: int = 0,
):
    svc = JobService(db)
    report = await svc.validate_filenames(filenames)
    from app.models.job import JobType
    from app.schemas.job import ValidationItem
    return FolderValidationReport(
        folder_name=folder_name,
        image_count=report["image_count"],
        video_count=report["video_count"],
        document_count=report["document_count"],
        total_size_bytes=total_size_bytes,
        detected_job_type=JobType(report["detected_job_type"]),
        items=[ValidationItem(**i) for i in report["items"]],
        missing_required=report["missing_required"],
        can_proceed=report["can_proceed"],
    )


# ─── Get single ────────────────────────────────────────────────────────────────

@router.get("/{job_id}", response_model=JobRead)
async def get_job(job_id: str, db: DBSession, current_user: CurrentUser):
    job = await JobService(db).get_by_job_id(job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    return JobRead.from_orm_job(job)


# ─── Update ────────────────────────────────────────────────────────────────────

@router.patch("/{job_id}", response_model=JobRead)
async def update_job(job_id: str, data: JobUpdate, db: DBSession, current_user: CurrentUser):
    svc = JobService(db)
    job = await svc.get_by_job_id(job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    from app.models.user import UserRole
    if job.uploader_id != current_user.id and current_user.role != UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="Cannot edit another user's job")
    job = await svc.update(job, data, current_user)
    return JobRead.from_orm_job(job)


# ─── Delete ────────────────────────────────────────────────────────────────────

@router.delete("/{job_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_job(job_id: str, db: DBSession, admin: AdminUser):
    svc = JobService(db)
    job = await svc.get_by_job_id(job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    await svc.delete(job, admin)


# ─── Upload files ──────────────────────────────────────────────────────────────

@router.post("/{job_id}/files", status_code=status.HTTP_201_CREATED)
async def upload_files(
    job_id: str,
    db: DBSession,
    current_user: CurrentUser,
    files: list[UploadFile] = File(...),
    category: FileCategory | None = None,
):
    svc = JobService(db)
    job = await svc.get_by_job_id(job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    results = []
    for upload in files:
        data = await upload.read()
        if len(data) > MAX_BYTES:
            raise HTTPException(status_code=413, detail=f"File {upload.filename} exceeds {settings.MAX_FILE_SIZE_MB} MB limit")
        file_obj = await svc.add_file(
            job=job,
            filename=upload.filename or "unnamed",
            data=data,
            content_type=upload.content_type or "application/octet-stream",
            user=current_user,
            category=category,
        )
        results.append({"id": file_obj.id, "filename": file_obj.original_filename, "category": file_obj.category})

    return {"uploaded": len(results), "files": results}


# ─── Comments ──────────────────────────────────────────────────────────────────

@router.get("/{job_id}/comments", response_model=list[CommentRead])
async def get_comments(job_id: str, db: DBSession, current_user: CurrentUser):
    job = await JobService(db).get_by_job_id(job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    result = await db.execute(
        select(Comment)
        .options(selectinload(Comment.author), selectinload(Comment.replies))
        .where(Comment.job_id == job.id, Comment.parent_id.is_(None))
        .order_by(Comment.created_at)
    )
    comments = result.scalars().all()
    return [
        CommentRead(
            id=c.id,
            body=c.body,
            author_id=c.author_id,
            author_name=c.author.full_name,
            author_avatar=c.author.avatar_url,
            parent_id=c.parent_id,
            created_at=c.created_at,
            updated_at=c.updated_at,
        )
        for c in comments
    ]


@router.post("/{job_id}/comments", response_model=CommentRead, status_code=201)
async def add_comment(job_id: str, data: CommentCreate, db: DBSession, current_user: CurrentUser):
    job = await JobService(db).get_by_job_id(job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    comment = Comment(
        job_id=job.id,
        author_id=current_user.id,
        parent_id=data.parent_id,
        body=data.body,
    )
    db.add(comment)
    await db.flush()
    return CommentRead(
        id=comment.id,
        body=comment.body,
        author_id=comment.author_id,
        author_name=current_user.full_name,
        author_avatar=current_user.avatar_url,
        parent_id=comment.parent_id,
        created_at=comment.created_at,
        updated_at=comment.updated_at,
    )


# ─── Sales Reps ────────────────────────────────────────────────────────────────

@router.get("/meta/sales-reps", response_model=list[SalesRepRead])
async def get_sales_reps(db: DBSession, current_user: CurrentUser):
    reps = await JobService(db).get_sales_reps()
    return [SalesRepRead.model_validate(r) for r in reps]


# ─── Analytics ─────────────────────────────────────────────────────────────────

@router.get("/meta/stats")
async def get_stats(db: DBSession, current_user: CurrentUser):
    return await JobService(db).get_stats()
