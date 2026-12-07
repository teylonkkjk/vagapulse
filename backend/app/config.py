from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    app_name: str = "VagaPulse API"
    app_version: str = "1.0.0"
    database_url: str = "sqlite:///./vagapulse.db"
    redis_url: str = ""
    celery_always_eager: bool | None = None
    jwt_secret: str = "vagapulse-dev-secret-change-in-production"
    jwt_algorithm: str = "HS256"
    jwt_expire_minutes: int = 1440
    cors_origins: str = "http://localhost:3000,http://127.0.0.1:3000"
    seed_demo: bool = True

    @property
    def is_celery_eager(self) -> bool:
        if self.celery_always_eager is not None:
            return self.celery_always_eager
        return not bool(self.redis_url.strip())

    @property
    def cors_origin_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
