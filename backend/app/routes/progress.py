from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas.learning import ProgressOut, ProgressStatistics
from app.services.progress_service import build_statistics, get_or_create_progress

router = APIRouter(prefix="/api/progress", tags=["progress"])


@router.get("", response_model=ProgressOut)
def get_progress(db: Session = Depends(get_db)) -> ProgressOut:
    progress = get_or_create_progress(db)
    return ProgressOut.model_validate(progress)


@router.get("/statistics", response_model=ProgressStatistics)
def get_statistics(db: Session = Depends(get_db)) -> ProgressStatistics:
    return ProgressStatistics(**build_statistics(db))
