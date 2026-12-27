
from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict


class CustomerInteractionCreate(BaseModel):
    customer_id: int
    interaction_type: str
    subject: str
    description: Optional[str] = None
    interaction_date: Optional[datetime] = None
    next_follow_up_at: Optional[datetime] = None


class CustomerInteractionResponse(BaseModel):
    id: int
    customer_id: int
    interaction_type: str
    subject: str
    description: Optional[str] = None
    interaction_date: datetime
    next_follow_up_at: Optional[datetime] = None
    created_by_id: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
