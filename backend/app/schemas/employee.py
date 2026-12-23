
from pydantic import BaseModel, EmailStr
from typing import Optional


# Schema for creating an employee
class EmployeeCreate(BaseModel):
    full_name: str
    email: EmailStr
    password: str
    role_id: int


# Schema for updating an employee
class EmployeeUpdate(BaseModel):
    full_name: Optional[str] = None
    email: Optional[EmailStr] = None
    role_id: Optional[int] = None
    is_active: Optional[bool] = None


# Schema for returning employee information
class EmployeeResponse(BaseModel):
    id: int
    full_name: str
    email: EmailStr
    role_id: int
    is_active: bool

    class Config:
        from_attributes = True
