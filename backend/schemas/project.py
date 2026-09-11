from typing import Optional

from pydantic import BaseModel


class ProjectCreate(BaseModel):
    project_name: str
    description: Optional[str] = None


class ProjectResponse(BaseModel):
    id: int
    user_id: int
    project_name: str
    description: Optional[str]
    status: str

    class Config:
        from_attributes = True