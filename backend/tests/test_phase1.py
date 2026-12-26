"""
backend/tests/test_phase1.py — Phase 1 Test Suite
Verifies health probes, input validation, and concept extraction behavior.
"""

import pytest
from httpx import ASGITransport, AsyncClient
from app.config import settings
from app.main import app
from app.models.schemas import ConceptMap, HealthResponse


@pytest.fixture(autouse=True)
def disable_live_groq(monkeypatch):
    """Keep this suite deterministic and avoid external API calls or charges."""
    monkeypatch.setattr(settings, "GROQ_API_KEY", "")


@pytest.mark.asyncio
async def test_health_endpoints():
    """Verify that both /health and /api/health return 200 OK and match HealthResponse."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # Test /health
        res_health = await client.get("/health")
        assert res_health.status_code == 200
        data = res_health.json()
        assert data["status"] == "ok"
        assert "version" in data
        HealthResponse(**data)

        # Test /api/health
        res_api_health = await client.get("/api/health")
        assert res_api_health.status_code == 200
        assert res_api_health.json()["status"] == "ok"


@pytest.mark.asyncio
async def test_extract_empty_topic_fails():
    """Verify that empty topic submission returns HTTP 400 Bad Request."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        res = await client.post("/api/extract", json={"topic": ""})
        assert res.status_code == 400
        data = res.json()
        assert data["error"] == "validation_error"
        assert "empty" in data["detail"].lower()


@pytest.mark.asyncio
async def test_extract_whitespace_topic_fails():
    """Verify that whitespace-only topic submission returns HTTP 400 Bad Request."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        res = await client.post("/api/extract", json={"topic": "     "})
        assert res.status_code == 400
        data = res.json()
        assert data["error"] == "validation_error"


@pytest.mark.asyncio
async def test_extract_valid_topic():
    """
    Verify that submitting a valid topic produces a valid ConceptMap
    conforming strictly to API_CONTRACT.md (8-15 nodes, valid edge IDs).
    """
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        res = await client.post("/api/extract", json={"topic": "Quantum Computing"})
        assert res.status_code == 200
        data = res.json()

        # Validate with Pydantic ConceptMap schema
        cmap = ConceptMap(**data)
        assert cmap.topic == "Quantum Computing"
        assert 8 <= len(cmap.nodes) <= 15
        assert len(cmap.edges) >= 1

        # Check node IDs
        node_ids = {n.id for n in cmap.nodes}
        assert "node_1" in node_ids  # Rule: node_1 is root

        # Check edge integrity
        for edge in cmap.edges:
            assert edge.source in node_ids, f"Source {edge.source} not in nodes"
            assert edge.target in node_ids, f"Target {edge.target} not in nodes"
            assert len(edge.relationship.strip()) > 0


@pytest.mark.asyncio
@pytest.mark.parametrize(
    "payload",
    [
        {},
        {"topic": None},
        {"topic": 42},
        {"topic": ["Quantum Computing"]},
        {"topic": "x" * 201},
    ],
)
async def test_extract_invalid_topic(payload):
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.post("/api/extract", json=payload)

    assert response.status_code == 400
    assert response.json()["error"] == "validation_error"


@pytest.mark.asyncio
async def test_extract_max_length_topic_after_trimming():
    topic = "x" * 200
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.post("/api/extract", json={"topic": f"  {topic}  "})

    assert response.status_code == 200
    concept_map = ConceptMap(**response.json())
    assert concept_map.topic == topic.title()
    assert concept_map.nodes[0].label == topic.title()
    assert 8 <= len(concept_map.nodes) <= 15
