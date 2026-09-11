from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey
from sqlalchemy.sql import func

from database import Base


class BacklogItem(Base):
    __tablename__ = "backlog_items"

    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(
        Integer,
        ForeignKey("projects.id", ondelete="CASCADE"),
        nullable=False
    )
    user_story_id = Column(
        Integer,
        ForeignKey("user_stories.id", ondelete="SET NULL")
    )

    title = Column(String(255), nullable=False)
    description = Column(Text)
    item_type = Column(String(50), default="task")
    priority = Column(String(50), default="medium")
    status = Column(String(50), default="todo")
    story_points = Column(Integer)

    created_at = Column(DateTime(timezone=True), server_default=func.now())