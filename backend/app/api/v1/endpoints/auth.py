from datetime import timedelta

from fastapi import APIRouter, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials

from app.core.config import settings
from app.core.dependencies import CurrentUser, DBSession
from app.core.security import (
    create_access_token,
    create_refresh_token,
    decode_token,
)
from app.schemas.user import (
    ChangePasswordRequest,
    ForgotPasswordRequest,
    LoginRequest,
    RefreshRequest,
    RegisterRequest,
    TokenResponse,
    UserRead,
)
from app.services.user_service import UserService

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register", response_model=UserRead, status_code=status.HTTP_201_CREATED)
async def register(data: RegisterRequest, db: DBSession):
    svc = UserService(db)
    if await svc.get_by_email(data.email):
        raise HTTPException(status_code=400, detail="Email already registered")
    if await svc.get_by_username(data.username):
        raise HTTPException(status_code=400, detail="Username already taken")
    user = await svc.create(data)
    return user


@router.post("/login", response_model=TokenResponse)
async def login(data: LoginRequest, db: DBSession):
    svc = UserService(db)
    user = await svc.authenticate(data.email, data.password)
    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    if not user.is_active:
        raise HTTPException(status_code=403, detail="Account deactivated")
    await svc.touch_last_active(user)
    return TokenResponse(
        access_token=create_access_token(user.id),
        refresh_token=create_refresh_token(user.id),
        expires_in=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
    )


@router.post("/refresh", response_model=TokenResponse)
async def refresh(data: RefreshRequest, db: DBSession):
    try:
        payload = decode_token(data.refresh_token)
        if payload.get("type") != "refresh":
            raise ValueError
        user_id = int(payload["sub"])
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid refresh token")

    user = await UserService(db).get_by_id(user_id)
    if not user or not user.is_active:
        raise HTTPException(status_code=401, detail="User not found")

    return TokenResponse(
        access_token=create_access_token(user.id),
        refresh_token=create_refresh_token(user.id),
        expires_in=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
    )


@router.get("/me", response_model=UserRead)
async def me(current_user: CurrentUser):
    return current_user


@router.post("/change-password")
async def change_password(data: ChangePasswordRequest, current_user: CurrentUser, db: DBSession):
    ok = await UserService(db).change_password(current_user, data.current_password, data.new_password)
    if not ok:
        raise HTTPException(status_code=400, detail="Current password is incorrect")
    return {"message": "Password changed successfully"}


@router.post("/forgot-password")
async def forgot_password(data: ForgotPasswordRequest, db: DBSession):
    # In production: generate a reset token, email it.
    # Returning 200 regardless to prevent email enumeration.
    user = await UserService(db).get_by_email(data.email)
    if user:
        # TODO: send reset email via background task
        pass
    return {"message": "If that email is registered, a reset link has been sent."}
