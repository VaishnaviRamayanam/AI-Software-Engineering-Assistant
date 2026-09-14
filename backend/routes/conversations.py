from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy.sql import func

from database import get_db
from models.project import Project
from models.conversation import Conversation
from models.message import Message
from schemas.conversation import ConversationCreate, ConversationResponse
from schemas.message import MessageCreate, MessageResponse
from models.user import User
from auth.dependencies import get_current_user


router = APIRouter(
    prefix="/projects",
    tags=["Conversations"]
)


@router.post(
    "/{project_id}/conversations",
    response_model=ConversationResponse
)
def create_conversation(
    project_id: int,
    conversation: ConversationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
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

    new_conversation = Conversation(
        project_id=project_id
    )

    db.add(new_conversation)
    db.commit()
    db.refresh(new_conversation)

    return new_conversation


@router.get(
    "/{project_id}/conversations",
    response_model=list[ConversationResponse]
)
def get_conversations(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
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

    conversations = (
        db.query(Conversation)
        .filter(
            Conversation.project_id == project_id
        )
        .order_by(Conversation.updated_at.desc())
        .all()
    )

    return conversations


@router.post(
    "/conversations/{conversation_id}/messages",
    response_model=MessageResponse
)
def create_message(
    conversation_id: int,
    message: MessageCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    conversation = (
        db.query(Conversation)
        .join(Project, Project.id == Conversation.project_id)
        .filter(
            Conversation.id == conversation_id,
            Project.user_id == current_user.id
        )
        .first()
    )

    if conversation is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Conversation not found"
        )

    if message.role != "user":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only user messages can be sent through this endpoint"
        )

    # Save the user's message
    new_message = Message(
        conversation_id=conversation_id,
        role="user",
        content=message.content
    )

    db.add(new_message)
    db.commit()
    db.refresh(new_message)

    # Retrieve conversation history
    previous_messages = (
        db.query(Message)
        .filter(
            Message.conversation_id == conversation_id
        )
        .order_by(Message.created_at.asc())
        .all()
    )

    # Convert conversation history into text
    history = "\n".join(
        [
            f"{msg.role}: {msg.content}"
            for msg in previous_messages
        ]
    )

    # Get project information
    project = (
        db.query(Project)
        .filter(
            Project.id == conversation.project_id
        )
        .first()
    )

    project_context = f"""
Project name: {project.project_name}
Project description: {project.description or "No description provided"}
Project status: {project.status}
"""

    # Generate Gemini response
    from rag.generation import generate_project_response

    result = generate_project_response(
    db=db,
    query=message.content,
    history=history,
    project_context=project_context,
    application_type=(
        "application"
        if len(previous_messages) <= 1
        else "feature"
    )
)

    # Save Gemini's response
    assistant_message = Message(
        conversation_id=conversation_id,
        role="assistant",
        content=result["answer"]
    )

    db.add(assistant_message)

    # Update conversation timestamp
    conversation.updated_at = func.now()

    db.commit()
    db.refresh(assistant_message)

    return assistant_message


@router.get(
    "/conversations/{conversation_id}/messages",
    response_model=list[MessageResponse]
)
def get_messages(
    conversation_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    conversation = (
        db.query(Conversation)
        .join(Project, Project.id == Conversation.project_id)
        .filter(
            Conversation.id == conversation_id,
            Project.user_id == current_user.id
        )
        .first()
    )

    if conversation is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Conversation not found"
        )

    messages = (
        db.query(Message)
        .filter(
            Message.conversation_id == conversation_id
        )
        .order_by(Message.created_at.asc())
        .all()
    )

    return messages