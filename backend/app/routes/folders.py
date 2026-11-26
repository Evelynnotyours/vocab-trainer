from __future__ import annotations

from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.folder import Folder
from app.models.vocabulary import Vocabulary
from app.schemas.db_folder import FolderCreate, FolderOut, FolderUpdate

router = APIRouter(prefix="/api/folders", tags=["folders"])


def _to_out(folder: Folder, word_count: int) -> FolderOut:
    return FolderOut(
        id=folder.id,
        name=folder.name,
        sort_order=folder.sort_order,
        word_count=word_count,
        created_at=folder.created_at,
        updated_at=folder.updated_at,
    )


@router.get("", response_model=list[FolderOut])
def list_folders(db: Session = Depends(get_db)) -> list[FolderOut]:
    folders = list(
        db.scalars(select(Folder).order_by(Folder.sort_order, Folder.created_at)).all()
    )
    counts = dict(
        db.execute(
            select(Vocabulary.folder_id, func.count())
            .where(Vocabulary.folder_id.is_not(None))
            .group_by(Vocabulary.folder_id)
        ).all()
    )
    return [_to_out(f, int(counts.get(f.id, 0))) for f in folders]


@router.post("", response_model=FolderOut, status_code=201)
def create_folder(payload: FolderCreate, db: Session = Depends(get_db)) -> FolderOut:
    max_order = db.scalar(select(func.max(Folder.sort_order))) or 0
    folder = Folder(name=payload.name, sort_order=max_order + 1)
    db.add(folder)
    db.commit()
    db.refresh(folder)
    return _to_out(folder, 0)


@router.put("/{folder_id}", response_model=FolderOut)
def update_folder(
    folder_id: UUID, payload: FolderUpdate, db: Session = Depends(get_db)
) -> FolderOut:
    folder = db.get(Folder, folder_id)
    if not folder:
        raise HTTPException(status_code=404, detail="Folder not found")

    data = payload.model_dump(exclude_unset=True)
    for key, value in data.items():
        setattr(folder, key, value)

    db.add(folder)
    db.commit()
    db.refresh(folder)
    count = db.scalar(
        select(func.count()).select_from(Vocabulary).where(Vocabulary.folder_id == folder.id)
    )
    return _to_out(folder, int(count or 0))


@router.delete("/{folder_id}", status_code=204)
def delete_folder(folder_id: UUID, db: Session = Depends(get_db)) -> None:
    folder = db.get(Folder, folder_id)
    if not folder:
        raise HTTPException(status_code=404, detail="Folder not found")
    # Words stay; FK ondelete SET NULL moves them to unfiled.
    db.delete(folder)
    db.commit()
