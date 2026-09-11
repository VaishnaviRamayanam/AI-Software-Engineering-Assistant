from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from database import get_db
from models.user_story import UserStory
from schemas.user_story import UserStoryCreate, UserStoryResponse


router = APIRouter(
    prefix="/user-stories",
    tags=["User Stories"]
)


@router.get("/", response_model=list[UserStoryResponse])
def get_user_stories(db: Session = Depends(get_db)):
    return db.query(UserStory).all()


@router.post("/", response_model=UserStoryResponse)
def create_user_story(
    user_story: UserStoryCreate,
    db: Session = Depends(get_db)
):
    new_user_story = UserStory(
        project_id=user_story.project_id,
        title=user_story.title,
        description=user_story.description,
        acceptance_criteria=user_story.acceptance_criteria,
        priority=user_story.priority,
        story_points=user_story.story_points
    )

    db.add(new_user_story)
    db.commit()
    db.refresh(new_user_story)

    return new_user_story