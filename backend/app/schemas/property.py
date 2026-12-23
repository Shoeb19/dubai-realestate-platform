
from pydantic import BaseModel, Field
from typing import Optional
from decimal import Decimal


class PropertyCreate(BaseModel):
    title: str = Field(..., min_length=3, max_length=200)
    description: Optional[str] = None

    property_type: str
    listing_type: str

    price: Decimal = Field(..., gt=0)
    currency: str = "AED"

    bedrooms: int = Field(default=0, ge=0)
    bathrooms: int = Field(default=0, ge=0)

    area_sqft: Decimal = Field(..., gt=0)

    address: str
    city: str = "Dubai"
    community: Optional[str] = None

    assigned_agent_id: Optional[int] = None


class PropertyUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None

    property_type: Optional[str] = None
    listing_type: Optional[str] = None

    price: Optional[Decimal] = Field(default=None, gt=0)
    currency: Optional[str] = None

    bedrooms: Optional[int] = Field(default=None, ge=0)
    bathrooms: Optional[int] = Field(default=None, ge=0)

    area_sqft: Optional[Decimal] = Field(default=None, gt=0)

    address: Optional[str] = None
    city: Optional[str] = None
    community: Optional[str] = None

    status: Optional[str] = None
    assigned_agent_id: Optional[int] = None


class PropertyResponse(BaseModel):
    id: int
    title: str
    description: Optional[str]

    property_type: str
    listing_type: str

    price: Decimal
    currency: str

    bedrooms: int
    bathrooms: int
    area_sqft: Decimal

    address: str
    city: str
    community: Optional[str]

    status: str
    assigned_agent_id: Optional[int]

    class Config:
        from_attributes = True
