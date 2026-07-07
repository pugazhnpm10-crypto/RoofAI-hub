from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Query
from sqlalchemy import func, select

from app.core.dependencies import CurrentUser, DBSession
from app.models.job import Job, JobType
from app.models.user import User
from app.models.file import ActivityLog, ActivityAction

router = APIRouter(prefix="/analytics", tags=["analytics"])


@router.get("/dashboard")
async def dashboard_stats(db: DBSession, current_user: CurrentUser):
    now = datetime.now(timezone.utc)
    today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)
    week_start = today_start - timedelta(days=7)
    month_start = today_start - timedelta(days=30)

    total_jobs = (await db.execute(select(func.count()).select_from(Job))).scalar_one()
    total_users = (await db.execute(select(func.count()).select_from(User))).scalar_one()
    total_images = (await db.execute(select(func.sum(Job.image_count)))).scalar_one() or 0
    total_videos = (await db.execute(select(func.sum(Job.video_count)))).scalar_one() or 0
    total_bytes = (await db.execute(select(func.sum(Job.folder_size_bytes)))).scalar_one() or 0

    jobs_3d = (await db.execute(select(func.count()).select_from(Job).where(Job.job_type == JobType.JOB_3D))).scalar_one()
    jobs_2d = total_jobs - jobs_3d

    today_uploads = (await db.execute(
        select(func.count()).select_from(Job).where(Job.created_at >= today_start)
    )).scalar_one()
    week_uploads = (await db.execute(
        select(func.count()).select_from(Job).where(Job.created_at >= week_start)
    )).scalar_one()
    month_uploads = (await db.execute(
        select(func.count()).select_from(Job).where(Job.created_at >= month_start)
    )).scalar_one()

    return {
        "total_jobs": total_jobs,
        "total_users": total_users,
        "total_images": total_images,
        "total_videos": total_videos,
        "total_storage_bytes": total_bytes,
        "jobs_3d": jobs_3d,
        "jobs_2d": jobs_2d,
        "today_uploads": today_uploads,
        "week_uploads": week_uploads,
        "month_uploads": month_uploads,
    }


@router.get("/uploads-per-day")
async def uploads_per_day(
    db: DBSession,
    current_user: CurrentUser,
    days: int = Query(14, ge=1, le=90),
):
    """Returns daily upload counts for the last N days."""
    start = datetime.now(timezone.utc) - timedelta(days=days)
    result = await db.execute(
        select(
            func.date_trunc("day", Job.created_at).label("day"),
            func.count().label("count"),
        )
        .where(Job.created_at >= start)
        .group_by("day")
        .order_by("day")
    )
    rows = result.all()
    return [{"date": str(r.day.date()), "count": r.count} for r in rows]


@router.get("/top-uploaders")
async def top_uploaders(
    db: DBSession,
    current_user: CurrentUser,
    limit: int = Query(10, ge=1, le=50),
):
    result = await db.execute(
        select(User.id, User.full_name, User.avatar_url, func.count(Job.id).label("job_count"))
        .join(Job, Job.uploader_id == User.id)
        .group_by(User.id)
        .order_by(func.count(Job.id).desc())
        .limit(limit)
    )
    return [
        {"user_id": r.id, "name": r.full_name, "avatar": r.avatar_url, "job_count": r.job_count}
        for r in result.all()
    ]


@router.get("/recent-activity")
async def recent_activity(
    db: DBSession,
    current_user: CurrentUser,
    limit: int = Query(20, ge=1, le=100),
):
    from sqlalchemy.orm import selectinload
    result = await db.execute(
        select(ActivityLog)
        .options(selectinload(ActivityLog.user), selectinload(ActivityLog.job))
        .order_by(ActivityLog.created_at.desc())
        .limit(limit)
    )
    logs = result.scalars().all()
    return [
        {
            "id": l.id,
            "action": l.action,
            "detail": l.detail,
            "user": l.user.full_name if l.user else None,
            "job_id": l.job.job_id if l.job else None,
            "created_at": l.created_at,
        }
        for l in logs
    ]
