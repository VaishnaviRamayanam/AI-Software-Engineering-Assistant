from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from database import get_db
from models.sprint_item import SprintItem
from schemas.sprint_item import SprintItemCreate, SprintItemResponse


router = APIRouter(
    prefix="/sprint-items",
    tags=["Sprint Items"]
)


@router.get("/", response_model=list[SprintItemResponse])
def get_sprint_items(db: Session = Depends(get_db)):
    return db.query(SprintItem).all()


@router.post("/", response_model=SprintItemResponse)
def create_sprint_item(
    sprint_item: SprintItemCreate,
    db: Session = Depends(get_db)
):
    new_sprint_item = SprintItem(
        sprint_id=sprint_item.sprint_id,
        backlog_item_id=sprint_item.backlog_item_id
    )

    db.add(new_sprint_item)
    db.commit()
    db.refresh(new_sprint_item)

    return new_sprint_item