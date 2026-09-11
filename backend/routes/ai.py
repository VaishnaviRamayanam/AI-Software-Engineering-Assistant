from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel

from database import get_db
from rag.generation import generate_project_response


router = APIRouter(
    prefix="/ai",
    tags=["AI"]
)


class AIRequest(BaseModel):
    query: str
    limit: int = 5


@router.post("/generate")
def generate_ai_response(
    request: AIRequest,
    db: Session = Depends(get_db)
):
    return generate_project_response(
        db=db,
        query=request.query,
        limit=request.limit
    )