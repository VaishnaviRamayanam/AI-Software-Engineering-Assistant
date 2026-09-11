from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from database import get_db
from models.backlog_item import BacklogItem
from schemas.backlog_item import BacklogItemCreate, BacklogItemResponse


router = APIRouter(
    prefix="/backlog-items",
    tags=["Backlog Items"]
)


@router.get("/", response_model=list[BacklogItemResponse])
def get_backlog_items(db: Session = Depends(get_db)):
    return db.query(BacklogItem).all()


@router.post("/", response_model=BacklogItemResponse)
def create_backlog_item(
    backlog_item: BacklogItemCreate,
    db: Session = Depends(get_db)
):
    new_backlog_item = BacklogItem(
        project_id=backlog_item.project_id,
        user_story_id=backlog_item.user_story_id,
        title=backlog_item.title,
        description=backlog_item.description,
        item_type=backlog_item.item_type,
        priority=backlog_item.priority,
        status=backlog_item.status,
        story_points=backlog_item.story_points
    )

    db.add(new_backlog_item)
    db.commit()
    db.refresh(new_backlog_item)

    return new_backlog_item