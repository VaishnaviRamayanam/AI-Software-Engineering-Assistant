from pathlib import Path

from database import SessionLocal
from rag.ingestion import ingest_docx


DATASET_ROOT = Path("/dataset")

APPLICATIONS_DIR = DATASET_ROOT / "applications"
FEATURES_DIR = DATASET_ROOT / "features"


def ingest_folder(db, folder: Path, application_type: str):
    files = sorted(folder.glob("*.docx"))

    print(f"\nFound {len(files)} {application_type} documents.")

    successful = 0
    failed = 0

    for index, file_path in enumerate(files, start=1):
        print(
            f"[{index}/{len(files)}] "
            f"Ingesting: {file_path.name}"
        )

        try:
            result = ingest_docx(
                db=db,
                file_path=str(file_path),
                application_type=application_type,
                source=file_path.name
            )

            print(
                f"  ✓ {result['sections']} sections, "
                f"{result['chunks']} chunks"
            )

            successful += 1

        except Exception as e:
            db.rollback()

            print(
                f"  ✗ Failed: {file_path.name}"
            )
            print(
                f"    Error: {e}"
            )

            failed += 1

    return successful, failed


def main():
    db = SessionLocal()

    total_successful = 0
    total_failed = 0

    try:
        successful, failed = ingest_folder(
            db=db,
            folder=APPLICATIONS_DIR,
            application_type="application"
        )

        total_successful += successful
        total_failed += failed

        successful, failed = ingest_folder(
            db=db,
            folder=FEATURES_DIR,
            application_type="feature"
        )

        total_successful += successful
        total_failed += failed

    finally:
        db.close()

    print("\n" + "=" * 50)
    print("BATCH INGESTION COMPLETE")
    print("=" * 50)
    print(f"Successful: {total_successful}")
    print(f"Failed:     {total_failed}")
    print(f"Total:      {total_successful + total_failed}")


if __name__ == "__main__":
    main()