from typing import Optional

from sqlalchemy import text
from sqlalchemy.orm import Session
from sentence_transformers import SentenceTransformer


embedding_model = SentenceTransformer(
    "sentence-transformers/all-MiniLM-L6-v2"
)


def retrieve_relevant_chunks(
    db: Session,
    query: str,
    application_type: Optional[str] = None,
    limit: int = 5
):
    """
    Retrieve the most semantically relevant knowledge chunks.
    """

    query_embedding = embedding_model.encode(
        query,
        normalize_embeddings=True
    ).tolist()

    embedding_string = "[" + ",".join(
        str(value) for value in query_embedding
    ) + "]"

    if application_type:

        sql = text("""
            SELECT
                dc.id,
                dc.knowledge_document_id,
                dc.content,
                dc.section,
                kd.title,
                kd.application_type,
                1 - (
                    dc.embedding <=> CAST(:query_embedding AS vector)
                ) AS similarity
            FROM document_chunks dc
            JOIN knowledge_documents kd
                ON kd.id = dc.knowledge_document_id
            WHERE kd.application_type = :application_type
            ORDER BY dc.embedding <=> CAST(:query_embedding AS vector)
            LIMIT :limit
        """)

        params = {
            "query_embedding": embedding_string,
            "application_type": application_type,
            "limit": limit
        }

    else:

        sql = text("""
            SELECT
                dc.id,
                dc.knowledge_document_id,
                dc.content,
                dc.section,
                kd.title,
                kd.application_type,
                1 - (
                    dc.embedding <=> CAST(:query_embedding AS vector)
                ) AS similarity
            FROM document_chunks dc
            JOIN knowledge_documents kd
                ON kd.id = dc.knowledge_document_id
            ORDER BY dc.embedding <=> CAST(:query_embedding AS vector)
            LIMIT :limit
        """)

        params = {
            "query_embedding": embedding_string,
            "limit": limit
        }

    results = db.execute(
        sql,
        params
    ).mappings().all()

    return [dict(row) for row in results]