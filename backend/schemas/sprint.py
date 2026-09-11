from datetime import date, datetime
from typing import Optional

from pydantic import BaseModel


class SprintCreate(BaseModel):
    project_id: int
    sprint_name: str
    goal: Optional[str] = None
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    status: str = "planned"


class SprintResponse(BaseModel):
    id: int
    project_id: int
    sprint_name: str
    goal: Optional[str]
    start_date: Optional[date]
    end_date: Optional[date]
    status: str
    created_at: datetime

    class Config:
        from_attributes = True