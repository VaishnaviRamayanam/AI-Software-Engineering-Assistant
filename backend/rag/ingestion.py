from typing import Optional

from sqlalchemy.orm import Session
from sentence_transformers import SentenceTransformer

from models.knowledge_document import KnowledgeDocument
from models.document_chunk import DocumentChunk


embedding_model = SentenceTransformer(
    "sentence-transformers/all-MiniLM-L6-v2"
)


def create_knowledge_document(
    db: Session,
    title: str,
    domain: Optional[str] = None,
    application_type: Optional[str] = None,
    source: Optional[str] = None
):
    document = KnowledgeDocument(
        title=title,
        domain=domain,
        application_type=application_type,
        source=source
    )

    db.add(document)
    db.commit()
    db.refresh(document)

    return document


def create_document_chunk(
    db: Session,
    knowledge_document_id: int,
    content: str,
    section: Optional[str] = None,
    metadata: Optional[dict] = None
):
    embedding = embedding_model.encode(
        content,
        normalize_embeddings=True
    ).tolist()

    chunk = DocumentChunk(
        knowledge_document_id=knowledge_document_id,
        content=content,
        section=section,
        chunk_metadata=metadata,
        embedding=embedding
    )

    db.add(chunk)
    db.commit()
    db.refresh(chunk)

    return chunk