from datetime import datetime
from typing import Optional

from pydantic import BaseModel


class DocumentChunkCreate(BaseModel):
    knowledge_document_id: int
    section: Optional[str] = None
    content: str
    metadata: Optional[dict] = None


class DocumentChunkResponse(BaseModel):
    id: int
    knowledge_document_id: int
    section: Optional[str]
    content: str
    metadata: Optional[dict]
    created_at: datetime

    class Config:
        from_attributes = True