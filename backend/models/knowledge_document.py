from sqlalchemy import Column, Integer, String, DateTime
from sqlalchemy.sql import func

from database import Base


class KnowledgeDocument(Base):
    __tablename__ = "knowledge_documents"

    id = Column(Integer, primary_key=True, index=True)

    title = Column(String(255), nullable=False)
    domain = Column(String(100))
    application_type = Column(String(100))
    source = Column(String(255))

    created_at = Column(DateTime(timezone=True), server_default=func.now())