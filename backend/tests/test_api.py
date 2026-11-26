from __future__ import annotations

import os
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

# Use isolated sqlite DB for tests before app import.
TEST_DB = Path(__file__).resolve().parent / "test_kword.db"
if TEST_DB.exists():
    TEST_DB.unlink()
os.environ["DATABASE_URL"] = f"sqlite:///{TEST_DB.as_posix()}"

from app.core.config import get_settings  # noqa: E402
from app.database import Base, SessionLocal, engine, init_db  # noqa: E402
from app.main import app  # noqa: E402

get_settings.cache_clear()


@pytest.fixture(autouse=True)
def _reset_db():
    Base.metadata.drop_all(bind=engine)
    init_db()
    db = SessionLocal()
    try:
        from app.services.progress_service import get_or_create_progress

        get_or_create_progress(db)
    finally:
        db.close()
    yield


client = TestClient(app)


def test_opens_without_auth():
    res = client.get("/")
    assert res.status_code == 200
    assert res.json()["auth"] == "none"


def test_vocabulary_crud_and_persistence():
    create = client.post(
        "/api/vocabulary",
        json={
            "english_meaning": "Beautiful",
            "myanmar_meaning": "လှပသော",
            "korean": "아름다운",
            "romanization": "areumdaun",
            "category": "Emotions",
            "difficulty": "beginner",
            "is_confirmed": True,
        },
    )
    assert create.status_code == 201
    vocab_id = create.json()["id"]

    listed = client.get("/api/vocabulary")
    assert listed.status_code == 200
    assert len(listed.json()) == 1

    updated = client.put(
        f"/api/vocabulary/{vocab_id}",
        json={"english_meaning": "Beautiful", "korean": "아름다운", "difficulty": "intermediate"},
    )
    assert updated.status_code == 200
    assert updated.json()["difficulty"] == "intermediate"

    # "Restart" simulation: new query still returns data
    again = client.get(f"/api/vocabulary/{vocab_id}")
    assert again.status_code == 200
    assert again.json()["korean"] == "아름다운"

    deleted = client.delete(f"/api/vocabulary/{vocab_id}")
    assert deleted.status_code == 204
    assert client.get("/api/vocabulary").json() == []


def test_learning_session_and_progress():
    vocab = client.post(
        "/api/vocabulary",
        json={
            "english_meaning": "Hello",
            "myanmar_meaning": "မင်္ဂလာပါ",
            "korean": "안녕하세요",
            "category": "Greetings",
            "difficulty": "beginner",
            "is_confirmed": True,
        },
    ).json()

    session = client.post(
        "/api/learning/sessions",
        json={
            "total_questions": 1,
            "correct_answers": 1,
            "incorrect_answers": 0,
            "xp_earned": 10,
            "accuracy": 100,
            "duration": 1200,
            "mode": "all",
            "attempts": [
                {
                    "vocabulary_id": vocab["id"],
                    "submitted_answer": "안녕하세요",
                    "correct_answer": "안녕하세요",
                    "is_correct": True,
                    "attempts": 1,
                    "time_taken_ms": 1200,
                    "xp_awarded": 10,
                }
            ],
        },
    )
    assert session.status_code == 201

    progress = client.get("/api/progress")
    assert progress.status_code == 200
    assert progress.json()["total_xp"] == 10

    review = client.get("/api/learning/review")
    assert review.status_code == 200
    assert len(review.json()) == 1


def test_folders_and_vocab_assignment():
    folder = client.post("/api/folders", json={"name": "Travel"}).json()
    assert folder["name"] == "Travel"
    assert folder["word_count"] == 0

    create = client.post(
        "/api/vocabulary",
        json={
            "english_meaning": "Airport",
            "myanmar_meaning": "လေဆိပ်",
            "korean": "공항",
            "category": "Daily Life",
            "difficulty": "beginner",
            "folder_id": folder["id"],
            "is_confirmed": True,
        },
    )
    assert create.status_code == 201
    assert create.json()["folder_id"] == folder["id"]

    listed = client.get("/api/folders").json()
    assert listed[0]["word_count"] == 1

    in_folder = client.get(f"/api/vocabulary?folder_id={folder['id']}").json()
    assert len(in_folder) == 1

    client.delete(f"/api/folders/{folder['id']}")
    again = client.get(f"/api/vocabulary/{create.json()['id']}").json()
    assert again["folder_id"] is None


def test_import_skips_duplicates():
    payload = {
        "english_meaning": "Water",
        "myanmar_meaning": "ရေ",
        "korean": "물",
        "category": "Daily Life",
        "difficulty": "beginner",
        "is_confirmed": True,
    }
    assert client.post("/api/vocabulary", json=payload).status_code == 201
    imported = client.post(
        "/api/vocabulary/import",
        json={"items": [payload, payload], "source": "localStorage"},
    )
    assert imported.status_code == 200
    body = imported.json()
    assert body["imported"] == 0
    assert body["skipped"] == 2
