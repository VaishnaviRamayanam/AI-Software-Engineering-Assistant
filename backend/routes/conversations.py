from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from database import get_db
from models.conversation import Conversation
from schemas.conversation import ConversationCreate, ConversationResponse


router = APIRouter(
    prefix="/conversations",
    tags=["Conversations"]
)


@router.get("/", response_model=list[ConversationResponse])
def get_conversations(db: Session = Depends(get_db)):
    return db.query(Conversation).all()


@router.post("/", response_model=ConversationResponse)
def create_conversation(
    conversation: ConversationCreate,
    db: Session = Depends(get_db)
):
    new_conversation = Conversation(
        project_id=conversation.project_id
    )

    db.add(new_conversation)
    db.commit()
    db.refresh(new_conversation)

    return new_conversation