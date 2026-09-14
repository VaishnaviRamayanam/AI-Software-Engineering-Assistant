from database import SessionLocal
from rag.generation import generate_project_response


db = SessionLocal()

try:
    result = generate_project_response(
        db=db,
        query="Build a cab booking application",
        history="",
        project_context="",
        limit=5,
        application_type="application"
    )

    print("\nGenerated response:\n")
    print(result["answer"])

    print("\nRetrieved sources:\n")

    for source in result["sources"]:
        print(
            f"- {source['title']} | "
            f"{source['section']} | "
            f"similarity={source['similarity']:.4f}"
        )

finally:
    db.close()