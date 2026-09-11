from sqlalchemy import text
from sqlalchemy.orm import Session
from sentence_transformers import SentenceTransformer


embedding_model = SentenceTransformer(
    "sentence-transformers/all-MiniLM-L6-v2"
)


def retrieve_relevant_chunks(
    db: Session,
    query: str,
    limit: int = 5
):
    query_embedding = embedding_model.encode(
        query,
        normalize_embeddings=True
    ).tolist()

    sql = text("""
        SELECT
            id,
            knowledge_document_id,
            section,
            content,
            metadata,
            1 - (embedding <=> CAST(:query_embedding AS vector)) AS similarity
        FROM document_chunks
        WHERE embedding IS NOT NULL
        ORDER BY embedding <=> CAST(:query_embedding AS vector)
        LIMIT :limit
    """)

    results = db.execute(
        sql,
        {
            "query_embedding": str(query_embedding),
            "limit": limit
        }
    ).mappings().all()

    return results