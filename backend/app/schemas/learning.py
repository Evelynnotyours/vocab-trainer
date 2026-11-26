from __future__ import annotations

from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, Field


class AttemptCreate(BaseModel):
    vocabulary_id: UUID
    learning_session_id: UUID | None = None
    submitted_answer: str = ""
    correct_answer: str = ""
    is_correct: bool
    attempts: int = Field(default=1, ge=1)
    time_taken_ms: int = Field(default=0, ge=0)
    xp_awarded: int = Field(default=0, ge=0)


class AttemptOut(BaseModel):
    id: UUID
    vocabulary_id: UUID
    learning_session_id: UUID | None
    submitted_answer: str
    correct_answer: str
    is_correct: bool
    attempts: int
    time_taken_ms: int
    xp_awarded: int
    created_at: datetime

    model_config = {"from_attributes": True}


class SessionCreate(BaseModel):
    id: UUID | None = None
    total_questions: int = Field(ge=0)
    correct_answers: int = Field(ge=0)
    incorrect_answers: int = Field(ge=0)
    xp_earned: int = Field(ge=0)
    accuracy: float = Field(ge=0)
    duration: int = Field(default=0, ge=0)
    mode: str | None = None
    attempts: list[AttemptCreate] = []


class SessionOut(BaseModel):
    id: UUID
    total_questions: int
    correct_answers: int
    incorrect_answers: int
    xp_earned: int
    accuracy: float
    duration: int
    mode: str | None
    created_at: datetime

    model_config = {"from_attributes": True}


class ProgressOut(BaseModel):
    total_xp: int
    current_streak: int
    longest_streak: int
    total_words_learned: int
    last_practice_date: datetime | None

    model_config = {"from_attributes": True}


class ProgressStatistics(BaseModel):
    total_xp: int
    current_streak: int
    longest_streak: int
    total_words_learned: int
    total_vocabulary: int
    confirmed_vocabulary: int
    total_sessions: int
    total_attempts: int
    accuracy_overall: float
    last_practice_date: datetime | None


class ReviewItemOut(BaseModel):
    vocabulary_id: UUID
    korean: str
    english_meaning: str
    myanmar_meaning: str
    status: str
    correct_count: int
    incorrect_count: int
    difficulty_score: float
    next_review_at: datetime | None
    last_reviewed_at: datetime | None
