
from pydantic import BaseModel
from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import get_db
from app.core.dependencies import get_current_user

from app.services.auth_service import authenticate_user
from app.services.token_service import (
    store_refresh_token,
    get_valid_refresh_token,
    revoke_refresh_token
)

from app.security import (
    create_access_token,
    create_refresh_token
)


app = FastAPI(
    title="Dubai Real Estate Platform API",
    version="0.1.0"
)


# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS.split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Health check
@app.get("/api/health")
def health():
    return {"status": "ok"}


# Home
@app.get("/")
def home():
    return {
        "message": "Welcome to Dubai Real Estate Platform",
        "status": "backend is running"
    }


# Login request
class LoginRequest(BaseModel):
    email: str
    password: str


# Refresh request
class RefreshRequest(BaseModel):
    refresh_token: str


# Logout request
class LogoutRequest(BaseModel):
    refresh_token: str


# Login endpoint
@app.post("/api/auth/login")
def login(
    data: LoginRequest,
    db: Session = Depends(get_db)
):
    user = authenticate_user(
        db,
        data.email,
        data.password
    )

    if user is None:
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    access_token = create_access_token(user.email)
    refresh_token = create_refresh_token(user.email)

    store_refresh_token(
        db,
        user,
        refresh_token
    )

    return {
        "message": "Login successful",
        "user": {
            "id": user.id,
            "full_name": user.full_name,
            "email": user.email,
            "role": user.role.name.lower(),
            "is_active": user.is_active
        },
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer"
    }


# Refresh token endpoint
@app.post("/api/auth/refresh")
def refresh_access_token(
    data: RefreshRequest,
    db: Session = Depends(get_db)
):
    stored_token = get_valid_refresh_token(
        db,
        data.refresh_token
    )

    if stored_token is None:
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired refresh token"
        )

    user = stored_token.user

    if not user.is_active:
        raise HTTPException(
            status_code=403,
            detail="User account is inactive"
        )

    revoke_refresh_token(db, stored_token)

    new_access_token = create_access_token(user.email)
    new_refresh_token = create_refresh_token(user.email)

    store_refresh_token(
        db,
        user,
        new_refresh_token
    )

    return {
        "message": "Token refreshed successfully",
        "access_token": new_access_token,
        "refresh_token": new_refresh_token,
        "token_type": "bearer"
    }


# Logout endpoint
@app.post("/api/auth/logout")
def logout(
    data: LogoutRequest,
    db: Session = Depends(get_db)
):
    stored_token = get_valid_refresh_token(
        db,
        data.refresh_token
    )

    if stored_token is None:
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired refresh token"
        )

    revoke_refresh_token(db, stored_token)

    return {
        "message": "Logout successful"
    }


# Current logged-in user endpoint
@app.get("/api/auth/me")
def get_me(
    current_user=Depends(get_current_user)
):
    return {
        "id": current_user.id,
        "full_name": current_user.full_name,
        "email": current_user.email,
        "role": current_user.role.name.lower(),
        "is_active": current_user.is_active
    }
