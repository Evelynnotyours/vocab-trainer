from __future__ import annotations

import uuid
from datetime import datetime

from sqlalchemy import JSON, Boolean, DateTime, ForeignKey, Index, String, Text, Uuid, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


def _uuid() -> uuid.UUID:
    return uuid.uuid4()


class Vocabulary(Base):
    __tablename__ = "vocabulary"
    __table_args__ = (
        Index("ix_vocabulary_korean", "korean"),
        Index("ix_vocabulary_english", "english_meaning"),
        Index("ix_vocabulary_confirmed", "is_confirmed"),
        Index("ix_vocabulary_category", "category"),
        Index("ix_vocabulary_folder", "folder_id"),
    )

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=_uuid)
    folder_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid, ForeignKey("folders.id", ondelete="SET NULL"), nullable=True
    )
    korean: Mapped[str] = mapped_column(String(120), nullable=False, default="")
    romanization: Mapped[str] = mapped_column(String(160), nullable=False, default="")
    english_meaning: Mapped[str] = mapped_column(String(200), nullable=False)
    myanmar_meaning: Mapped[str] = mapped_column(String(200), nullable=False, default="")
    part_of_speech: Mapped[str | None] = mapped_column(String(80), nullable=True)
    category: Mapped[str] = mapped_column(String(80), nullable=False, default="Other")
    difficulty: Mapped[str] = mapped_column(String(40), nullable=False, default="beginner")
    example_sentence: Mapped[str | None] = mapped_column(Text, nullable=True)
    example_translation: Mapped[str | None] = mapped_column(Text, nullable=True)
    example_my: Mapped[str | None] = mapped_column(Text, nullable=True)
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    accepted_answers: Mapped[list | None] = mapped_column(JSON, nullable=True)
    ai_assisted: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    is_confirmed: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )

    folder = relationship("Folder", back_populates="vocabulary")
    attempts = relationship("QuestionAttempt", back_populates="vocabulary")
    review_schedule = relationship(
        "ReviewSchedule", back_populates="vocabulary", uselist=False
    )
