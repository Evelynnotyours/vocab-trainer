from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import get_settings
from app.database import init_db
from app.routes.folders import router as folders_router
from app.routes.learning import router as learning_router
from app.routes.progress import router as progress_router
from app.routes.vocabulary import router as vocabulary_router
from app.services.progress_service import get_or_create_progress
from app.database import SessionLocal

settings = get_settings()


@asynccontextmanager
async def lifespan(_app: FastAPI):
    init_db()
    db = SessionLocal()
    try:
        get_or_create_progress(db)
    finally:
        db.close()
    yield


app = FastAPI(
    title="K-Word API",
    version="0.2.0",
    description="Single-user K-Word API with PostgreSQL persistence.",
    lifespan=lifespan,
)

_cors_origins = settings.cors_origin_list
_allow_all = "*" in _cors_origins
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"] if _allow_all else _cors_origins,
    allow_credentials=not _allow_all,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(folders_router)
app.include_router(vocabulary_router)
app.include_router(learning_router)
app.include_router(progress_router)


@app.get("/")
def root() -> dict[str, str]:
    return {"service": "k-word-api", "docs": "/docs", "auth": "none"}
