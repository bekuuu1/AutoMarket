from pydantic import BaseModel, ConfigDict
from typing import Optional
from uuid import UUID
from datetime import datetime

class MessageCreate(BaseModel):
    receiver_id: UUID
    listing_id: Optional[UUID] = None
    content: str

class MessageOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    sender_id: UUID
    receiver_id: UUID
    listing_id: Optional[UUID] = None
    content: str
    is_read: bool
    created_at: datetime