from __future__ import annotations

from collections import defaultdict
from uuid import UUID, uuid4

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.learning import LearningSession, QuestionAttempt, ReviewSchedule
from app.models.vocabulary import Vocabulary
from app.schemas.learning import (
    AttemptCreate,
    AttemptOut,
    ReviewItemOut,
    SessionCreate,
    SessionOut,
)
from app.services.progress_service import apply_session_to_progress, upsert_review_for_attempt

router = APIRouter(prefix="/api/learning", tags=["learning"])


@router.post("/sessions", response_model=SessionOut, status_code=201)
def create_session(payload: SessionCreate, db: Session = Depends(get_db)) -> LearningSession:
    session_id = payload.id or uuid4()
    existing = db.get(LearningSession, session_id)
    if existing:
        return existing

    session = LearningSession(
        id=session_id,
        total_questions=payload.total_questions,
        correct_answers=payload.correct_answers,
        incorrect_answers=payload.incorrect_answers,
        xp_earned=payload.xp_earned,
        accuracy=payload.accuracy,
        duration=payload.duration,
        mode=payload.mode,
    )
    db.add(session)

    for attempt in payload.attempts:
        vocab = db.get(Vocabulary, attempt.vocabulary_id)
        if not vocab:
            continue
        db.add(
            QuestionAttempt(
                vocabulary_id=attempt.vocabulary_id,
                learning_session_id=session_id,
                submitted_answer=attempt.submitted_answer,
                correct_answer=attempt.correct_answer or vocab.korean,
                is_correct=attempt.is_correct,
                attempts=attempt.attempts,
                time_taken_ms=attempt.time_taken_ms,
                xp_awarded=attempt.xp_awarded,
            )
        )
        upsert_review_for_attempt(
            db, vocabulary_id=attempt.vocabulary_id, is_correct=attempt.is_correct
        )

    apply_session_to_progress(
        db,
        xp_earned=payload.xp_earned,
        words_correct=payload.correct_answers,
    )
    db.commit()
    db.refresh(session)
    return session


@router.post("/attempts", response_model=AttemptOut, status_code=201)
def create_attempt(payload: AttemptCreate, db: Session = Depends(get_db)) -> QuestionAttempt:
    vocab = db.get(Vocabulary, payload.vocabulary_id)
    if not vocab:
        raise HTTPException(status_code=404, detail="Vocabulary not found")

    if payload.learning_session_id and not db.get(LearningSession, payload.learning_session_id):
        raise HTTPException(status_code=404, detail="Learning session not found")

    attempt = QuestionAttempt(
        vocabulary_id=payload.vocabulary_id,
        learning_session_id=payload.learning_session_id,
        submitted_answer=payload.submitted_answer,
        correct_answer=payload.correct_answer or vocab.korean,
        is_correct=payload.is_correct,
        attempts=payload.attempts,
        time_taken_ms=payload.time_taken_ms,
        xp_awarded=payload.xp_awarded,
    )
    db.add(attempt)
    upsert_review_for_attempt(
        db, vocabulary_id=payload.vocabulary_id, is_correct=payload.is_correct
    )
    db.commit()
    db.refresh(attempt)
    return attempt


@router.get("/history", response_model=list[SessionOut])
def learning_history(db: Session = Depends(get_db)) -> list[LearningSession]:
    return list(
        db.scalars(select(LearningSession).order_by(LearningSession.created_at.desc()).limit(100))
    )


@router.get("/review", response_model=list[ReviewItemOut])
def learning_review(db: Session = Depends(get_db)) -> list[ReviewItemOut]:
    vocab_rows = list(
        db.scalars(select(Vocabulary).where(Vocabulary.is_confirmed.is_(True))).all()
    )
    attempts = list(db.scalars(select(QuestionAttempt)).all())
    schedules = {
        s.vocabulary_id: s for s in db.scalars(select(ReviewSchedule)).all()
    }

    stats: dict[UUID, dict[str, int]] = defaultdict(lambda: {"correct": 0, "incorrect": 0})
    consecutive: dict[UUID, int] = defaultdict(int)

    for a in sorted(attempts, key=lambda x: x.created_at):
        if a.is_correct:
            stats[a.vocabulary_id]["correct"] += 1
            consecutive[a.vocabulary_id] += 1
        else:
            stats[a.vocabulary_id]["incorrect"] += 1
            consecutive[a.vocabulary_id] = 0

    results: list[ReviewItemOut] = []
    for v in vocab_rows:
        c = stats[v.id]["correct"]
        i = stats[v.id]["incorrect"]
        total = c + i
        streak = consecutive[v.id]
        if total == 0:
            status = "new"
        elif i >= 2 and i >= c:
            status = "difficult"
        elif streak >= 3 and c >= 3:
            status = "mastered"
        else:
            status = "learning"

        schedule = schedules.get(v.id)
        results.append(
            ReviewItemOut(
                vocabulary_id=v.id,
                korean=v.korean,
                english_meaning=v.english_meaning,
                myanmar_meaning=v.myanmar_meaning,
                status=status,
                correct_count=c,
                incorrect_count=i,
                difficulty_score=schedule.difficulty_score if schedule else 0.0,
                next_review_at=schedule.next_review_at if schedule else None,
                last_reviewed_at=schedule.last_reviewed_at if schedule else None,
            )
        )

    order = {"difficult": 0, "learning": 1, "new": 2, "mastered": 3}
    results.sort(key=lambda r: (order.get(r.status, 9), -r.difficulty_score))
    return results
