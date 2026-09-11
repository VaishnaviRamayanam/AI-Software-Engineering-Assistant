from datetime import datetime

from pydantic import BaseModel


class SprintItemCreate(BaseModel):
    sprint_id: int
    backlog_item_id: int


class SprintItemResponse(BaseModel):
    id: int
    sprint_id: int
    backlog_item_id: int
    created_at: datetime

    class Config:
        from_attributes = True