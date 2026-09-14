from datetime import datetime
from pydantic import BaseModel


class ConversationCreate(BaseModel):
    pass


class ConversationResponse(BaseModel):
    id: int
    project_id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True