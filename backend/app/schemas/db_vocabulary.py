from __future__ import annotations

from datetime import datetime
from typing import Literal
from uuid import UUID

from pydantic import BaseModel, Field, field_validator

Difficulty = Literal["beginner", "intermediate", "advanced"]


class VocabularyCreate(BaseModel):
    english_meaning: str = Field(..., min_length=1, max_length=200)
    myanmar_meaning: str = ""
    korean: str = ""
    romanization: str = ""
    part_of_speech: str | None = None
    category: str = "Other"
    difficulty: Difficulty = "beginner"
    folder_id: UUID | None = None
    example_sentence: str | None = None
    example_translation: str | None = None
    example_my: str | None = None
    notes: str | None = None
    accepted_answers: list[str] | None = None
    ai_assisted: bool = False
    is_confirmed: bool | None = None

    @field_validator("english_meaning", "korean", "myanmar_meaning", "romanization")
    @classmethod
    def strip_text(cls, value: str) -> str:
        return value.strip()


class VocabularyUpdate(BaseModel):
    english_meaning: str | None = None
    myanmar_meaning: str | None = None
    korean: str | None = None
    romanization: str | None = None
    part_of_speech: str | None = None
    category: str | None = None
    difficulty: Difficulty | None = None
    folder_id: UUID | None = None
    example_sentence: str | None = None
    example_translation: str | None = None
    example_my: str | None = None
    notes: str | None = None
    accepted_answers: list[str] | None = None
    ai_assisted: bool | None = None
    is_confirmed: bool | None = None


class VocabularyOut(BaseModel):
    id: UUID
    folder_id: UUID | None = None
    korean: str
    romanization: str
    english_meaning: str
    myanmar_meaning: str
    part_of_speech: str | None
    category: str
    difficulty: str
    example_sentence: str | None
    example_translation: str | None
    example_my: str | None = None
    notes: str | None = None
    accepted_answers: list[str] | None = None
    ai_assisted: bool
    is_confirmed: bool
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class VocabularyImportItem(VocabularyCreate):
    pass


class VocabularyImportRequest(BaseModel):
    items: list[VocabularyImportItem]
    source: str = "localStorage"


class VocabularyImportResult(BaseModel):
    imported: int
    skipped: int
    total: int
