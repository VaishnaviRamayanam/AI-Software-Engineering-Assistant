from sqlalchemy import Column, Integer, String, Text, Date, DateTime, ForeignKey
from sqlalchemy.sql import func

from database import Base


class Sprint(Base):
    __tablename__ = "sprints"

    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(
        Integer,
        ForeignKey("projects.id", ondelete="CASCADE"),
        nullable=False
    )

    sprint_name = Column(String(255), nullable=False)
    goal = Column(Text)
    start_date = Column(Date)
    end_date = Column(Date)
    status = Column(String(50), default="planned")

    created_at = Column(DateTime(timezone=True), server_default=func.now())