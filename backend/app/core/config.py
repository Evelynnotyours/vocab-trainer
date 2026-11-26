import os
from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


def _default_database_url() -> str:
    # Vercel Functions only allow writable files under /tmp.
    if os.getenv("VERCEL"):
        return "sqlite:////tmp/kword.db"
    return "postgresql+psycopg://kword:kword@127.0.0.1:5432/kword"


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    # Database — PostgreSQL in production/dev; SQLite allowed for local/Vercel smoke.
    database_url: str = _default_database_url()

    cors_origins: str = (
        "http://localhost:5173,http://127.0.0.1:5173,https://*.vercel.app"
    )
    api_host: str = "127.0.0.1"
    api_port: int = 8000

    @property
    def cors_origin_list(self) -> list[str]:
        origins = [o.strip() for o in self.cors_origins.split(",") if o.strip()]
        # Same-origin Vercel rewrites don't need CORS, but previews may vary.
        if os.getenv("VERCEL") and "*" not in origins:
            origins.append("*")
        return origins


@lru_cache
def get_settings() -> Settings:
    return Settings()
