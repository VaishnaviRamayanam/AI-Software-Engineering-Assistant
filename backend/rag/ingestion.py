from pathlib import Path
from typing import Optional
import re
from sqlalchemy.orm import Session
from sentence_transformers import SentenceTransformer
from docx import Document as DocxDocument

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

    return chunk


def extract_docx_sections(file_path: str):
    """
    Extract numbered sections from a DOCX document.

    The dataset uses normal paragraph styles rather than
    Word Heading styles, so numbered section titles are
    detected from their text.
    """

    doc = DocxDocument(file_path)

    sections = []
    current_section = "General"
    current_content = []

    section_pattern = re.compile(
        r"^\d+\.\s+.+$"
    )

    for paragraph in doc.paragraphs:
        text = paragraph.text.strip()

        if not text:
            continue

        is_section_heading = bool(
            section_pattern.match(text)
        )

        if is_section_heading:

            if current_content:
                sections.append({
                    "section": current_section,
                    "content": "\n".join(
                        current_content
                    ).strip()
                })

            current_section = text
            current_content = []

        else:
            current_content.append(text)

    if current_content:
        sections.append({
            "section": current_section,
            "content": "\n".join(
                current_content
            ).strip()
        })

    return sections


def chunk_text(
    text: str,
    chunk_size: int = 1200,
    overlap: int = 200
):
    """
    Split long section content into overlapping chunks.

    The overlap helps preserve context between chunks.
    """

    words = text.split()

    if len(words) <= chunk_size:
        return [text]

    chunks = []

    start = 0

    while start < len(words):
        end = min(
            start + chunk_size,
            len(words)
        )

        chunk = " ".join(words[start:end]).strip()

        if chunk:
            chunks.append(chunk)

        if end >= len(words):
            break

        start = end - overlap

    return chunks


def ingest_docx(
    db: Session,
    file_path: str,
    application_type: str,
    source: str
):
    """
    Ingest one DOCX reference document.
    """

    path = Path(file_path)

    title = path.stem

    sections = extract_docx_sections(
        str(path)
    )

    if not sections:
        raise ValueError(
            f"No readable content found in {path.name}"
        )

    knowledge_document = create_knowledge_document(
        db=db,
        title=title,
        domain="software_engineering",
        application_type=application_type,
        source=source
    )

    chunk_count = 0

    for section_data in sections:

        section_name = section_data["section"]
        section_content = section_data["content"]

        chunks = chunk_text(
            section_content
        )

        for chunk_index, content in enumerate(chunks):

            create_document_chunk(
                db=db,
                knowledge_document_id=knowledge_document.id,
                content=content,
                section=section_name,
                metadata={
                    "source_file": path.name,
                    "application_type": application_type,
                    "chunk_index": chunk_index
                }
            )

            chunk_count += 1
    db.commit()
    
    return {
        "document_id": knowledge_document.id,
        "title": title,
        "application_type": application_type,
        "sections": len(sections),
        "chunks": chunk_count
    }