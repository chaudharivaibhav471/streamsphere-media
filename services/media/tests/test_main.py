from fastapi.testclient import TestClient
from app.main import app
client=TestClient(app)
def test_health(): assert client.get('/health').json()['status']=='ok'
def test_recommendation_fallback():
    r=client.post('/recommendations',json={'history':[],'catalog':[{'id':'1','genre':'Drama','popularity':2}]})
    assert r.status_code==200 and r.json()['strategy']=='popular-fallback'
def test_watch_summary():
    r=client.post('/analytics/watch-summary',json={'events':[{'seconds':10},{'seconds':20}]})
    assert r.json()['total_watch_seconds']==30
