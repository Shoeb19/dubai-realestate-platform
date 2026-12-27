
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


class CustomerInteraction(Base):

    __tablename__ = "customer_interactions"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    customer_id = Column(
        Integer,
        ForeignKey("customers.id", ondelete="CASCADE"),
        nullable=False
    )

    interaction_type = Column(
        String(30),
        nullable=False
    )

    subject = Column(
        String(150),
        nullable=False
    )

    description = Column(
        Text,
        nullable=True
    )

    interaction_date = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )

    next_follow_up_at = Column(
        DateTime(timezone=True),
        nullable=True
    )

    created_by_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False
    )

    customer = relationship(
        "Customer",
        back_populates="interactions"
    )

    created_by = relationship(
        "User"
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )
