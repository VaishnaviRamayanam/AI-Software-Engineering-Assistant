from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from database import get_db
from models.sprint import Sprint
from schemas.sprint import SprintCreate, SprintResponse


router = APIRouter(
    prefix="/sprints",
    tags=["Sprints"]
)


@router.get("/", response_model=list[SprintResponse])
def get_sprints(db: Session = Depends(get_db)):
    return db.query(Sprint).all()


@router.post("/", response_model=SprintResponse)
def create_sprint(
    sprint: SprintCreate,
    db: Session = Depends(get_db)
):
    new_sprint = Sprint(
        project_id=sprint.project_id,
        sprint_name=sprint.sprint_name,
        goal=sprint.goal,
        start_date=sprint.start_date,
        end_date=sprint.end_date,
        status=sprint.status
    )

    db.add(new_sprint)
    db.commit()
    db.refresh(new_sprint)

    return new_sprint