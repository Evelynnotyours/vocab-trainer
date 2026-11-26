"""add folders and vocabulary.folder_id

Revision ID: 0002_folders
Revises: 0001_initial
Create Date: 2026-03-25

"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "0002_folders"
down_revision: Union[str, None] = "0001_initial"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "folders",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("name", sa.String(length=120), nullable=False),
        sa.Column("sort_order", sa.Integer(), nullable=False),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("CURRENT_TIMESTAMP"),
            nullable=False,
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("CURRENT_TIMESTAMP"),
            nullable=False,
        ),
        sa.PrimaryKeyConstraint("id"),
    )
    op.add_column("vocabulary", sa.Column("folder_id", sa.Uuid(), nullable=True))
    op.create_index("ix_vocabulary_folder", "vocabulary", ["folder_id"])
    op.create_foreign_key(
        "fk_vocabulary_folder_id",
        "vocabulary",
        "folders",
        ["folder_id"],
        ["id"],
        ondelete="SET NULL",
    )


def downgrade() -> None:
    op.drop_constraint("fk_vocabulary_folder_id", "vocabulary", type_="foreignkey")
    op.drop_index("ix_vocabulary_folder", table_name="vocabulary")
    op.drop_column("vocabulary", "folder_id")
    op.drop_table("folders")
