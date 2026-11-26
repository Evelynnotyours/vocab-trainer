from __future__ import annotations

from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import or_, select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.folder import Folder
from app.models.vocabulary import Vocabulary
from app.schemas.db_vocabulary import (
    VocabularyCreate,
    VocabularyImportRequest,
    VocabularyImportResult,
    VocabularyOut,
    VocabularyUpdate,
)

router = APIRouter(prefix="/api/vocabulary", tags=["vocabulary"])


def _confirmed(korean: str, explicit: bool | None) -> bool:
    if explicit is not None:
        return bool(explicit and korean.strip())
    return bool(korean.strip())


def _ensure_folder(db: Session, folder_id: UUID | None) -> None:
    if folder_id is None:
        return
    if not db.get(Folder, folder_id):
        raise HTTPException(status_code=400, detail="Folder not found")


def _apply_create(payload: VocabularyCreate) -> Vocabulary:
    korean = payload.korean.strip()
    return Vocabulary(
        english_meaning=payload.english_meaning.strip(),
        myanmar_meaning=payload.myanmar_meaning.strip(),
        korean=korean,
        romanization=payload.romanization.strip(),
        part_of_speech=payload.part_of_speech,
        category=payload.category or "Other",
        difficulty=payload.difficulty,
        folder_id=payload.folder_id,
        example_sentence=payload.example_sentence,
        example_translation=payload.example_translation,
        example_my=payload.example_my,
        notes=payload.notes,
        accepted_answers=payload.accepted_answers,
        ai_assisted=payload.ai_assisted,
        is_confirmed=_confirmed(korean, payload.is_confirmed),
    )


@router.get("", response_model=list[VocabularyOut])
def list_vocabulary(
    q: str | None = Query(default=None),
    category: str | None = None,
    difficulty: str | None = None,
    folder_id: UUID | None = None,
    unfiled_only: bool = False,
    confirmed_only: bool = False,
    db: Session = Depends(get_db),
) -> list[Vocabulary]:
    stmt = select(Vocabulary).order_by(Vocabulary.created_at.desc())
    if confirmed_only:
        stmt = stmt.where(Vocabulary.is_confirmed.is_(True))
    if category and category != "all":
        stmt = stmt.where(Vocabulary.category == category)
    if difficulty and difficulty != "all":
        stmt = stmt.where(Vocabulary.difficulty == difficulty)
    if unfiled_only:
        stmt = stmt.where(Vocabulary.folder_id.is_(None))
    elif folder_id is not None:
        stmt = stmt.where(Vocabulary.folder_id == folder_id)
    if q and q.strip():
        term = f"%{q.strip()}%"
        stmt = stmt.where(
            or_(
                Vocabulary.english_meaning.ilike(term),
                Vocabulary.korean.ilike(term),
                Vocabulary.myanmar_meaning.ilike(term),
                Vocabulary.romanization.ilike(term),
            )
        )
    return list(db.scalars(stmt).all())


@router.post("", response_model=VocabularyOut, status_code=201)
def create_vocabulary(payload: VocabularyCreate, db: Session = Depends(get_db)) -> Vocabulary:
    _ensure_folder(db, payload.folder_id)
    item = _apply_create(payload)
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@router.get("/{vocab_id}", response_model=VocabularyOut)
def get_vocabulary(vocab_id: UUID, db: Session = Depends(get_db)) -> Vocabulary:
    item = db.get(Vocabulary, vocab_id)
    if not item:
        raise HTTPException(status_code=404, detail="Vocabulary not found")
    return item


@router.put("/{vocab_id}", response_model=VocabularyOut)
def update_vocabulary(
    vocab_id: UUID, payload: VocabularyUpdate, db: Session = Depends(get_db)
) -> Vocabulary:
    item = db.get(Vocabulary, vocab_id)
    if not item:
        raise HTTPException(status_code=404, detail="Vocabulary not found")

    data = payload.model_dump(exclude_unset=True)
    if "folder_id" in data:
        _ensure_folder(db, data["folder_id"])
    for key, value in data.items():
        if isinstance(value, str):
            value = value.strip()
        setattr(item, key, value)

    if "korean" in data or "is_confirmed" in data:
        item.is_confirmed = _confirmed(item.korean, data.get("is_confirmed", item.is_confirmed))

    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@router.delete("/{vocab_id}", status_code=204)
def delete_vocabulary(vocab_id: UUID, db: Session = Depends(get_db)) -> None:
    item = db.get(Vocabulary, vocab_id)
    if not item:
        raise HTTPException(status_code=404, detail="Vocabulary not found")
    db.delete(item)
    db.commit()


@router.post("/import", response_model=VocabularyImportResult)
def import_vocabulary(
    payload: VocabularyImportRequest, db: Session = Depends(get_db)
) -> VocabularyImportResult:
    imported = 0
    skipped = 0
    for entry in payload.items:
        english = entry.english_meaning.strip().lower()
        korean = entry.korean.strip()
        exists = db.scalar(
            select(Vocabulary).where(
                Vocabulary.english_meaning.ilike(english),
                Vocabulary.korean == korean,
            )
        )
        if exists:
            skipped += 1
            continue
        db.add(_apply_create(entry))
        imported += 1
    db.commit()
    return VocabularyImportResult(
        imported=imported,
        skipped=skipped,
        total=len(payload.items),
    )
