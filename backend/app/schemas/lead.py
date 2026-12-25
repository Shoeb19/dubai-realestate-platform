
from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from decimal import Decimal


class LeadCreate(BaseModel):

    full_name: str = Field(..., min_length=2, max_length=150)
    email: Optional[EmailStr] = None
    phone: str = Field(..., min_length=5, max_length=30)

    source: str = "Website"
    status: str = "New"

    budget_min: Optional[Decimal] = Field(default=None, ge=0)
    budget_max: Optional[Decimal] = Field(default=None, ge=0)

    preferred_location: Optional[str] = None
    property_type: Optional[str] = None
    listing_type: Optional[str] = None
    bedrooms: Optional[int] = Field(default=None, ge=0)

    notes: Optional[str] = None
    assigned_agent_id: Optional[int] = None


class LeadUpdate(BaseModel):

    full_name: Optional[str] = Field(default=None, min_length=2, max_length=150)
    email: Optional[EmailStr] = None
    phone: Optional[str] = Field(default=None, min_length=5, max_length=30)

    source: Optional[str] = None
    status: Optional[str] = None

    budget_min: Optional[Decimal] = Field(default=None, ge=0)
    budget_max: Optional[Decimal] = Field(default=None, ge=0)

    preferred_location: Optional[str] = None
    property_type: Optional[str] = None
    listing_type: Optional[str] = None
    bedrooms: Optional[int] = Field(default=None, ge=0)

    notes: Optional[str] = None
    assigned_agent_id: Optional[int] = None


class LeadResponse(BaseModel):

    id: int
    full_name: str
    email: Optional[EmailStr]
    phone: str

    source: str
    status: str

    budget_min: Optional[Decimal]
    budget_max: Optional[Decimal]

    preferred_location: Optional[str]
    property_type: Optional[str]
    listing_type: Optional[str]
    bedrooms: Optional[int]

    notes: Optional[str]
    assigned_agent_id: Optional[int]

    class Config:
        from_attributes = True
