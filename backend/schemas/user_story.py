from typing import Optional

from pydantic import BaseModel


class UserStoryCreate(BaseModel):
    project_id: int
    title: str
    description: Optional[str] = None
    acceptance_criteria: Optional[str] = None
    priority: str = "medium"
    story_points: Optional[int] = None


class UserStoryResponse(BaseModel):
    id: int
    project_id: int
    title: str
    description: Optional[str]
    acceptance_criteria: Optional[str]
    priority: str
    story_points: Optional[int]

    class Config:
        from_attributes = True