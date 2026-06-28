
from fastapi.testclient import TestClient
from app.main import app
client = TestClient(app)

def test_release_status():
    r = client.get('/release/status')
    assert r.status_code == 200
    assert r.json()['version'] == '1.0.0-rc.1'
    assert r.json()['ready'] is True
