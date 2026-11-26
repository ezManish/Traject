# TRAJECT Frontend–Backend API Integration Contract

**Version**: `2.0.0` (`/api/v1`)  
**Protocols**: REST `HTTP/HTTPS` (`JSON`) + WebSocket (`ws://` / `wss://`)  
**Base URL**: Configured via `VITE_API_BASE_URL` (default `http://127.0.0.1:8000/api/v1`, proxied cleanly via Vite `/api` on port `3000`)

---

## 1. Authentication, Role Boundaries & Error Envelope

### Headers & Credentials
- **Analyst JWT**: `Authorization: Bearer <supabase_access_token>` verified by `SupabaseJWTVerifier` (`JWKS` or `HS256`). Trusted role resolves strictly from `app_metadata` or backend `NTRO_ANALYST_EMAILS`.
- **Internal Service Auth**: `X-Internal-Service-Key: <secret>` (used by trusted internal consumers such as the Telegram Bot worker).
- **WebSocket Auth (`/api/v1/ws/live`)**: Passes `?token=<jwt>` query param or `X-Internal-Service-Key` / `?service_key=` to authorize institutional alert event delivery.

### Standard Error Envelope (`ErrorEnvelope`)
All `4xx`/`5xx` HTTP errors return:
```json
{
  "error": {
    "code": "RESOURCE_NOT_FOUND",
    "message": "Narrative candidate 'narrative_999' not found.",
    "details": {
      "resource_type": "narrative",
      "identifier": "narrative_999"
    },
    "timestamp_utc": "2026-11-26T12:00:00.000000+00:00"
  }
}
```
Common status codes: `200 OK`, `400 Bad Request` (`INVALID_QUERY_PARAMETER`), `401 Unauthorized`, `403 Forbidden` (NTRO analyst clearance required), `404 Not Found` (`RESOURCE_NOT_FOUND`), `422 Unprocessable Entity`, `500 Internal Server Error`, `503 Service Unavailable`.

---

## 2. Public-Safe Endpoints (`/api/v1/public/*` & Core Readiness)

Zero sensitive channel IDs, raw message bodies, author handles, or coordination telemetry are exposed:

| Method & Path | Query Params | Response Model |
| :--- | :--- | :--- |
| `GET /api/v1/health` | — | `HealthResponse` (`status`, `version`, `artifacts_loaded`, `active_records_count`, `active_narratives_count`) |
| `GET /api/v1/public/trends` | `page`, `page_size` (`<=100`), `min_messages`, `sort_by`, `order` | `PublicTrendListResponse` (`data: PublicTrendSummary[]`, `meta: PaginationMeta`) |
| `GET /api/v1/public/trends/{topic_id}` | — | `PublicTrendDetailResponse` (high-level description, keywords, normalized `relative_volume`, `temporal_volume`) |
| `GET /api/v1/public/forecasting/emerging-trends` | `horizon_hours` (`24` \| `6`), `min_score`, `limit` | `PublicEmergingTrendsResponse` (`forecasts: PublicTrendForecast[]`) |

---

## 3. Trends, Topics & Forecasting Endpoints

| Method & Path | Query Params | Response Model |
| :--- | :--- | :--- |
| `GET /api/v1/trends` | `page`, `page_size`, `min_messages`, `sort_by`, `order` | `TrendListResponse` (`associated_narrative_ids` linked per trend) |
| `GET /api/v1/trends/{trend_id}` | — | `TrendDetailResponse` (keywords, entities, engagement, propagation, temporal features, linked narratives) |
| `GET /api/v1/trends/{trend_id}/graph` | — | `TrendGraphResponse` (origin channels, entities, promoted stories topology) |
| `GET /api/v1/trends/{trend_id}/sentiment` | `bucket_size` (`1h`, `6h`, `1d`) | `TrendSentimentResponse` |
| `GET /api/v1/topics` | `page`, `page_size`, `min_messages`, `sort_by`, `order` | `TopicListResponse` (compatibility & cluster browsing) |
| `GET /api/v1/topics/{topic_id}`<br>`/topics/{topic_id}/graph`<br>`/topics/{topic_id}/sentiment` | `bucket_size` | `TopicDetailResponse`, graph & sentiment aliases |
| `GET /api/v1/forecasting/emerging-trends` | `horizon_hours` (`24` \| `6`), `min_score`, `tier`, `limit` | `EmergingTrendsApiResponse` (`STRONG_EMERGENCE`, `MODERATE_EMERGENCE`, `EARLY_SIGNAL`, `LOW_MOMENTUM`) |
| `GET /api/v1/forecasting/status` | — | `ForecastingStatusResponse` (strategy `volume_velocity_hybrid`, version, cutoff & artifact freshness) |

---

## 4. Protected NTRO Analyst Endpoints (`Depends(require_ntro_analyst)`)

Requires verified `ntro_analyst` JWT or `X-Internal-Service-Key` (`401`/`403` otherwise):

| Method & Path | Query Params / Body | Response / Notes |
| :--- | :--- | :--- |
| `GET /api/v1/analytics` | — | `AnalyticsOverviewResponse` (`summary_counts`, `priority_distribution`, `sentiment_overview`, `pipeline_execution`) |
| `GET /api/v1/analytics/overview` | — | Alias for `/api/v1/analytics` |
| `GET /api/v1/narratives` | `page`, `page_size` (`<=1000`), `query`, `priority_tier`, `min_priority`, `has_coordination_signal`, `sort_by`, `order` | `NarrativeListResponse` (includes `viewpoint_stance`, `narrative_rank`, `is_dominant`, `sibling_narrative_ids`, `sub_scores`) |
| `GET /api/v1/narratives/{narrative_id}` | — | `NarrativeDetailResponse` (deep explainability rationale, excerpts, `origin_channels`, `broadcasting_channels`) |
| `GET /api/v1/narratives/{narrative_id}/sentiment` | `bucket_size` | Chronological sentiment bucket progression + profile |
| `GET /api/v1/messages` | `page`, `page_size`, `platform`, `has_media`, `is_forward`, `language`, `query`, `author_id`, `topic_id`, `sort_by`, `order` | `MessageListResponse` (paginated `CanonicalMessage` summaries) |
| `GET /api/v1/messages/{message_id:path}` | — | `MessageDetailResponse` (handles colons in `telegram:{chat_id}:{msg_id}`) |
| `POST /api/v1/messages/triage` | `TriageRequest` (`text`, optional `forward_origin`) | `TriageReportResponse` (language ID, sentiment polarity, matched narrative alignment, syndication check) |
| `GET /api/v1/pipeline/status` | — | Open provenance & stale analytics check (`analytics_current`, live counts) |
| `GET /api/v1/pipeline/metrics` | — | Protected stage latencies, throughput, Peak RSS & heap metrics |
| `GET /api/v1/temporal/status` | — | Open lineage tracking readiness |
| `GET /api/v1/temporal/snapshots`<br>`/temporal/narratives`<br>`/temporal/narratives/{lineage_id}`<br>`/temporal/narratives/by-narrative/{narrative_id}` | `page`, `page_size`, `state` | Protected snapshot inventory & persistent `NarrativeLineage` transitions |
| `GET /api/v1/stream/channels`<br>`POST /api/v1/stream/simulate` | JSON simulation payload | Protected source join statuses & synthetic alert broadcast trigger |

---

## 5. Real-Time WebSocket Stream (`WS /api/v1/ws/live`)

Managed client-side by `frontend/src/services/websocketService.ts` and `LiveStreamContext.tsx`:
- **Connection Handshake**: Sends recent buffered history filtered by connection role (`StreamingManager.get_recent_history(role)`).
- **Role Filtering**: `alert_triggered` and sensitive `message_ingested` events (`ntro_only=True`) are dispatched solely to authenticated `ntro_analyst` connections.
- **Heartbeat**: Supports JSON `ping` / `pong` keepalive frames and exponential-backoff automatic reconnects.
