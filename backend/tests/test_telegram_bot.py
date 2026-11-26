"""Unit and integration tests for the TRAJECT Telegram Bot package."""

from datetime import datetime, timezone
import pytest

from app.bot.config import BotSettings
from app.bot.services.alert_listener import WebSocketAlertListener


def test_bot_settings_is_configured_logic():
    """Verify BotSettings correctly distinguishes between valid, empty, and placeholder tokens."""
    unconfigured = BotSettings(
        bot_token="",
        alert_chat_id=None,
        backend_api_base_url="http://127.0.0.1:8000/api/v1",
        backend_ws_url="ws://127.0.0.1:8000/api/v1/ws/live",
        dashboard_web_url="http://localhost:3000",
        repo_root=None,
    )
    assert not unconfigured.is_configured

    configured = BotSettings(
        bot_token="123456789:ABCdefGhIJKlmNoPQRstuVWXyz",
        alert_chat_id="-1001234567890",
        backend_api_base_url="http://127.0.0.1:8000/api/v1",
        backend_ws_url="ws://127.0.0.1:8000/api/v1/ws/live",
        dashboard_web_url="http://localhost:3000",
        repo_root=None,
    )
    assert configured.is_configured
    assert "..." in repr(configured)
    assert "PQRstu" not in repr(configured)


def test_alert_message_formatter():
    """Verify WebSocketAlertListener formats real-time alerts into clean, high-impact HTML."""
    sample_alert = {
        "id": "alt-test-001",
        "narrative_id": "narrative_000005",
        "topic_id": "topic_002",
        "title": "High Velocity Forward Cascade",
        "claim": "Massive drone strikes reported near regional fuel distribution hub.",
        "severity": "critical",
        "priority_score": 0.812,
        "indicators": [
            "Rapid multi-channel forward cascade observed",
            "Views: 18,500 • Forwards: 42",
            "Domain: Geopolitics",
        ],
        "domains": ["geopolitics"],
        "detected_at": datetime.now(timezone.utc).isoformat(),
    }

    formatted = WebSocketAlertListener._format_alert_message(sample_alert)

    assert "🔴 [TRAJECT ALERT] CRITICAL SIGNAL" in formatted
    assert "High Velocity Forward Cascade" in formatted
    assert "0.812" in formatted
    assert "fuel distribution hub" in formatted
    assert "Rapid multi-channel forward cascade observed" in formatted

    markup = WebSocketAlertListener._build_alert_markup(sample_alert)
    assert len(markup.inline_keyboard) == 1
    assert len(markup.inline_keyboard[0]) == 2
    assert markup.inline_keyboard[0][0].text == "🖥️ Open Dashboard"
    assert markup.inline_keyboard[0][1].text == "📊 View Narrative"


def test_internal_service_key_auth_grants_ntro_access(monkeypatch, populated_repository):
    """Verify valid X-Internal-Service-Key authenticates as ntro_analyst and invalid key is rejected."""
    from fastapi.testclient import TestClient
    from app.core.config import get_settings
    from app.main import create_app
    from app.repositories.artifact_repository import get_artifact_repository

    settings = get_settings()
    monkeypatch.setattr(settings, "internal_service_key", "test-internal-bot-secret-123")

    app = create_app()
    app.dependency_overrides[get_artifact_repository] = lambda: populated_repository
    client = TestClient(app)

    # Without key or token -> 401
    resp_missing = client.get("/api/v1/analytics")
    assert resp_missing.status_code == 401

    # With wrong key -> 401
    resp_wrong = client.get(
        "/api/v1/analytics",
        headers={"X-Internal-Service-Key": "wrong-secret"},
    )
    assert resp_wrong.status_code == 401

    # With valid internal service key -> passes auth (200 or 503 if artifacts not loaded, never 401/403)
    resp_valid = client.get(
        "/api/v1/analytics",
        headers={"X-Internal-Service-Key": "test-internal-bot-secret-123"},
    )
    assert resp_valid.status_code not in (401, 403)


def test_backend_client_attaches_internal_service_key_header():
    """Verify BackendClient attaches X-Internal-Service-Key when configured."""
    from app.bot.services.backend_client import BackendClient

    settings = BotSettings(
        bot_token="123456789:ABCdefGhIJKlmNoPQRstuVWXyz",
        alert_chat_id=None,
        backend_api_base_url="http://127.0.0.1:8000/api/v1",
        backend_ws_url="ws://127.0.0.1:8000/api/v1/ws/live",
        dashboard_web_url="http://localhost:3000",
        repo_root=None,
        internal_service_key="bot-secret-xyz",
    )
    client = BackendClient(settings=settings)
    async_client = client._client()
    assert async_client.headers.get("X-Internal-Service-Key") == "bot-secret-xyz"
