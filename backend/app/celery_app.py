from celery import Celery

from app.config import get_settings

settings = get_settings()

broker_url = settings.redis_url if settings.redis_url else "memory://"
result_backend = settings.redis_url if settings.redis_url else "cache+memory://"

celery_app = Celery(
    "vagapulse",
    broker=broker_url,
    backend=result_backend,
    include=["app.tasks"],
)

celery_app.conf.update(
    task_always_eager=settings.is_celery_eager,
    task_eager_propagates=True,
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    timezone="UTC",
    enable_utc=True,
)
