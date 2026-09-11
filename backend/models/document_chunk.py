from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.sql import func
from pgvector.sqlalchemy import Vector

from database import Base


class DocumentChunk(Base):
    __tablename__ = "document_chunks"

    id = Column(Integer, primary_key=True, index=True)

    knowledge_document_id = Column(
        Integer,
        ForeignKey("knowledge_documents.id", ondelete="CASCADE"),
        nullable=False
    )

    section = Column(String(255))
    content = Column(Text, nullable=False)

    embedding = Column(Vector(384))

    chunk_metadata = Column("metadata", JSONB)

    created_at = Column(DateTime(timezone=True), server_default=func.now())