import pytest
from fastapi.testclient import TestClient
from backend.main import app
from backend.utils.security import create_access_token

from unittest.mock import patch

@pytest.fixture(scope="module")
def client():
    # Patch create_all to avoid DB connection error during startup
    with patch('backend.database.Base.metadata.create_all'):
        with TestClient(app) as c:
            yield c

@pytest.fixture(scope="module")
def admin_token():
    # Create a dummy admin token for testing protected routes
    return create_access_token(data={"sub": "admin"}, expires_delta=None)

@pytest.fixture(scope="module")
def normal_user_token():
    # Create a dummy user token
    return create_access_token(data={"sub": "user"}, expires_delta=None)
