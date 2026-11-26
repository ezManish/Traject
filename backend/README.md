# TRAJECT Backend & Data Intelligence Engine

<div align="center">

[![Python Version](https://img.shields.io/badge/Python-3.11+-3776AB?style=for-the-badge&logo=python&logoColor=white)](pyproject.toml)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.110+-009688?style=for-the-badge&logo=fastapi&logoColor=white)](app/main.py)
[![Telethon](https://img.shields.io/badge/Telethon-MTProto%201.36+-2CA5E0?style=for-the-badge&logo=telegram&logoColor=white)](app/collectors/telegram/)
[![PyArrow](https://img.shields.io/badge/Storage-Apache%20Parquet%2015+-502D79?style=for-the-badge&logo=apache-parquet&logoColor=white)](app/storage/)
[![SQLite Cache](https://img.shields.io/badge/Inference_Cache-SQLite%203-003B57?style=for-the-badge&logo=sqlite&logoColor=white)](app/ml/pipeline/cache.py)
[![Aiogram](https://img.shields.io/badge/Telegram_Bot-Aiogram%203.x-26A5E4?style=for-the-badge&logo=telegram&logoColor=white)](app/bot/)
[![Pytest](https://img.shields.io/badge/Tests-424%20Offline%20Tests-059669?style=for-the-badge&logo=pytest&logoColor=white)](tests/)
[![License](https://img.shields.io/badge/License-MIT-gray?style=for-the-badge)](pyproject.toml)

**Core Python backend: ingestion collectors, canonical normalization, Snappy Parquet storage, deterministic ML pipelines, forecasting, WebSocket streaming, RBAC APIs, and the operational Telegram Bot for TRAJECT.**  
*Smart India Hackathon (SIH) 2026 — Problem Statement 26152 (NTRO)*

</div>

---

## 1. Architectural Principles

1. **Single Canonical Contract**: All ingestion sources (`telegram`, `discord`, `threads`, and future `x`) normalize into the 27-field `CanonicalMessage` (`app/schemas/canonical_message.py`) before storage or ML execution.
2. **Immutable Raw Ground Truth**: Wire payloads are persisted append-only under `data/raw/`, referenced via `raw_reference` (`filename.jsonl:line_number`), and replayable 100% offline via `app/replay/`.
3. **Zero ML on Read Paths**: REST handlers under `/api/v1` query thread-safe in-memory `ArtifactRepository` and `ForecastArtifactRepository` indices backed by immutable JSON artifacts (`mtime`-cached).
4. **Deterministic, Explainable Scoring**: Priority Signal Scoring, viewpoint branching, temporal lineage, and emerging trend forecasting rely on bounded mathematical formulations rather than black-box generative prompts.
5. **Cryptographic RBAC Segregation**: Institutional routes enforce Supabase JWT verification (`RS256`/`ES256` JWKS or `HS256`) or constant-time `X-Internal-Service-Key`, ignoring client-controlled `user_metadata`.

---

## 2. Canonical Message Contract

```text
Telegram MTProto ──→ TelegramNormalizer ──┐
Discord Bot REST ──→ DiscordNormalizer  ──┼──→ CanonicalMessage ──→ Snappy Parquet ──→ ML & Forecasting
Meta Threads API ──→ ThreadsNormalizer  ──┘    (Pydantic v2)
```

- **`canonical_id`**: Chat-scoped identifier (`telegram:{chat_id}:{native_id}` or `{platform}:{native_id}`) preventing cross-channel ID collisions.
- **Temporal Strictness**: `published_at` and `collected_at` require timezone-aware UTC datetimes and normalize to microsecond UTC in `CANONICAL_MESSAGE_ARROW_SCHEMA`.
- **Full Field Coverage**: Includes `author_id`, `author_username`, `author_type`, `channel_title`, `subscriber_count`, `text_content`, `language`, `media_types`, `has_media`, `is_forward`, `is_repost`, `origin_source_id`, `reply_to_id`, `thread_id`, `views_count`, `forwards_count`, `replies_count`, `reactions`, `urls`, `hashtags`, `mentions`, and `raw_reference`.

---

## 3. Setup & Environment

```powershell
# From backend/ directory:
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install --upgrade pip
pip install -e ".[dev,test]"

# Configure unified root .env (from repository root):
Copy-Item ..\.env.example ..\.env
```

`app/core/config.py` discovers the repository root automatically and loads `../.env` with `override=False` so OS environment variables take precedence. Offline tests and API serving using precomputed artifacts run without Telegram or Supabase credentials.

---

## 4. Multi-Platform Ingestion, Replay & Storage

### Telegram Collector (`70` Sources / `9` Domains)
Configured in `backend/config/telegram_sources.json` (`v1.1.0`) and `telegram_collection.json`:
```powershell
# Single-channel bounded collection:
python -m app.collectors.telegram.collector --channel "@warmonitors" --limit 50

# Incremental watermark-aware batch collection & manifest update:
python scripts/run_incremental_collection.py
```

### Discord & Meta Threads Collectors
```powershell
# Discord Bot REST collector (requires DISCORD_BOT_TOKEN):
python -m app.collectors.discord.collector --channel <channel_id> --limit 50
python -m app.collectors.discord.collector --guild <guild_id> --limit 50

# Meta Threads collector (requires THREADS_ACCESS_TOKEN):
python -m app.collectors.threads.collector --user me --limit 50
python -m app.collectors.threads.collector --query "cybersecurity" --limit 50
```

### 100% Offline Replay & Columnar Parquet Persistence
```powershell
# Offline JSONL replayers:
python -m app.replay.telegram_jsonl --input ../data/raw/telegram
python -m app.replay.discord_jsonl --input ../data/raw/discord
python -m app.replay.threads_jsonl --input ../data/raw/threads

# Build deduplicated Snappy Parquet + .quality.json audit report:
python -m app.storage.parquet --input ../data/raw/telegram --output ../data/processed/telegram/telegram_messages.parquet --overwrite
```
- `app/quality/validation.py` enforces temporal order (`collected_at >= published_at`), valid `canonical_id` and `platform`, non-negative counts, and first-occurrence-wins deduplication.
- `app/storage/engagement_observations.py` persists longitudinal view/forward deltas in `telegram_engagement_observations.parquet`.

---

## 5. ML, Multi-Perspective Viewpoints & Forecasting

### Deterministic Pipeline (`app/ml/`)
1. **4A/4B Dataset & Language ID**: Filters media-only empty posts (`app/ml/dataset.py`), applies social-safe NFC hygiene (`normalization.py`), and runs `langdetect` seeded with `DetectorFactory.seed = 0` (`language.py`).
2. **4C/4D Sentiment Inference**: Dynamically routes `cardiffnlp/twitter-roberta-base-sentiment-latest` (English) and `cardiffnlp/twitter-xlm-roberta-base-sentiment` (multilingual) (`app/ml/sentiment/`). Uncomputed sentiment stays explicitly unavailable (`is_available=False`).
3. **4E Semantic Clustering**: Encodes normalized posts into 384-dimensional unit vectors with `sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2`, discovers clusters via **HDBSCAN** (`min_cluster_size=2`, `min_samples=1`, `metric="euclidean"`, `cluster_selection_method="eom"`), and extracts c-TF-IDF keywords (`app/ml/topics/`).
4. **4F Contextual Feature Enrichment**: Computes entities, engagement ratios, emoji polarity, forward cascades, uncredited syndication (`cosine >= 0.92`), and Goh-Barabási burstiness $B = \frac{\sigma - \mu}{\sigma + \mu}$ (`app/ml/features/`).
5. **Milestone 7 + 4G Viewpoint Branching & Priority Scoring**:
   - `viewpoints.py` separates each trend into up to 4 corroborated narrative angles (`supportive`, `critical`, `skeptical`, `informational` across channel communities) weighted by log-damped evidence strength ($0.40 S_{\text{msg}} + 0.25 S_{\text{source}} + 0.20 S_{\text{rx}} + 0.15 S_{\text{views}}$), expanding the active Telegram corpus (`10,444+` messages) from **331 Trends** into **712 Narratives**.
   - `scoring.py` preserves the frozen 4G Priority Signal Score ($S \in [0, 1]$):
     $$S = 0.30 \cdot S_{\text{spread}} + 0.30 \cdot S_{\text{coordination}} + 0.20 \cdot S_{\text{reach}} + 0.20 \cdot S_{\text{friction}}$$
6. **4H Orchestrator & SQLite Cache**: `ModelLifecycleManager` caches weights per process and `InferenceCache` indexes embeddings/sentiment by SHA-256 keys (`ml_inference_cache.db`).

```powershell
# Run end-to-end pipeline over Parquet and write analytics artifact:
python -m app.ml.pipeline.orchestrator --parquet ../data/processed/telegram/telegram_messages.parquet --output ../data/processed/telegram/telegram-analytics-artifact.json --overwrite

# Synthetic fixture smoke test & CPU batch benchmark:
python -m app.ml.pipeline.orchestrator --fixture tests/fixtures/features/synthetic_enrichment_fixture.jsonl
python -m app.ml.pipeline.benchmark
```

### Temporal Lineage (6E/6F) & Emerging Trend Forecasting (8A–8E)
- **Lineage (`app/temporal/`)**: Matches clusters across snapshots via $0.50 J_{\text{msgs}} + 0.25 J_{\text{chans}} + 0.25 J_{\text{lex}}$, tracking `NEW`, `PERSISTING`, `WEAKENING`, `DISAPPEARED`, and `REAPPEARED` transitions in `data/temporal/lineage/`.
- **Forecasting (`app/ml/forecasting/`, `app/temporal/kinetics.py`)**: Evaluates strict cutoff-safe 24h/6h kinetics using the frozen 50/50 **Volume + Velocity Hybrid** (`8D.1_production_freeze`, validated via 6-cutoff walk-forward backtest: `ROC-AUC 0.7171`, `P@10 0.8000`) with `ForecastTier` (`STRONG_EMERGENCE`, `MODERATE_EMERGENCE`, `EARLY_SIGNAL`, `LOW_MOMENTUM`), `TrajectoryPhase`, and `ConfidenceTier`.

```powershell
python scripts/generate_analytics_snapshot.py
python scripts/update_temporal_lineage.py
python scripts/run_milestone_8c_backtest.py
python scripts/run_milestone_8d_forecast.py
```

---

## 6. Real-Time Streaming, Telegram Bot & FastAPI Serving

### Launch API Server
```powershell
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```
- On startup (`lifespan`), FastAPI initializes `ArtifactRepository`, `ForecastArtifactRepository`, and `LiveCollectorService` (Telethon `@events.NewMessage` + 5–8s jitter auto-join across enabled sources).
- Interactive API docs: `http://127.0.0.1:8000/docs`.

### Launch Standalone Telegram Bot (`app/bot/`)
```powershell
python -m app.bot.main
```
Powered by **Aiogram 3.x** as a separate process isolated from Uvicorn `--reload`. Subscribes to `/api/v1/ws/live` for alert pushes and sends `X-Internal-Service-Key` to authenticated REST endpoints:
- **Commands (`app/bot/handlers/commands.py`)**: `/start`, `/help`, `/status`, `/narratives [tier]`, `/trends`, `/forecast`, `/channels`, `/search <query>`
- **Forward-to-Triage (`app/bot/handlers/triage.py`)**: Forwarding any social post or sending free text invokes `POST /api/v1/messages/triage` for language ID, sentiment, narrative centroid matching, and syndication detection.

### FastAPI Endpoints & RBAC Guards (`/api/v1`)
All error responses conform to `ErrorEnvelope`. Authentication in `app/api/deps.py` + `app/core/auth.py` validates Supabase JWTs (`JWKS` or `SUPABASE_JWT_SECRET`, checking `app_metadata` + `NTRO_ANALYST_EMAILS`) or `X-Internal-Service-Key`:

| Method | Endpoint | Guard / Scope | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/health` | Open | Operational readiness & loaded artifact counts |
| `GET` | `/api/v1/public/trends`, `/public/trends/{topic_id}`, `/public/forecasting/emerging-trends` | Sanitized Public | Public-safe summaries stripping internal IDs, posts, and kinetics |
| `GET` | `/api/v1/trends`, `/trends/{id}`, `/trends/{id}/graph`, `/trends/{id}/sentiment` | Open / Compatibility | Trend catalog, topology graph, and RoBERTa sentiment series |
| `GET` | `/api/v1/topics`, `/topics/{id}`, `/topics/{id}/graph`, `/topics/{id}/sentiment` | Open / Compatibility | Semantic HDBSCAN topic clusters & compatibility graph/sentiment aliases |
| `GET` | `/api/v1/forecasting/emerging-trends`, `/forecasting/status` | Open | Ranked 24h/6h predictive emergence forecasts & provenance |
| `GET` | `/api/v1/analytics`, `/analytics/overview` | `require_ntro_analyst` | Full corpus KPIs, priority tiers, sentiment & pipeline summary |
| `GET` | `/api/v1/narratives`, `/narratives/{id}`, `/narratives/{id}/sentiment` | `require_ntro_analyst` | Prioritized multi-perspective narratives, sub-scores & siblings |
| `GET` / `POST` | `/api/v1/messages`, `/messages/{id}`, `POST /messages/triage` | `require_ntro_analyst` | Paginated canonical message search, detail lookup & live triage |
| `GET` | `/api/v1/pipeline/status`, `/pipeline/metrics` | `/metrics`: `require_ntro_analyst` | Pipeline lifecycle provenance & latency/memory telemetry |
| `GET` | `/api/v1/temporal/status`, `/snapshots`, `/narratives*` | Snapshots/Lineages: `require_ntro_analyst` | Snapshot freshness, persistent lineage states & transition events |
| `WS` / `GET` / `POST` | `WS /api/v1/ws/live`, `GET /stream/channels`, `POST /stream/simulate` | `WS`: role-gated via `?token` / service key; REST: `require_ntro_analyst` | Bidirectional real-time stream, monitored source status & simulation |

---

## 7. Automated Offline Test Suite (`424` Tests Across `54` Files)

Verify test discovery and run offline checks with zero network calls:
```powershell
.\.venv\Scripts\python.exe -m pytest --collect-only -q   # 424 tests collected
.\.venv\Scripts\python.exe -m pytest -q
```
Includes suites covering schemas (`test_schemas.py`), config (`test_config.py`), Telegram/Discord/Threads collectors/normalizers/replayers, Parquet & quality (`test_parquet_storage.py`, `test_data_quality.py`), ML stages (`test_ml_*.py`, `test_topics.py`, `test_topic_features.py`, `test_narratives.py`, `test_narrative_viewpoints.py`, `test_narrative_identity.py`, `test_trend_identity.py`), temporal lineage & kinetics (`test_temporal_lineage.py`, `test_6f_temporal_evolution.py`, `test_topic_kinetics.py`), forecasting (`test_forecasting_*.py`), FastAPI & WebSocket (`test_api_*.py`, `test_websocket_stream.py`, `test_live_websocket.py`), Aiogram Bot (`test_telegram_bot.py`), JWT RBAC (`test_backend_auth_9b.py`), and data segregation (`test_data_segregation_9c.py`).
