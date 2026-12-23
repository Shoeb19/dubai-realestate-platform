
from pydantic import BaseModel
from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import get_db
from app.core.dependencies import get_current_user, require_permission

from app.models import Role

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

from app.schemas.employee import (
    EmployeeCreate,
    EmployeeUpdate,
    EmployeeResponse
)

from app.services.employee_service import (
    create_employee,
    get_all_employees,
    get_employee_by_id,
    update_employee
)

# Property imports
from app.schemas.property import (
    PropertyCreate,
    PropertyUpdate,
    PropertyResponse
)

from app.services.property_service import (
    create_property,
    get_all_properties,
    get_property_by_id,
    update_property,
    delete_property
)


app = FastAPI(
    title="Dubai Real Estate Platform API",
    version="0.1.0"
)


# ==================================
# CORS CONFIGURATION
# ==================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS.split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ==================================
# HEALTH CHECK
# ==================================

@app.get("/api/health")
def health():
    return {"status": "ok"}


# ==================================
# HOME
# ==================================

@app.get("/")
def home():
    return {
        "message": "Welcome to Dubai Real Estate Platform",
        "status": "backend is running"
    }


# ==================================
# AUTHENTICATION SCHEMAS
# ==================================

class LoginRequest(BaseModel):
    email: str
    password: str


class RefreshRequest(BaseModel):
    refresh_token: str


class LogoutRequest(BaseModel):
    refresh_token: str


# ==================================
# LOGIN
# ==================================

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


# ==================================
# REFRESH TOKEN
# ==================================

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


# ==================================
# LOGOUT
# ==================================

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


# ==================================
# CURRENT USER
# ==================================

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


# ==================================
# ROLE MANAGEMENT API
# ==================================

@app.get("/api/roles")
def get_roles(
    db: Session = Depends(get_db),
    current_user=Depends(require_permission("users:read"))
):
    roles = db.query(Role).all()

    return [
        {
            "id": role.id,
            "name": role.name
        }
        for role in roles
    ]


# ==================================
# RBAC TEST APIs
# ==================================

@app.get("/api/test/users")
def test_users_permission(
    current_user=Depends(require_permission("users:read"))
):
    return {
        "message": "You have permission to view users",
        "user": current_user.full_name,
        "role": current_user.role.name
    }


@app.delete("/api/test/users")
def test_delete_users_permission(
    current_user=Depends(require_permission("users:delete"))
):
    return {
        "message": "You have permission to delete users",
        "user": current_user.full_name,
        "role": current_user.role.name
    }


# ==================================
# EMPLOYEE MANAGEMENT APIs
# ==================================

@app.post(
    "/api/employees",
    response_model=EmployeeResponse
)
def create_employee_api(
    employee_data: EmployeeCreate,
    db: Session = Depends(get_db),
    current_user=Depends(require_permission("users:create"))
):
    employee = create_employee(db, employee_data)

    if employee is None:
        raise HTTPException(
            status_code=400,
            detail="Email already exists or role is invalid"
        )

    return employee


@app.get(
    "/api/employees",
    response_model=list[EmployeeResponse]
)
def get_employees_api(
    db: Session = Depends(get_db),
    current_user=Depends(require_permission("users:read"))
):
    return get_all_employees(db)


@app.get(
    "/api/employees/{employee_id}",
    response_model=EmployeeResponse
)
def get_employee_api(
    employee_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(require_permission("users:read"))
):
    employee = get_employee_by_id(db, employee_id)

    if employee is None:
        raise HTTPException(
            status_code=404,
            detail="Employee not found"
        )

    return employee


@app.put(
    "/api/employees/{employee_id}",
    response_model=EmployeeResponse
)
def update_employee_api(
    employee_id: int,
    employee_data: EmployeeUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(require_permission("users:update"))
):
    employee = get_employee_by_id(db, employee_id)

    if employee is None:
        raise HTTPException(
            status_code=404,
            detail="Employee not found"
        )

    updated_employee = update_employee(
        db,
        employee,
        employee_data
    )

    if updated_employee is None:
        raise HTTPException(
            status_code=400,
            detail="Email already exists or role is invalid"
        )

    return updated_employee


@app.patch("/api/employees/{employee_id}/deactivate")
def deactivate_employee_api(
    employee_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(require_permission("users:update"))
):
    employee = get_employee_by_id(db, employee_id)

    if employee is None:
        raise HTTPException(
            status_code=404,
            detail="Employee not found"
        )

    employee.is_active = False

    db.commit()
    db.refresh(employee)

    return {
        "message": "Employee deactivated successfully",
        "employee_id": employee.id,
        "is_active": employee.is_active
    }


@app.patch("/api/employees/{employee_id}/reactivate")
def reactivate_employee_api(
    employee_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(require_permission("users:update"))
):
    employee = get_employee_by_id(db, employee_id)

    if employee is None:
        raise HTTPException(
            status_code=404,
            detail="Employee not found"
        )

    employee.is_active = True

    db.commit()
    db.refresh(employee)

    return {
        "message": "Employee reactivated successfully",
        "employee_id": employee.id,
        "is_active": employee.is_active
    }


# ==================================
# PROPERTY MANAGEMENT APIs
# ==================================

# Create property
@app.post(
    "/api/properties",
    response_model=PropertyResponse
)
def create_property_api(
    property_data: PropertyCreate,
    db: Session = Depends(get_db),
    current_user=Depends(require_permission("properties:create"))
):
    property = create_property(db, property_data)

    return property


# Get all properties
@app.get(
    "/api/properties",
    response_model=list[PropertyResponse]
)
def get_properties_api(
    db: Session = Depends(get_db),
    current_user=Depends(require_permission("properties:read"))
):
    return get_all_properties(db)


# Get property by ID
@app.get(
    "/api/properties/{property_id}",
    response_model=PropertyResponse
)
def get_property_api(
    property_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(require_permission("properties:read"))
):
    property = get_property_by_id(db, property_id)

    if property is None:
        raise HTTPException(
            status_code=404,
            detail="Property not found"
        )

    return property


# Update property
@app.put(
    "/api/properties/{property_id}",
    response_model=PropertyResponse
)
def update_property_api(
    property_id: int,
    property_data: PropertyUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(require_permission("properties:update"))
):
    property = update_property(
        db,
        property_id,
        property_data
    )

    if property is None:
        raise HTTPException(
            status_code=404,
            detail="Property not found"
        )

    return property


# Delete property
@app.delete("/api/properties/{property_id}")
def delete_property_api(
    property_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(require_permission("properties:delete"))
):
    property = delete_property(db, property_id)

    if property is None:
        raise HTTPException(
            status_code=404,
            detail="Property not found"
        )

    return {
        "message": "Property deleted successfully",
        "property_id": property_id
    }
