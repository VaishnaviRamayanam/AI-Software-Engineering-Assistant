from sqlalchemy import Column, Integer, DateTime, ForeignKey, UniqueConstraint
from sqlalchemy.sql import func

from database import Base


class SprintItem(Base):
    __tablename__ = "sprint_items"

    id = Column(Integer, primary_key=True, index=True)
    sprint_id = Column(
        Integer,
        ForeignKey("sprints.id", ondelete="CASCADE"),
        nullable=False
    )
    backlog_item_id = Column(
        Integer,
        ForeignKey("backlog_items.id", ondelete="CASCADE"),
        nullable=False
    )

    created_at = Column(DateTime(timezone=True), server_default=func.now())

    __table_args__ = (
        UniqueConstraint(
            "sprint_id",
            "backlog_item_id",
            name="unique_sprint_backlog_item"
        ),
    )