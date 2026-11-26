from __future__ import annotations

import uuid
from datetime import datetime

from sqlalchemy import (
    Boolean,
    DateTime,
    Float,
    ForeignKey,
    Index,
    Integer,
    String,
    Uuid,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


def _uuid() -> uuid.UUID:
    return uuid.uuid4()


class LearningSession(Base):
    __tablename__ = "learning_sessions"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=_uuid)
    total_questions: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    correct_answers: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    incorrect_answers: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    xp_earned: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    accuracy: Mapped[float] = mapped_column(Float, nullable=False, default=0.0)
    duration: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    mode: Mapped[str | None] = mapped_column(String(40), nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )

    attempts = relationship(
        "QuestionAttempt", back_populates="session", cascade="all, delete-orphan"
    )


class QuestionAttempt(Base):
    __tablename__ = "question_attempts"
    __table_args__ = (
        Index("ix_attempts_vocab", "vocabulary_id"),
        Index("ix_attempts_session", "learning_session_id"),
        Index("ix_attempts_correct", "is_correct"),
    )

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=_uuid)
    vocabulary_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("vocabulary.id", ondelete="CASCADE"), nullable=False
    )
    learning_session_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid, ForeignKey("learning_sessions.id", ondelete="SET NULL"), nullable=True
    )
    submitted_answer: Mapped[str] = mapped_column(String(200), nullable=False, default="")
    correct_answer: Mapped[str] = mapped_column(String(200), nullable=False, default="")
    is_correct: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    attempts: Mapped[int] = mapped_column(Integer, nullable=False, default=1)
    time_taken_ms: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    xp_awarded: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )

    vocabulary = relationship("Vocabulary", back_populates="attempts")
    session = relationship("LearningSession", back_populates="attempts")


class UserProgress(Base):
    """Singleton progress row for this single-user app (id fixed to 1)."""

    __tablename__ = "user_progress"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, default=1)
    total_xp: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    current_streak: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    longest_streak: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    total_words_learned: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    last_practice_date: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )


class ReviewSchedule(Base):
    __tablename__ = "review_schedule"
    __table_args__ = (Index("ix_review_next", "next_review_at"),)

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=_uuid)
    vocabulary_id: Mapped[uuid.UUID] = mapped_column(
        Uuid,
        ForeignKey("vocabulary.id", ondelete="CASCADE"),
        nullable=False,
        unique=True,
    )
    next_review_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    review_interval: Mapped[int] = mapped_column(Integer, nullable=False, default=1)
    difficulty_score: Mapped[float] = mapped_column(Float, nullable=False, default=0.0)
    last_reviewed_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )

    vocabulary = relationship("Vocabulary", back_populates="review_schedule")
