from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import redis
from sqlalchemy import text

from app.config import get_settings
from app.database import Base, SessionLocal, engine
from app.routers import analytics, auth, jobs, resumes
from app.services.seed import ensure_demo_user

settings = get_settings()


@asynccontextmanager
async def lifespan(_: FastAPI):
    Base.metadata.create_all(bind=engine)
    if settings.seed_demo:
        db = SessionLocal()
        try:
            ensure_demo_user(db)
        finally:
            db.close()
    yield


app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    description="Job Tracker & Analisador de Aderência Currículo vs. Vagas",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(resumes.router)
app.include_router(jobs.router)
app.include_router(analytics.router)


@app.get("/health", tags=["health"])
def health_check():
    db_status = "ok"
    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
    except Exception:
        db_status = "error"

    redis_status = "eager_mode"
    if settings.redis_url and not settings.is_celery_eager:
        try:
            client = redis.Redis.from_url(settings.redis_url, socket_connect_timeout=1)
            client.ping()
            redis_status = "ok"
        except Exception:
            redis_status = "unavailable"

    db_backend = "sqlite" if settings.database_url.startswith("sqlite") else "postgresql"
    return {
        "status": "ok" if db_status == "ok" else "degraded",
        "version": settings.app_version,
        "database": {"backend": db_backend, "status": db_status},
        "celery": {"eager": settings.is_celery_eager, "redis": redis_status},
    }
