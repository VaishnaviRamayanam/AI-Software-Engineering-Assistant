from database import SessionLocal
from rag.ingestion import create_knowledge_document, create_document_chunk
from rag.retrieval import retrieve_relevant_chunks


db = SessionLocal()

try:
    document = create_knowledge_document(
        db=db,
        title="Cab Booking Reference",
        domain="Transportation",
        application_type="Cab Booking",
        source="Test Dataset"
    )

    create_document_chunk(
        db=db,
        knowledge_document_id=document.id,
        section="Requirements",
        content=(
            "A cab booking application allows users to search for nearby "
            "drivers, book a ride, view estimated fares, track the driver, "
            "and cancel a booking."
        ),
        metadata={
            "test": True
        }
    )

    results = retrieve_relevant_chunks(
        db=db,
        query="I want to build a taxi booking application",
        limit=3
    )

    print("\nRetrieved results:\n")

    for result in results:
        print("Similarity:", result["similarity"])
        print("Content:", result["content"])
        print("---")

finally:
    db.close()