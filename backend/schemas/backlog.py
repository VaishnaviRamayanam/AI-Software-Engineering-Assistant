from datetime import datetime
from typing import Optional

from pydantic import BaseModel


class BacklogItemCreate(BaseModel):
    project_id: int
    user_story_id: Optional[int] = None
    title: str
    description: Optional[str] = None
    item_type: str = "task"
    priority: str = "medium"
    status: str = "todo"
    story_points: Optional[int] = None


class BacklogItemResponse(BaseModel):
    id: int
    project_id: int
    user_story_id: Optional[int]
    title: str
    description: Optional[str]
    item_type: str
    priority: str
    status: str
    story_points: Optional[int]
    created_at: datetime

    class Config:
        from_attributes = True