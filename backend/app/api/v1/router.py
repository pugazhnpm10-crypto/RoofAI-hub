from fastapi import APIRouter

from app.api.v1.endpoints import auth, jobs, users, analytics

api_router = APIRouter(prefix="/api/v1")

api_router.include_router(auth.router)
api_router.include_router(jobs.router)
api_router.include_router(users.router)
api_router.include_router(analytics.router)
