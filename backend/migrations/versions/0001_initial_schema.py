"""initial schema

Revision ID: 0001_initial
Revises:
Create Date: 2026-03-24

"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "0001_initial"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "vocabulary",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("korean", sa.String(length=120), nullable=False),
        sa.Column("romanization", sa.String(length=160), nullable=False),
        sa.Column("english_meaning", sa.String(length=200), nullable=False),
        sa.Column("myanmar_meaning", sa.String(length=200), nullable=False),
        sa.Column("part_of_speech", sa.String(length=80), nullable=True),
        sa.Column("category", sa.String(length=80), nullable=False),
        sa.Column("difficulty", sa.String(length=40), nullable=False),
        sa.Column("example_sentence", sa.Text(), nullable=True),
        sa.Column("example_translation", sa.Text(), nullable=True),
        sa.Column("example_my", sa.Text(), nullable=True),
        sa.Column("notes", sa.Text(), nullable=True),
        sa.Column("accepted_answers", sa.JSON(), nullable=True),
        sa.Column("ai_assisted", sa.Boolean(), nullable=False),
        sa.Column("is_confirmed", sa.Boolean(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("CURRENT_TIMESTAMP"), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("CURRENT_TIMESTAMP"), nullable=False),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_vocabulary_korean", "vocabulary", ["korean"])
    op.create_index("ix_vocabulary_english", "vocabulary", ["english_meaning"])
    op.create_index("ix_vocabulary_confirmed", "vocabulary", ["is_confirmed"])
    op.create_index("ix_vocabulary_category", "vocabulary", ["category"])

    op.create_table(
        "learning_sessions",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("total_questions", sa.Integer(), nullable=False),
        sa.Column("correct_answers", sa.Integer(), nullable=False),
        sa.Column("incorrect_answers", sa.Integer(), nullable=False),
        sa.Column("xp_earned", sa.Integer(), nullable=False),
        sa.Column("accuracy", sa.Float(), nullable=False),
        sa.Column("duration", sa.Integer(), nullable=False),
        sa.Column("mode", sa.String(length=40), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("CURRENT_TIMESTAMP"), nullable=False),
        sa.PrimaryKeyConstraint("id"),
    )

    op.create_table(
        "user_progress",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("total_xp", sa.Integer(), nullable=False),
        sa.Column("current_streak", sa.Integer(), nullable=False),
        sa.Column("longest_streak", sa.Integer(), nullable=False),
        sa.Column("total_words_learned", sa.Integer(), nullable=False),
        sa.Column("last_practice_date", sa.DateTime(timezone=True), nullable=True),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("CURRENT_TIMESTAMP"), nullable=False),
        sa.PrimaryKeyConstraint("id"),
    )

    op.create_table(
        "question_attempts",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("vocabulary_id", sa.Uuid(), nullable=False),
        sa.Column("learning_session_id", sa.Uuid(), nullable=True),
        sa.Column("submitted_answer", sa.String(length=200), nullable=False),
        sa.Column("correct_answer", sa.String(length=200), nullable=False),
        sa.Column("is_correct", sa.Boolean(), nullable=False),
        sa.Column("attempts", sa.Integer(), nullable=False),
        sa.Column("time_taken_ms", sa.Integer(), nullable=False),
        sa.Column("xp_awarded", sa.Integer(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("CURRENT_TIMESTAMP"), nullable=False),
        sa.ForeignKeyConstraint(["learning_session_id"], ["learning_sessions.id"], ondelete="SET NULL"),
        sa.ForeignKeyConstraint(["vocabulary_id"], ["vocabulary.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_attempts_vocab", "question_attempts", ["vocabulary_id"])
    op.create_index("ix_attempts_session", "question_attempts", ["learning_session_id"])
    op.create_index("ix_attempts_correct", "question_attempts", ["is_correct"])

    op.create_table(
        "review_schedule",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("vocabulary_id", sa.Uuid(), nullable=False),
        sa.Column("next_review_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("review_interval", sa.Integer(), nullable=False),
        sa.Column("difficulty_score", sa.Float(), nullable=False),
        sa.Column("last_reviewed_at", sa.DateTime(timezone=True), nullable=True),
        sa.ForeignKeyConstraint(["vocabulary_id"], ["vocabulary.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("vocabulary_id"),
    )
    op.create_index("ix_review_next", "review_schedule", ["next_review_at"])


def downgrade() -> None:
    op.drop_index("ix_review_next", table_name="review_schedule")
    op.drop_table("review_schedule")
    op.drop_index("ix_attempts_correct", table_name="question_attempts")
    op.drop_index("ix_attempts_session", table_name="question_attempts")
    op.drop_index("ix_attempts_vocab", table_name="question_attempts")
    op.drop_table("question_attempts")
    op.drop_table("user_progress")
    op.drop_table("learning_sessions")
    op.drop_index("ix_vocabulary_category", table_name="vocabulary")
    op.drop_index("ix_vocabulary_confirmed", table_name="vocabulary")
    op.drop_index("ix_vocabulary_english", table_name="vocabulary")
    op.drop_index("ix_vocabulary_korean", table_name="vocabulary")
    op.drop_table("vocabulary")
