from fastapi import APIRouter, HTTPException, Query

from app.core.dependencies import AdminUser, CurrentUser, DBSession
from app.schemas.user import AdminUserUpdate, UserRead, UserUpdate
from app.services.user_service import UserService

router = APIRouter(prefix="/users", tags=["users"])


@router.get("", response_model=list[UserRead])
async def list_users(
    db: DBSession,
    admin: AdminUser,
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
):
    users, _ = await UserService(db).list_users(skip=skip, limit=limit)
    return users


@router.get("/me", response_model=UserRead)
async def get_me(current_user: CurrentUser):
    return current_user


@router.patch("/me", response_model=UserRead)
async def update_me(data: UserUpdate, db: DBSession, current_user: CurrentUser):
    return await UserService(db).update(current_user, data)


@router.get("/{user_id}", response_model=UserRead)
async def get_user(user_id: int, db: DBSession, admin: AdminUser):
    user = await UserService(db).get_by_id(user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user


@router.patch("/{user_id}", response_model=UserRead)
async def admin_update_user(user_id: int, data: AdminUserUpdate, db: DBSession, admin: AdminUser):
    user = await UserService(db).get_by_id(user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return await UserService(db).admin_update(user, data)


@router.delete("/{user_id}", status_code=204)
async def delete_user(user_id: int, db: DBSession, admin: AdminUser):
    user = await UserService(db).get_by_id(user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    if user.id == admin.id:
        raise HTTPException(status_code=400, detail="Cannot delete your own account")
    await db.delete(user)
