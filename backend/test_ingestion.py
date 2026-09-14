from database import SessionLocal
from rag.ingestion import ingest_docx


db = SessionLocal()

try:
    result = ingest_docx(
        db=db,
        file_path="../dataset/applications/Academic Timetable System.docx",        
        application_type="application",
        source="test"
    )

    print("Ingestion successful!")
    print(result)

finally:
    db.close() 