from database import SessionLocal
from rag.retrieval import retrieve_relevant_chunks


db = SessionLocal()

try:
    results = retrieve_relevant_chunks(
        db=db,
        query="cab booking application",
        application_type="application",
        limit=5
    )

    print("\nTop retrieved results:\n")

    for index, result in enumerate(results, start=1):
        print(f"--- Result {index} ---")
        print(f"Document: {result['title']}")
        print(f"Type: {result['application_type']}")
        print(f"Section: {result['section']}")
        print(f"Similarity: {result['similarity']:.4f}")
        print(f"Content: {result['content'][:500]}")
        print()

finally:
    db.close()