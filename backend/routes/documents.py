from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from fastapi.responses import StreamingResponse

from services.document_export import (
    export_to_word,
    export_to_pdf,
)
from database import get_db

from models.project import Project
from models.document import Document
from models.user import User

from schemas.document import DocumentResponse

from auth.dependencies import get_current_user

from rag.generation import generate_project_response


router = APIRouter(
    prefix="/projects",
    tags=["Documents"]
)


# ============================================================
# DOCUMENT DEFINITIONS
# ============================================================

DOCUMENT_PROMPTS = {

    "SRS": """
Generate a complete Software Requirements Specification (SRS)
for this project.

Include:

1. Introduction
2. Project Overview
3. Purpose
4. Scope
5. Functional Requirements
6. Non-Functional Requirements
7. User Roles
8. User Stories
9. System Constraints
10. Assumptions and Dependencies
11. External Interfaces
12. Security Requirements
13. Performance Requirements
14. Future Enhancements

Return only the SRS document content.
""",

    "ARCHITECTURE": """
Generate a complete Software Architecture document
for this project.

Include:

1. Architecture Overview
2. Architecture Style
3. Major System Components
4. Frontend Architecture
5. Backend Architecture
6. Database Layer
7. AI/ML Components if applicable
8. External Services and Integrations
9. Data Flow
10. Component Interactions
11. Security Architecture
12. Scalability Considerations
13. Deployment Architecture
14. Technology Stack

Describe how the components interact with each other.

Return only the architecture document content.
""",

    "DATABASE_DESIGN": """
Generate a complete Database Design document
for this project.

Include:

1. Database Overview
2. Database Technology
3. Entities
4. Tables
5. Attributes
6. Primary Keys
7. Foreign Keys
8. Relationships
9. Constraints
10. Indexing Strategy
11. Normalization
12. Important Queries or Access Patterns
13. Data Security
14. Scalability Considerations

Clearly describe the database structure
required for the project.

Return only the database design document content.
""",

    "API_SPECIFICATION": """
Generate a complete API Specification document
for this project.

Include:

1. API Overview
2. Base URL
3. Authentication
4. API Endpoints
5. HTTP Methods
6. Request Parameters
7. Request Bodies
8. Response Structures
9. HTTP Status Codes
10. Error Handling
11. Authorization
12. Validation
13. Rate Limiting if applicable
14. Example Requests and Responses

Make the API specification implementation-oriented.

Return only the API specification document content.
""",

    "UI_REQUIREMENTS": """
Generate a complete UI Requirements document
for this project.

Include:

1. UI Overview
2. User Roles
3. Main Screens
4. Navigation
5. Screen Requirements
6. Forms
7. Input Validation
8. User Interactions
9. Error Messages
10. Loading States
11. Responsive Design
12. Accessibility
13. Notifications
14. UI Security Considerations

Describe the expected behaviour of each
major screen.

Return only the UI requirements document content.
""",

    "TEST_CASES": """
Generate a complete Software Testing document
for this project.

Include:

1. Testing Overview
2. Testing Strategy
3. Functional Testing
4. Unit Testing
5. Integration Testing
6. API Testing
7. UI Testing
8. Security Testing
9. Performance Testing
10. User Acceptance Testing
11. Test Environment
12. Test Data
13. Test Cases

For each important test case provide:

- Test Case ID
- Test Scenario
- Preconditions
- Test Steps
- Expected Result
- Priority

Return only the test cases document content.
""",

    "RISK_ANALYSIS": """
Generate a complete Risk Analysis document
for this project.

Include:

1. Risk Management Overview
2. Technical Risks
3. Security Risks
4. Performance Risks
5. Operational Risks
6. Project Risks
7. Integration Risks
8. Data Risks
9. AI/ML Risks if applicable

For each major risk provide:

- Risk
- Description
- Probability
- Impact
- Risk Level
- Mitigation Strategy
- Contingency Plan

Return only the risk analysis document content.
""",

    "FUTURE_ENHANCEMENTS": """
Generate a Future Enhancements document
for this project.

Identify realistic improvements that could
be implemented after the initial release.

Include:

1. Short-Term Enhancements
2. Medium-Term Enhancements
3. Long-Term Enhancements
4. Scalability Improvements
5. Security Improvements
6. Performance Improvements
7. Feature Enhancements
8. AI/ML Enhancements if applicable
9. Integration Opportunities
10. Possible Future Technologies

Prioritize the enhancements based on
their expected value.

Return only the future enhancements document content.
"""
}


# ============================================================
# HELPER
# ============================================================

def get_owned_project(
    project_id: int,
    db: Session,
    current_user: User
):
    project = (
        db.query(Project)
        .filter(
            Project.id == project_id,
            Project.user_id == current_user.id
        )
        .first()
    )

    if project is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )

    return project


def get_project_context(project: Project):

    return f"""
Project name: {project.project_name}

Project description:
{project.description or "No description provided"}

Project status:
{project.status}
"""
# ============================================================
# GET PROJECT DOCUMENTS
# ============================================================

@router.get(
    "/{project_id}/documents",
    response_model=list[DocumentResponse]
)
def get_project_documents(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    project = get_owned_project(
        project_id,
        db,
        current_user
    )

    documents = (
        db.query(Document)
        .filter(
            Document.project_id == project.id
        )
        .order_by(
            Document.document_type,
            Document.version.desc()
        )
        .all()
    )

    return documents

def generate_document(
    document_type: str,
    project_id: int,
    db: Session,
    current_user: User
):

    # --------------------------------------------------------
    # Verify project ownership
    # --------------------------------------------------------

    project = get_owned_project(
        project_id,
        db,
        current_user
    )

    # --------------------------------------------------------
    # Get prompt
    # --------------------------------------------------------

    query = DOCUMENT_PROMPTS.get(document_type)

    if query is None:

        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unsupported document type"
        )

    # --------------------------------------------------------
    # Generate document using RAG + Gemini
    # --------------------------------------------------------

    result = generate_project_response(
    db=db,
    query=query,
    project_context=get_project_context(project),
    application_type="application"
)
  
    content = result["answer"]

    # --------------------------------------------------------
    # Versioning
    # --------------------------------------------------------

    latest_document = (
        db.query(Document)
        .filter(
            Document.project_id == project_id,
            Document.document_type == document_type
        )
        .order_by(
            Document.version.desc()
        )
        .first()
    )

    if latest_document is None:
        next_version = 1
    else:
        next_version = latest_document.version + 1

    # --------------------------------------------------------
    # Save document
    # --------------------------------------------------------

    document = Document(
        project_id=project_id,
        document_type=document_type,
        content=content,
        version=next_version
    )

    db.add(document)

    db.commit()

    db.refresh(document)

    return document


# ============================================================
# SRS
# ============================================================

@router.post(
    "/{project_id}/documents/srs",
    response_model=DocumentResponse,
    status_code=status.HTTP_201_CREATED
)
def generate_srs(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return generate_document(
        document_type="SRS",
        project_id=project_id,
        db=db,
        current_user=current_user
    )


# ============================================================
# ARCHITECTURE
# ============================================================

@router.post(
    "/{project_id}/documents/architecture",
    response_model=DocumentResponse,
    status_code=status.HTTP_201_CREATED
)
def generate_architecture(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return generate_document(
        document_type="ARCHITECTURE",
        project_id=project_id,
        db=db,
        current_user=current_user
    )


# ============================================================
# DATABASE DESIGN
# ============================================================

@router.post(
    "/{project_id}/documents/database-design",
    response_model=DocumentResponse,
    status_code=status.HTTP_201_CREATED
)
def generate_database_design(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return generate_document(
        document_type="DATABASE_DESIGN",
        project_id=project_id,
        db=db,
        current_user=current_user
    )


# ============================================================
# API SPECIFICATION
# ============================================================

@router.post(
    "/{project_id}/documents/api-specification",
    response_model=DocumentResponse,
    status_code=status.HTTP_201_CREATED
)
def generate_api_specification(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return generate_document(
        document_type="API_SPECIFICATION",
        project_id=project_id,
        db=db,
        current_user=current_user
    )


# ============================================================
# UI REQUIREMENTS
# ============================================================

@router.post(
    "/{project_id}/documents/ui-requirements",
    response_model=DocumentResponse,
    status_code=status.HTTP_201_CREATED
)
def generate_ui_requirements(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return generate_document(
        document_type="UI_REQUIREMENTS",
        project_id=project_id,
        db=db,
        current_user=current_user
    )


# ============================================================
# TEST CASES
# ============================================================

@router.post(
    "/{project_id}/documents/test-cases",
    response_model=DocumentResponse,
    status_code=status.HTTP_201_CREATED
)
def generate_test_cases(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return generate_document(
        document_type="TEST_CASES",
        project_id=project_id,
        db=db,
        current_user=current_user
    )


# ============================================================
# RISK ANALYSIS
# ============================================================

@router.post(
    "/{project_id}/documents/risk-analysis",
    response_model=DocumentResponse,
    status_code=status.HTTP_201_CREATED
)
def generate_risk_analysis(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return generate_document(
        document_type="RISK_ANALYSIS",
        project_id=project_id,
        db=db,
        current_user=current_user
    )


# ============================================================
# FUTURE ENHANCEMENTS
# ============================================================

@router.post(
    "/{project_id}/documents/future-enhancements",
    response_model=DocumentResponse,
    status_code=status.HTTP_201_CREATED
)
def generate_future_enhancements(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return generate_document(
        document_type="FUTURE_ENHANCEMENTS",
        project_id=project_id,
        db=db,
        current_user=current_user
    )
# ============================================================
# DOCUMENT EXPORT - WORD
# ============================================================

@router.get(
    "/{project_id}/documents/{document_id}/export/word"
)
def export_document_word(
    project_id: int,
    document_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    project = get_owned_project(
        project_id,
        db,
        current_user
    )

    document = (
        db.query(Document)
        .filter(
            Document.id == document_id,
            Document.project_id == project.id
        )
        .first()
    )

    if document is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Document not found"
        )

    file_stream = export_to_word(document)

    filename = (
        f"{document.document_type.lower()}"
        f"_v{document.version}.docx"
    )

    return StreamingResponse(
        file_stream,
        media_type=(
            "application/vnd.openxmlformats-officedocument."
            "wordprocessingml.document"
        ),
        headers={
            "Content-Disposition":
                f'attachment; filename="{filename}"'
        }
    )


# ============================================================
# DOCUMENT EXPORT - PDF
# ============================================================

@router.get(
    "/{project_id}/documents/{document_id}/export/pdf"
)
def export_document_pdf(
    project_id: int,
    document_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    project = get_owned_project(
        project_id,
        db,
        current_user
    )

    document = (
        db.query(Document)
        .filter(
            Document.id == document_id,
            Document.project_id == project.id
        )
        .first()
    )

    if document is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Document not found"
        )

    file_stream = export_to_pdf(document)

    filename = (
        f"{document.document_type.lower()}"
        f"_v{document.version}.pdf"
    )

    return StreamingResponse(
        file_stream,
        media_type="application/pdf",
        headers={
            "Content-Disposition":
                f'attachment; filename="{filename}"'
        }
    )