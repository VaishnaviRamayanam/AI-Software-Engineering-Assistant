from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey
from sqlalchemy.sql import func

from database import Base


class UserStory(Base):
    __tablename__ = "user_stories"

    id = Column(Integer, primary_key=True, index=True)

    project_id = Column(
        Integer,
        ForeignKey("projects.id", ondelete="CASCADE"),
        nullable=False
    )

    title = Column(String(255), nullable=False)

    description = Column(Text)

    acceptance_criteria = Column(Text)

    priority = Column(String(50), default="medium")

    story_points = Column(Integer)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )