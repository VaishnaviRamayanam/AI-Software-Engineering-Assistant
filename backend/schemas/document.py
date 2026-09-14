from datetime import datetime

from pydantic import BaseModel


class DocumentResponse(BaseModel):
    id: int
    project_id: int
    document_type: str
    content: str
    version: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
        