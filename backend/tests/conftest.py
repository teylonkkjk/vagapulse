import os
import tempfile
from fastapi.testclient import TestClient
import pytest

# Configurar banco isolado antes de importar app
_tmp_db = tempfile.NamedTemporaryFile(suffix=".db", delete=False)
_tmp_db.close()
os.environ["DATABASE_URL"] = f"sqlite:///{_tmp_db.name}"
os.environ["CELERY_ALWAYS_EAGER"] = "true"
os.environ["SEED_DEMO"] = "true"

from app.database import Base, engine  # noqa: E402
from app.main import app  # noqa: E402


@pytest.fixture(scope="session", autouse=True)
def setup_test_database():
    Base.metadata.create_all(bind=engine)
    yield
    engine.dispose()
    if os.path.exists(_tmp_db.name):
        os.remove(_tmp_db.name)


@pytest.fixture()
def client():
    with TestClient(app) as test_client:
        yield test_client
