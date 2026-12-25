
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


class Lead(Base):

    __tablename__ = "leads"

    id = Column(Integer, primary_key=True, index=True)

    # Lead contact information
    full_name = Column(String(150), nullable=False)
    email = Column(String(150), nullable=True)
    phone = Column(String(30), nullable=False)

    # Lead details
    source = Column(String(50), default="Website", nullable=False)
    status = Column(String(30), default="New", nullable=False)

    # Property requirements
    budget_min = Column(Numeric(14, 2), nullable=True)
    budget_max = Column(Numeric(14, 2), nullable=True)
    preferred_location = Column(String(150), nullable=True)
    property_type = Column(String(50), nullable=True)
    listing_type = Column(String(20), nullable=True)
    bedrooms = Column(Integer, nullable=True)

    notes = Column(Text, nullable=True)

    # Assigned employee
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
