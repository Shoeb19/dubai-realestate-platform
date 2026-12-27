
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
from app.schemas.customer_interaction import (
    CustomerInteractionCreate,
    CustomerInteractionResponse
)

from app.services.customer_interaction_service import (
    create_customer_interaction,
    get_customer_interactions
)
import csv
from io import StringIO

from fastapi.responses import StreamingResponse
from app.services.customer_service import (
    create_customer,
    get_all_customers,
    get_customer_by_id,
    update_customer,
    delete_customer,
    export_customers
)

# ==================================
# EMPLOYEE IMPORTS
# ==================================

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


# ==================================
# PROPERTY IMPORTS
# ==================================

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


# ==================================
# LEAD IMPORTS
# ==================================

from app.schemas.lead import (
    LeadCreate,
    LeadUpdate,
    LeadResponse
)

from app.services.lead_service import (
    create_lead,
    get_all_leads,
    get_lead_by_id,
    update_lead,
    delete_lead
)


# ==================================
# CUSTOMER IMPORTS
# ==================================

from app.schemas.customer import (
    CustomerCreate,
    CustomerUpdate,
    CustomerResponse
)

from app.services.customer_service import (
    create_customer,
    get_all_customers,
    get_customer_by_id,
    update_customer,
    delete_customer
)


# ==================================
# AUDIT LOG IMPORTS
# ==================================

from app.services.audit_service import create_audit_log


# ==================================
# DASHBOARD IMPORTS
# ==================================

from app.services.dashboard_service import get_dashboard_statistics


# ==================================
# FASTAPI APPLICATION
# ==================================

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


@app.get(
    "/api/properties",
    response_model=list[PropertyResponse]
)
def get_properties_api(
    db: Session = Depends(get_db),
    current_user=Depends(require_permission("properties:read"))
):
    return get_all_properties(db)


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


# ==================================
# LEAD MANAGEMENT APIs
# ==================================

@app.post(
    "/api/leads",
    response_model=LeadResponse
)
def create_lead_api(
    lead_data: LeadCreate,
    db: Session = Depends(get_db),
    current_user=Depends(require_permission("leads:create"))
):
    lead = create_lead(db, lead_data)

    return lead


@app.get(
    "/api/leads",
    response_model=list[LeadResponse]
)
def get_leads_api(
    db: Session = Depends(get_db),
    current_user=Depends(require_permission("leads:read"))
):
    return get_all_leads(db)


@app.get(
    "/api/leads/{lead_id}",
    response_model=LeadResponse
)
def get_lead_api(
    lead_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(require_permission("leads:read"))
):
    lead = get_lead_by_id(db, lead_id)

    if lead is None:
        raise HTTPException(
            status_code=404,
            detail="Lead not found"
        )

    return lead


@app.put(
    "/api/leads/{lead_id}",
    response_model=LeadResponse
)
def update_lead_api(
    lead_id: int,
    lead_data: LeadUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(require_permission("leads:update"))
):
    lead = update_lead(
        db,
        lead_id,
        lead_data
    )

    if lead is None:
        raise HTTPException(
            status_code=404,
            detail="Lead not found"
        )

    return lead


@app.delete("/api/leads/{lead_id}")
def delete_lead_api(
    lead_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(require_permission("leads:delete"))
):
    lead = delete_lead(db, lead_id)

    if lead is None:
        raise HTTPException(
            status_code=404,
            detail="Lead not found"
        )

    return {
        "message": "Lead deleted successfully",
        "lead_id": lead_id
    }


# ==================================
# CUSTOMER MANAGEMENT APIs
# ==================================

# ==================================
# CREATE CUSTOMER
# ==================================

@app.post(
    "/api/customers",
    response_model=CustomerResponse
)
def create_customer_api(
    customer_data: CustomerCreate,
    db: Session = Depends(get_db),
    current_user=Depends(require_permission("customers:create"))
):
    customer = create_customer(
        db,
        customer_data,
        current_user
    )

    create_audit_log(
        db=db,
        user_id=current_user.id,
        action="CREATE",
        entity_type="Customer",
        entity_id=customer.id,
        details=f"Created customer: {customer.full_name}"
    )

    return customer


# ==================================
# CUSTOMER INTERACTION APIs
# ==================================

# CREATE CUSTOMER INTERACTION

@app.post(
    "/api/customers/interactions",
    response_model=CustomerInteractionResponse
)
def create_customer_interaction_api(
    interaction_data: CustomerInteractionCreate,
    db: Session = Depends(get_db),
    current_user=Depends(
        require_permission("customers:create")
    )
):
    interaction = create_customer_interaction(
        db=db,
        interaction_data=interaction_data,
        current_user=current_user
    )

    if interaction is None:
        raise HTTPException(
            status_code=404,
            detail="Customer not found or access denied"
        )

    # AUDIT LOG
    create_audit_log(
        db=db,
        user_id=current_user.id,
        action="CREATE",
        entity_type="CustomerInteraction",
        entity_id=interaction.id,
        details=(
            f"Recorded {interaction.interaction_type} "
            f"for customer {interaction.customer_id}"
        )
    )

    return interaction


# GET CUSTOMER INTERACTION HISTORY

@app.get(
    "/api/customers/{customer_id}/interactions",
    response_model=list[CustomerInteractionResponse]
)
def get_customer_interactions_api(
    customer_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(
        require_permission("customers:read")
    )
):
    interactions = get_customer_interactions(
        db=db,
        customer_id=customer_id,
        current_user=current_user
    )

    if interactions is None:
        raise HTTPException(
            status_code=404,
            detail="Customer not found or access denied"
        )

    return interactions


# ==================================
# GET ALL CUSTOMERS
# SEARCH, FILTERS AND PAGINATION
# ==================================

@app.get("/api/customers")
def get_customers_api(
    search: str = None,
    customer_type: str = None,
    status: str = None,
    page: int = 1,
    page_size: int = 10,
    sort_by: str = "newest",
    db: Session = Depends(get_db),
    current_user=Depends(
        require_permission("customers:read")
    )
):
    if page < 1:
        raise HTTPException(
            status_code=400,
            detail="Page must be 1 or greater"
        )

    if page_size < 1 or page_size > 100:
        raise HTTPException(
            status_code=400,
            detail="Page size must be between 1 and 100"
        )

    if sort_by not in ["newest", "oldest"]:
        raise HTTPException(
            status_code=400,
            detail="Sort by must be newest or oldest"
        )

    return get_all_customers(
        db=db,
        current_user=current_user,
        search=search,
        customer_type=customer_type,
        status=status,
        page=page,
        page_size=page_size,
        sort_by=sort_by
    )

# Get customer by ID
@app.get(
    "/api/customers/{customer_id}",
    response_model=CustomerResponse
)
def get_customer_api(
    customer_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(require_permission("customers:read"))
):
    customer = get_customer_by_id(
        db,
        customer_id,
        current_user
    )

    if customer is None:
        raise HTTPException(
            status_code=404,
            detail="Customer not found"
        )

    return customer

# ==================================
# EXPORT CUSTOMERS TO CSV
# ==================================

@app.get("/api/customers/export")
def export_customers_api(
    search: str = None,
    customer_type: str = None,
    status: str = None,
    sort_by: str = "newest",
    db: Session = Depends(get_db),
    current_user=Depends(
        require_permission("customers:read")
    )
):
    if sort_by not in ["newest", "oldest"]:
        raise HTTPException(
            status_code=400,
            detail="Sort by must be newest or oldest"
        )

    customers = export_customers(
        db=db,
        current_user=current_user,
        search=search,
        customer_type=customer_type,
        status=status,
        sort_by=sort_by
    )

    output = StringIO()

    writer = csv.writer(output)

    # CSV HEADERS
    writer.writerow([
        "ID",
        "Full Name",
        "Email",
        "Phone",
        "Customer Type",
        "Status",
        "Address",
        "City",
        "Country",
        "Assigned Agent ID",
        "Notes",
        "Created At"
    ])

    # CUSTOMER DATA
    for customer in customers:
        writer.writerow([
            customer.id,
            customer.full_name,
            customer.email,
            customer.phone,
            customer.customer_type,
            customer.status,
            customer.address,
            customer.city,
            customer.country,
            customer.assigned_agent_id,
            customer.notes,
            customer.created_at
        ])

    output.seek(0)

    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={
            "Content-Disposition":
                "attachment; filename=customers.csv"
        }
    )



# Update customer
@app.put(
    "/api/customers/{customer_id}",
    response_model=CustomerResponse
)
def update_customer_api(
    customer_id: int,
    customer_data: CustomerUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(require_permission("customers:update"))
):
    customer = update_customer(
        db,
        customer_id,
        customer_data,
        current_user
    )

    if customer is None:
        raise HTTPException(
            status_code=404,
            detail="Customer not found"
        )

    create_audit_log(
        db=db,
        user_id=current_user.id,
        action="UPDATE",
        entity_type="Customer",
        entity_id=customer.id,
        details=f"Updated customer: {customer.full_name}"
    )

    return customer



# Delete customer
@app.delete("/api/customers/{customer_id}")
def delete_customer_api(
    customer_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(require_permission("customers:delete"))
):
    customer = delete_customer(
    db,
    customer_id,
    current_user
)

    if customer is None:
        raise HTTPException(
            status_code=404,
            detail="Customer not found"
        )

    create_audit_log(
        db=db,
        user_id=current_user.id,
        action="DELETE",
        entity_type="Customer",
        entity_id=customer_id,
        details=f"Deleted customer ID: {customer_id}"
    )

    return {
        "message": "Customer deleted successfully",
        "customer_id": customer_id
    }


# ==================================
# DASHBOARD API
# ==================================

@app.get("/api/dashboard/statistics")
def dashboard_statistics_api(
    db: Session = Depends(get_db),
    current_user=Depends(require_permission("users:read"))
):
    return get_dashboard_statistics(db)
