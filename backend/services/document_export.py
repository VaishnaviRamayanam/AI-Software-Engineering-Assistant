from io import BytesIO
from xml.sax.saxutils import escape

from docx import Document as WordDocument
from docx.shared import Pt

from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_CENTER
from reportlab.platypus import (
    SimpleDocTemplate,
    Paragraph,
    Spacer,
    PageBreak,
)
from reportlab.lib.units import mm


def clean_title(document_type: str) -> str:
    return document_type.replace("_", " ").title()


def export_to_word(document):
    """
    Generate a .docx file from a database Document object.
    """

    word_document = WordDocument()

    # Title
    title = word_document.add_paragraph()
    title.alignment = 1

    run = title.add_run(
        clean_title(document.document_type)
    )
    run.bold = True
    run.font.size = Pt(20)

    # Version
    version = word_document.add_paragraph()
    version.alignment = 1

    version_run = version.add_run(
        f"Version {document.version}"
    )
    version_run.italic = True
    version_run.font.size = Pt(10)

    word_document.add_paragraph()

    # Content
    for line in document.content.split("\n"):
        line = line.strip()

        if not line:
            word_document.add_paragraph()
            continue

        # Markdown heading
        if line.startswith("### "):
            paragraph = word_document.add_paragraph()
            run = paragraph.add_run(line[4:])
            run.bold = True
            run.font.size = Pt(13)

        elif line.startswith("## "):
            paragraph = word_document.add_paragraph()
            run = paragraph.add_run(line[3:])
            run.bold = True
            run.font.size = Pt(15)

        elif line.startswith("# "):
            paragraph = word_document.add_paragraph()
            run = paragraph.add_run(line[2:])
            run.bold = True
            run.font.size = Pt(17)

        # Bullet points
        elif line.startswith("- ") or line.startswith("* "):
            word_document.add_paragraph(
                line[2:],
                style="List Bullet"
            )

        # Numbered list
        elif len(line) > 2 and line[0].isdigit():
            word_document.add_paragraph(line)

        else:
            word_document.add_paragraph(line)

    # Save to memory
    file_stream = BytesIO()
    word_document.save(file_stream)
    file_stream.seek(0)

    return file_stream


def export_to_pdf(document):
    """
    Generate a PDF file from a database Document object.
    """

    file_stream = BytesIO()

    pdf = SimpleDocTemplate(
        file_stream,
        pagesize=A4,
        rightMargin=20 * mm,
        leftMargin=20 * mm,
        topMargin=20 * mm,
        bottomMargin=20 * mm,
    )

    styles = getSampleStyleSheet()

    title_style = ParagraphStyle(
        "DocumentTitle",
        parent=styles["Title"],
        alignment=TA_CENTER,
        fontSize=20,
        leading=24,
        spaceAfter=8,
    )

    version_style = ParagraphStyle(
        "Version",
        parent=styles["Normal"],
        alignment=TA_CENTER,
        fontSize=10,
        spaceAfter=20,
    )

    heading1 = ParagraphStyle(
        "Heading1Custom",
        parent=styles["Heading1"],
        fontSize=16,
        leading=20,
        spaceBefore=12,
        spaceAfter=8,
    )

    heading2 = ParagraphStyle(
        "Heading2Custom",
        parent=styles["Heading2"],
        fontSize=14,
        leading=18,
        spaceBefore=10,
        spaceAfter=6,
    )

    heading3 = ParagraphStyle(
        "Heading3Custom",
        parent=styles["Heading3"],
        fontSize=12,
        leading=16,
        spaceBefore=8,
        spaceAfter=5,
    )

    body_style = ParagraphStyle(
        "BodyCustom",
        parent=styles["BodyText"],
        fontSize=10,
        leading=15,
        spaceAfter=7,
    )

    bullet_style = ParagraphStyle(
        "BulletCustom",
        parent=body_style,
        leftIndent=15,
        firstLineIndent=-8,
    )

    story = []

    # Title
    story.append(
        Paragraph(
            escape(clean_title(document.document_type)),
            title_style,
        )
    )

    story.append(
        Paragraph(
            f"Version {document.version}",
            version_style,
        )
    )

    # Content
    for line in document.content.split("\n"):
        line = line.strip()

        if not line:
            story.append(Spacer(1, 5))
            continue

        # Markdown headings
        if line.startswith("### "):
            story.append(
                Paragraph(
                    escape(line[4:]),
                    heading3,
                )
            )

        elif line.startswith("## "):
            story.append(
                Paragraph(
                    escape(line[3:]),
                    heading2,
                )
            )

        elif line.startswith("# "):
            story.append(
                Paragraph(
                    escape(line[2:]),
                    heading1,
                )
            )

        # Bullet points
        elif line.startswith("- ") or line.startswith("* "):
            story.append(
                Paragraph(
                    "• " + escape(line[2:]),
                    bullet_style,
                )
            )

        else:
            story.append(
                Paragraph(
                    escape(line),
                    body_style,
                )
            )

    pdf.build(story)

    file_stream.seek(0)

    return file_stream