
from sqlalchemy import (
    Column,
    DateTime,
    ForeignKey,
    Integer,
    String,
    Text,
    Numeric,
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.core.database import Base


class Property(Base):

    __tablename__ = "properties"

    # Unique property ID
    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    # Basic information
    title = Column(
        String(200),
        nullable=False
    )

    description = Column(
        Text,
        nullable=True
    )

    # Property classification
    property_type = Column(
        String(50),
        nullable=False
    )

    listing_type = Column(
        String(20),
        nullable=False
    )

    # Financial information
    price = Column(
        Numeric(14, 2),
        nullable=False
    )

    currency = Column(
        String(10),
        default="AED",
        nullable=False
    )

    # Property specifications
    bedrooms = Column(
        Integer,
        default=0,
        nullable=False
    )

    bathrooms = Column(
        Integer,
        default=0,
        nullable=False
    )

    area_sqft = Column(
        Numeric(10, 2),
        nullable=False
    )

    # Location information
    address = Column(
        String(255),
        nullable=False
    )

    city = Column(
        String(100),
        default="Dubai",
        nullable=False
    )

    community = Column(
        String(150),
        nullable=True
    )

    # Listing status
    status = Column(
        String(30),
        default="Available",
        nullable=False
    )

    # Assigned employee / agent
    assigned_agent_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=True
    )

    assigned_agent = relationship(
        "User",
        foreign_keys=[assigned_agent_id]
    )

    # Timestamps
    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )

    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False
    )
