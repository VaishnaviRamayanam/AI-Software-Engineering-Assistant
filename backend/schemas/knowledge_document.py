from datetime import datetime
from typing import Optional

from pydantic import BaseModel


class KnowledgeDocumentCreate(BaseModel):
    title: str
    domain: Optional[str] = None
    application_type: Optional[str] = None
    source: Optional[str] = None


class KnowledgeDocumentResponse(BaseModel):
    id: int
    title: str
    domain: Optional[str]
    application_type: Optional[str]
    source: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True