from pydantic import BaseModel


class ConversationCreate(BaseModel):
    project_id: int


class ConversationResponse(BaseModel):
    id: int
    project_id: int

    class Config:
        from_attributes = True