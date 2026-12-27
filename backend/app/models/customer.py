
from sqlalchemy import (
    Column,
    DateTime,
    ForeignKey,
    Integer,
    String,
    Text,
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.core.database import Base


class Customer(Base):

    __tablename__ = "customers"

    id = Column(Integer, primary_key=True, index=True)

    # Customer contact information
    full_name = Column(String(150), nullable=False)
    email = Column(String(150), nullable=True)
    phone = Column(String(30), nullable=False)

    # Customer details
    customer_type = Column(
        String(30),
        default="Buyer",
        nullable=False
    )

    status = Column(
        String(30),
        default="Active",
        nullable=False
    )

    # Address information
    address = Column(String(250), nullable=True)
    city = Column(String(100), nullable=True)
    country = Column(String(100), default="UAE", nullable=False)

    # Additional information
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
    interactions = relationship(
    "CustomerInteraction",
    back_populates="customer",
    cascade="all, delete-orphan"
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
