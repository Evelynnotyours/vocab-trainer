from __future__ import annotations

from datetime import datetime, timedelta, timezone

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models.learning import LearningSession, QuestionAttempt, ReviewSchedule, UserProgress
from app.models.vocabulary import Vocabulary


def get_or_create_progress(db: Session) -> UserProgress:
    progress = db.get(UserProgress, 1)
    if progress:
        return progress
    progress = UserProgress(id=1)
    db.add(progress)
    db.commit()
    db.refresh(progress)
    return progress


def apply_session_to_progress(
    db: Session,
    *,
    xp_earned: int,
    words_correct: int,
    practice_at: datetime | None = None,
) -> UserProgress:
    progress = get_or_create_progress(db)
    now = practice_at or datetime.now(timezone.utc)
    progress.total_xp += max(0, xp_earned)
    progress.total_words_learned = max(progress.total_words_learned, words_correct)

    last = progress.last_practice_date
    if last is not None and last.tzinfo is None:
        last = last.replace(tzinfo=timezone.utc)

    if last:
        delta_days = (now.date() - last.date()).days
        if delta_days == 0:
            pass
        elif delta_days == 1:
            progress.current_streak += 1
        else:
            progress.current_streak = 1
    else:
        progress.current_streak = 1

    progress.longest_streak = max(progress.longest_streak, progress.current_streak)
    progress.last_practice_date = now
    db.add(progress)
    return progress


def upsert_review_for_attempt(
    db: Session,
    *,
    vocabulary_id,
    is_correct: bool,
) -> ReviewSchedule:
    schedule = db.scalar(
        select(ReviewSchedule).where(ReviewSchedule.vocabulary_id == vocabulary_id)
    )
    now = datetime.now(timezone.utc)
    if not schedule:
        schedule = ReviewSchedule(
            vocabulary_id=vocabulary_id,
            review_interval=1,
            difficulty_score=0.0,
        )
        db.add(schedule)

    if is_correct:
        schedule.difficulty_score = max(0.0, schedule.difficulty_score - 0.35)
        schedule.review_interval = min(30, max(1, schedule.review_interval * 2))
    else:
        schedule.difficulty_score = min(5.0, schedule.difficulty_score + 1.0)
        schedule.review_interval = 1

    schedule.last_reviewed_at = now
    schedule.next_review_at = now + timedelta(days=schedule.review_interval)
    return schedule


def build_statistics(db: Session) -> dict:
    progress = get_or_create_progress(db)
    total_vocab = db.scalar(select(func.count()).select_from(Vocabulary)) or 0
    confirmed = (
        db.scalar(
            select(func.count()).select_from(Vocabulary).where(Vocabulary.is_confirmed.is_(True))
        )
        or 0
    )
    total_sessions = db.scalar(select(func.count()).select_from(LearningSession)) or 0
    total_attempts = db.scalar(select(func.count()).select_from(QuestionAttempt)) or 0
    correct = (
        db.scalar(
            select(func.count())
            .select_from(QuestionAttempt)
            .where(QuestionAttempt.is_correct.is_(True))
        )
        or 0
    )
    accuracy = round((correct / total_attempts) * 100, 1) if total_attempts else 0.0

    return {
        "total_xp": progress.total_xp,
        "current_streak": progress.current_streak,
        "longest_streak": progress.longest_streak,
        "total_words_learned": progress.total_words_learned,
        "total_vocabulary": total_vocab,
        "confirmed_vocabulary": confirmed,
        "total_sessions": total_sessions,
        "total_attempts": total_attempts,
        "accuracy_overall": accuracy,
        "last_practice_date": progress.last_practice_date,
    }
