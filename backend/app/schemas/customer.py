
from pydantic import BaseModel, EmailStr, Field
from typing import Optional


# Customer creation schema
class CustomerCreate(BaseModel):

    full_name: str = Field(..., min_length=2, max_length=150)
    email: Optional[EmailStr] = None
    phone: str = Field(..., min_length=5, max_length=30)

    customer_type: str = "Buyer"
    status: str = "Active"

    address: Optional[str] = None
    city: Optional[str] = None
    country: str = "UAE"

    notes: Optional[str] = None

    assigned_agent_id: Optional[int] = None


# Customer update schema
class CustomerUpdate(BaseModel):

    full_name: Optional[str] = Field(None, min_length=2, max_length=150)
    email: Optional[EmailStr] = None
    phone: Optional[str] = Field(None, min_length=5, max_length=30)

    customer_type: Optional[str] = None
    status: Optional[str] = None

    address: Optional[str] = None
    city: Optional[str] = None
    country: Optional[str] = None

    notes: Optional[str] = None

    assigned_agent_id: Optional[int] = None


# Customer response schema
class CustomerResponse(BaseModel):

    id: int

    full_name: str
    email: Optional[str]
    phone: str

    customer_type: str
    status: str

    address: Optional[str]
    city: Optional[str]
    country: str

    notes: Optional[str]

    assigned_agent_id: Optional[int]

    class Config:
        from_attributes = True
