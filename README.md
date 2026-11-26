# TRAJECT

> **Social Media Analytics, Multi-Perspective Narrative Intelligence & Emerging Trend Forecasting Platform**  
> Built for **Smart India Hackathon (SIH) 2026** — **Problem Statement 26152 (National Technical Research Organisation — NTRO)**

---

## 1. Project Overview & Original Intent

**TRAJECT** (originally codenamed **TESSERA**) is an end-to-end, deterministic, explainable social intelligence platform engineered to ingest, normalize, analyze, forecast, and monitor public information cascades across communications networks.

Designed around **auditable, mathematically grounded NLP rather than opaque LLM guesswork**, TRAJECT addresses three operational bottlenecks in large-scale OSINT analysis:
1. **Cross-Channel Noise & Mutation:** Identical or paraphrased claims spread across dozens of channels without explicit attribution.
2. **Explainability & Attribution Discipline:** Priority rankings expose every mathematical sub-component (`Spread`, `Potential Coordination`, `Observed Reach`, `Friction`) and raw message provenance (`canonical_id`, `raw_reference`) rather than claiming unverified "bot consensus" or black-box risk labels.
3. **Temporal & Multi-Perspective Awareness:** Conversations are separated cleanly into **Trends** (*what* is being discussed) and **$1..N$ Narratives** (*distinct viewpoints and community angles* within each trend), tracked across snapshots (`lineage_id`) and forecasted over forward 24h/6h windows.

### Scope & Capability Matrix

| Horizon | Capabilities |
| :--- | :--- |
| **Implemented & Operational (Milestones 1–9G)** | • **Multi-Platform Canonical Ingestion**: Python ingestion framework normalizing payloads into a strict **27-field `CanonicalMessage`** Pydantic v2 contract with UTC microsecond enforcement and chat-scoped IDs (`telegram:{chat_id}:{native_id}`).<br>• **Collectors & Offline Replay**: Telethon MTProto collector (`app/collectors/telegram/`) configured across **70 enabled sources in 9 domains** (`telegram_sources.json` `v1.1.0`), plus **Discord** (`app/collectors/discord/`) and **Meta Threads** (`app/collectors/threads/`) collectors, normalizers, and 100% offline JSONL replay engines (`app/replay/`).<br>• **Durable Lakehouse & Quality Gates**: Snappy-compressed **Apache Parquet** persistence (`app/storage/parquet.py` + `engagement_observations.py`), 4-gate schema validation, and first-occurrence-wins deduplication generating `.quality.json` audit reports.<br>• **Deterministic ML Pipeline (`4A–4H`)**: Seeded language detection (`langdetect` seed `0`), social-safe NFC normalization, `paraphrase-multilingual-MiniLM-L12-v2` (384d) embeddings, HDBSCAN density clustering + c-TF-IDF keywords, RoBERTa/XLM-RoBERTa sentiment inference with thread-safe SQLite caching (`ml_inference_cache.db`), and **4G Composite Priority Scoring** ($S \in [0, 1]$).<br>• **Multi-Perspective Viewpoint Intelligence (Milestone 7)**: Separates `1 Trend -> 1..N Narratives` (`viewpoints.py`, `identity.py`), resolving **`331` semantic trends into `712` stance/community-aware narratives** over `10,444+` processed Telegram records.<br>• **Temporal Lineage & Forecasting (`6E–6F`, `8A–8E`)**: Cross-snapshot bipartite Jaccard lineage tracking (`NEW`, `PERSISTING`, `WEAKENING`, `EVOLVING`, `RESURFACING`) and causal **24h/6h Emerging Trend Forecasting** (`volume_velocity_hybrid` validated via 6-cutoff walk-forward backtest: `ROC-AUC 0.7171`, `P@10 0.8000`).<br>• **FastAPI Serving & Real-Time WebSockets (`5A`, `7A`)**: **11 typed `/api/v1` router modules** with sub-millisecond in-memory artifact caching, live Telethon `@events.NewMessage` streaming, staggered channel auto-join (5–8s anti-flood jitter), and role-aware WebSocket pub/sub (`/api/v1/ws/live`).<br>• **Operational Telegram Bot (`app/bot/`)**: Standalone asynchronous **Aiogram 3.x** worker delivering WebSocket alert pushes, interactive intelligence commands (`/status`, `/narratives`, `/trends`, `/forecast`, `/channels`, `/search`), and forward-to-triage forensic reports.<br>• **Dual-Persona Web UI & RBAC (`5B`, `9A–9G`)**: Vite + React 18 + TypeScript + Tailwind application featuring an interactive **Three.js 3D Globe** landing page, **Public Portal** (`/trends`, `/emerging-trends`), **Supabase JWT Authentication** (`JWKS`/`HS256` verification + `X-Internal-Service-Key`), and strictly protected **NTRO Analyst Console** (`/console/*`) with React Flow topology/cascade graphs and live triage queues.<br>• **Automated Verification**: **424 collected backend pytest tests** across `54` test files + **46 frontend integration & security audit tests** across `4` suites. |
| **Planned / Future Scope** | • **X (Twitter)** native API ingestion collector (schema enum & env placeholder prepared).<br>• **Instagram**, **Reddit**, and **YouTube** collectors.<br>• **Distributed 1M+ Scale Infrastructure**: Apache Kafka ingestion bus, partitioned S3/Parquet lakehouse with DuckDB pushdown, Qdrant/Milvus HNSW ANN vector index, PostgreSQL/TimescaleDB + Redis cache cluster, and GPU ONNX/Triton inference workers.<br>• **Cross-Platform Graph Analytics**: Unified Neo4j actor/influence cascade analysis across heterogeneous social networks. |

---

## 2. High-Level System Architecture

TRAJECT decouples platform ingestion from downstream analytics using a shared `CanonicalMessage` contract and immutable precomputed serving artifacts (zero heavy ML inference on API read paths).

```mermaid
flowchart TD
    subgraph SOURCES["1. Social Data Sources & Collectors"]
        TG["Telegram Public Channels\n(Telethon MTProto • 70 Sources / 9 Domains)"]
        DC["Discord Channels/Guilds\n(REST Bot Collector)"]
        TH["Meta Threads Profiles\n(Threads Graph Collector)"]
        LIVE["LiveCollectorService (7A)\nNewMessage Push + 5–8s Staggered Auto-Join"]
    end

    subgraph STORAGE["2. Normalization & Columnar Lakehouse"]
        JSONL["Immutable Raw JSONL Payloads\n(data/raw/<platform>/*.jsonl)"]
        NORM["Normalizers & Quality Engine\n(CanonicalMessage 27-Field Contract + First-Wins Dedup)"]
        PQ["Apache Parquet Tables (Snappy)\ntelegram_messages.parquet + engagement_observations.parquet"]
        CACHE["SQLite Inference Cache\nml_inference_cache.db (SHA-256 Keyed)"]
    end

    subgraph ML["3. Batch ML, Lineage & Forecasting Engines"]
        EMB["MiniLM-L12-v2 (384d) + HDBSCAN + c-TF-IDF\n(331 Semantic Trends)"]
        SENT["CardiffNLP RoBERTa / XLM-RoBERTa Sentiment"]
        FEAT["4F Contextual Enrichment\n(Entities, Propagation, Syndication >= 0.92, Burstiness)"]
        VIEW["Milestone 7 Viewpoints & 4G Scoring\n(712 Branched Narratives • S in [0, 1])"]
        LIN["6E/6F Temporal Lineage Tracker\n(Jaccard State Machine)"]
        FC["8A–8E Forecasting Engine\n(24h/6h Volume+Velocity Hybrid)"]
    end

    subgraph API["4. FastAPI Serving & Security Boundary (app/main.py)"]
        REPO["In-Memory Artifact & Forecast Repositories\n(Thread-Safe mtime Cache)"]
        AUTH["Supabase JWT Verifier (JWKS / HS256)\n+ X-Internal-Service-Key"]
        REST["11 Typed /api/v1 Routers + /ws/live\n(/public/* Sanitized vs Protected NTRO Routes)"]
    end

    subgraph CLIENTS["5. Operational Consumers"]
        PUB["Public Web Portal\n(/, 3D Globe, /trends, /emerging-trends)"]
        NTRO["NTRO Analyst Console (/console/*)\nOverview, Trends, Narratives, Communities, Propagation, Alerts, Explorer"]
        BOT["Standalone Aiogram 3.x Telegram Bot\nAlert Broadcasts, Chat Queries & Forward Triage"]
    end

    TG & DC & TH --> JSONL --> NORM --> PQ
    TG --> LIVE --> NORM
    LIVE -->|In-Flight Alerts & Messages| REST
    PQ --> EMB & SENT & FC
    EMB & SENT <--> CACHE
    EMB & SENT --> FEAT --> VIEW --> LIN
    VIEW & LIN & FC --> REPO --> REST
    AUTH --> REST
    REST <-->|HTTP & WS| PUB & NTRO & BOT
```

---

## 3. Repository Structure

```text
Traject/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   ├── deps.py                    # Service providers, JWT/Internal-Key auth & RBAC guards
│   │   │   └── v1/                        # 11 FastAPI routers: public, health, analytics, trends,
│   │   │                                  # topics, narratives, messages, pipeline, temporal, stream, forecasting
│   │   ├── analytics/                     # 6C evidence-density & cross-source validation engine
│   │   ├── bot/                           # Standalone Aiogram 3.x operational Telegram Bot
│   │   │   ├── handlers/                  # commands.py, triage.py, callbacks.py
│   │   │   └── services/                  # WebSocket alert listener & authenticated HTTP client
│   │   ├── collectors/
│   │   │   ├── telegram/                  # Telethon client, 70-channel registry, checkpointing, corpus builder
│   │   │   ├── discord/                   # Discord collector & serializer
│   │   │   └── threads/                   # Meta Threads collector & serializer
│   │   ├── core/                          # Deterministic root discovery (.env), APISettings, SupabaseJWTVerifier
│   │   ├── ml/
│   │   │   ├── dataset.py                 # Parquet loader & LanguageAwareMLTextRecord prep
│   │   │   ├── language.py                # Seeded langdetect (seed=0)
│   │   │   ├── normalization.py           # Unicode NFC & social-token-safe normalization
│   │   │   ├── sentiment/                 # English RoBERTa & Multilingual XLM-RoBERTa adapters + metrics
│   │   │   ├── topics/                    # MiniLM-L12-v2 embeddings, HDBSCAN clustering, c-TF-IDF
│   │   │   ├── features/                  # 4F enrichment (entities, engagement, propagation, temporal)
│   │   │   ├── narratives/                # Viewpoints, framing, identity synthesis, 4G scoring, promotion
│   │   │   ├── forecasting/               # Causal topic profiles, walk-forward backtest, 8E hybrid engine
│   │   │   └── pipeline/                  # 4H orchestrator, ModelLifecycleManager, SQLite InferenceCache
│   │   ├── normalizers/                   # telegram.py, discord.py, threads.py -> CanonicalMessage
│   │   ├── quality/                       # 4-gate schema validation & first-occurrence deduplication
│   │   ├── replay/                        # 100% offline JSONL replayers (telegram, discord, threads)
│   │   ├── repositories/                  # In-memory query & mtime-cached artifact/forecast repositories
│   │   ├── schemas/                       # CanonicalMessage, API contracts, auth, forecasting, kinetics
│   │   ├── services/                      # Analytics, Forecast, Message, LiveCollector, StreamingManager
│   │   ├── storage/                       # Snappy Apache Parquet persistence for messages & observations
│   │   └── temporal/                      # Multi-window kinetics (8A) & cross-snapshot Jaccard lineage (6E)
│   ├── config/                            # telegram_sources.json (70 sources), telegram_collection.json & schemas
│   ├── scripts/                           # Batch collection, ML snapshot, lineage, backtest, forecast & launcher scripts
│   ├── tests/                             # 54 offline pytest modules (424 collected tests)
│   ├── pyproject.toml                     # Python 3.11+ dependencies & pytest config
│   └── README.md                          # Backend developer & operational reference
├── frontend/
│   ├── src/
│   │   ├── app/                           # Routes (PublicShell vs protected NtroShell) & providers
│   │   ├── auth/                          # Supabase browser client & AuthContext
│   │   ├── components/                    # ProtectedRoute, TopNavigation, charts, React Flow graphs, trees
│   │   ├── contexts/                      # RoleContext & LiveStreamContext (WebSocket state)
│   │   ├── pages/                         # Landing (3D Globe), Overview, Trends, EmergingTrends, Narratives,
│   │   │                                  # Communities, Propagation, Alerts, Explorer, Auth, Settings
│   │   ├── services/                      # Typed API client, forecastService, trendService, websocketService
│   │   ├── shells/                        # PublicShell vs NtroShell (/console/*)
│   │   ├── types/                         # TypeScript API, forecasting, alerts & community models
│   │   └── utils/                         # 50+ Telegram channel registry, Story/Topic formatters, semantic guards
│   ├── docs/api-contract.md               # REST / WebSocket integration contract
│   ├── tests/                             # 4 integration & security audit suites (46 tests)
│   ├── package.json                       # React 18.3, Vite 6.0, Three.js, @xyflow/react, ECharts, Tailwind
│   ├── vite.config.ts                     # Vite proxy (/api -> 127.0.0.1:8000, ws: true) & root envDir
│   └── README.md                          # Frontend developer documentation
├── docs/                                  # Complete Technical Guide, benchmarks, Milestone 5A–9G architecture docs
├── data/                                  # Raw JSONL, Parquet lakehouse, manifests, snapshots, lineage, forecasts
├── complete_technical_guide.md            # Root pointer to docs/COMPLETE_TECHNICAL_GUIDE.md
├── .env.example                           # Unified repository environment template
└── README.md                              # Root documentation (this file)
```

---

## 4. The Canonical Message Contract (27 Fields)

Every supported social platform (`telegram`, `x`, `discord`, `threads`) normalizes into [`CanonicalMessage`](backend/app/schemas/canonical_message.py) before touching storage or ML engines:

| Field | Type | Description |
| :--- | :--- | :--- |
| `canonical_id` | `str` | Deterministic primary key (`telegram:{chat_id}:{native_id}` or `{platform}:{native_id}`). |
| `platform` | `Platform` | Validated origin platform enum (`telegram`, `x`, `discord`, `threads`). |
| `native_id` | `str` | Platform-native post or message ID. |
| `author_id` | `str` | Author or publishing channel ID. |
| `author_username` | `str \| None` | Screen name or channel handle. |
| `author_type` | `AuthorType` | Controlled category: `channel`, `group`, `user`, or `unknown`. |
| `channel_title` | `str \| None` | Display title of the channel or server thread. |
| `subscriber_count` | `int \| None` | Follower, member, or subscriber count at collection time. |
| `published_at` | `datetime` | Original publication timestamp (strictly timezone-aware UTC). |
| `collected_at` | `datetime` | Ingestion timestamp (strictly timezone-aware UTC). |
| `text_content` | `str` | Cleaned UTF-8 body or media caption. |
| `language` | `str \| None` | ISO 639-1 language tag (e.g. `en`, `hi`, `ru`) or `unknown`. |
| `media_types` | `list[str]` | Media attachments (`['photo']`, `['video']`, `['document']`). |
| `has_media` | `bool` | Presence flag for attached media. |
| `is_forward` | `bool` | Whether the message was forwarded from another source. |
| `is_repost` | `bool` | Whether the message is a native repost/quote. |
| `origin_source_id` | `str \| None` | Upstream channel/message identifier for forwards or reposts. |
| `reply_to_id` | `str \| None` | Native parent ID if replying to another post. |
| `thread_id` | `str \| None` | Forum thread or conversation root ID. |
| `views_count` | `int \| None` | Impression or view count ($\ge 0$). |
| `forwards_count` | `int \| None` | Forward or share count ($\ge 0$). |
| `replies_count` | `int \| None` | Direct reply count ($\ge 0$). |
| `reactions` | `dict[str, int]` | Emoji-to-count map (e.g. `{"👍": 42, "🔥": 12}`). |
| `urls` | `list[str]` | Extracted HTTP/HTTPS URLs. |
| `hashtags` | `list[str]` | Extracted hashtags (`#osint`). |
| `mentions` | `list[str]` | Extracted mentions (`@user`). |
| `raw_reference` | `str \| None` | Immutable provenance pointer (`filename.jsonl:line_number`). |

---

## 5. Setup & Quick Start

### Prerequisites
- **Python 3.11+** (tested on Python 3.11–3.14)
- **Node.js 18+** & **npm**
- **Git**
- *(Optional)* **Telegram API credentials** ([my.telegram.org](https://my.telegram.org)) for live Telethon MTProto collection and a **BotFather token** (`TELEGRAM_BOT_TOKEN`) for the Telegram Bot worker. All unit tests, offline replay, and API serving work offline with precomputed artifacts.
- *(Optional)* **Supabase project** credentials (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `SUPABASE_JWKS_URL`) for dual-persona role authentication. Without Supabase credentials, public views operate cleanly in unauthenticated preview mode without fabricating analyst roles.

### 1. Configure Unified Root Environment (`.env`)
TRAJECT discovers `.env` automatically from the repository root (`backend/app/core/config.py` and `frontend/vite.config.ts` via `envDir: '..'`):

```powershell
# From repository root:
Copy-Item .env.example .env
```

Key variable groups in [`.env.example`](.env.example):
- **MTProto Collector**: `TELEGRAM_API_ID`, `TELEGRAM_API_HASH`, `TELEGRAM_SESSION`, `TELEGRAM_PHONE`
- **Telegram Bot**: `TELEGRAM_BOT_TOKEN`, `TELEGRAM_ALERT_CHAT_ID`, `BACKEND_API_BASE_URL`, `BACKEND_WS_URL`, `INTERNAL_SERVICE_KEY`
- **Other Collectors**: `DISCORD_BOT_TOKEN`, `THREADS_ACCESS_TOKEN`
- **Storage & Serving**: `DATA_RAW_DIR`, `DATA_PROCESSED_DIR`, `ML_CACHE_PATH`, `API_HOST`, `API_PORT`, `API_PREFIX`, `API_CORS_ORIGINS`
- **Frontend & Dual-Persona RBAC**: `VITE_API_BASE_URL`, `VITE_USE_MOCK_DATA`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `SUPABASE_JWKS_URL`, `SUPABASE_ISSUER`, `SUPABASE_AUDIENCE`, `NTRO_ANALYST_EMAILS`

### 2. Install Backend & Frontend Dependencies

```powershell
# Backend (from repository root):
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install --upgrade pip
pip install -e ".[dev,test]"

# Frontend (from repository root):
cd ..\frontend
npm install
```

### 3. Launch the Full Stack

You can launch all services together on Windows using [`backend/scripts/start_full_stack.ps1`](backend/scripts/start_full_stack.ps1), or start each process explicitly:

```powershell
# Terminal 1 — FastAPI Backend API (from backend/):
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload

# Terminal 2 — React + Vite UI (from frontend/):
npm run dev

# Terminal 3 — Standalone Telegram Bot Worker (from backend/, optional):
python -m app.bot.main
```

- **Web Application**: `http://localhost:3000`
- **Swagger / OpenAPI Docs**: `http://127.0.0.1:8000/docs`
- **Live WebSocket Hub**: `ws://127.0.0.1:8000/api/v1/ws/live`

---

## 6. CLI Workflows: Ingestion, ML, Lineage & Forecasting

Execute from `backend/` with `.venv` activated:

### Multi-Platform Ingestion & Storage
```powershell
# Collect live Telegram messages from a public channel:
python -m app.collectors.telegram.collector --channel "@warmonitors" --limit 50

# Collect Discord or Meta Threads posts:
python -m app.collectors.discord.collector --channel <channel_id> --limit 50
python -m app.collectors.threads.collector --user me --limit 50

# Replay immutable raw JSONL files offline (zero network calls):
python -m app.replay.telegram_jsonl --input ../data/raw/telegram
python -m app.replay.discord_jsonl --input ../data/raw/discord
python -m app.replay.threads_jsonl --input ../data/raw/threads

# Validate data quality, deduplicate on canonical_id, and build Snappy Parquet + .quality.json:
python -m app.storage.parquet --input ../data/raw/telegram --output ../data/processed/telegram/telegram_messages.parquet --overwrite
```

### ML Pipeline, Temporal Lineage & Forecasting Scripts
```powershell
# 1. Generate full 4A–4H analytics artifact from Parquet:
python -m app.ml.pipeline.orchestrator --parquet ../data/processed/telegram/telegram_messages.parquet --output ../data/processed/telegram/telegram-analytics-artifact.json --overwrite

# Or run with synthetic 16-record test fixture:
python -m app.ml.pipeline.orchestrator --fixture tests/fixtures/features/synthetic_enrichment_fixture.jsonl

# 2. Create immutable snapshot, update temporal lineage, backtest & generate 24h forecasts:
python scripts/generate_analytics_snapshot.py
python scripts/update_temporal_lineage.py
python scripts/run_milestone_8c_backtest.py
python scripts/run_milestone_8d_forecast.py

# 3. CPU Inference batch-size benchmark:
python -m app.ml.pipeline.benchmark
```

---

## 7. Backend API Architecture & Security Boundaries (`/api/v1`)

All endpoints return standardized `ErrorEnvelope` responses (`error.code`, `error.message`, `error.details`, `error.timestamp_utc`) and are organized across **11 router modules** under `/api/v1`:

| Access Tier | Method & Endpoint | Purpose |
| :--- | :--- | :--- |
| **Sanitized Public Portal** | `GET /api/v1/public/trends`, `GET /api/v1/public/trends/{topic_id}`, `GET /api/v1/public/forecasting/emerging-trends` | Sanitized public trends and forecasts stripping raw messages, author/channel identities, cluster internals, and coordination signals. |
| **Core Health & Open Cluster Metadata** | `GET /api/v1/health`, `GET /api/v1/pipeline/status`, `GET /api/v1/temporal/status`, `GET /api/v1/trends`, `/trends/{trend_id}`, `/trends/{trend_id}/graph`, `/trends/{trend_id}/sentiment`, `/topics/*`, `GET /api/v1/forecasting/emerging-trends`, `/forecasting/status` | System readiness, semantic trend/topic browsing, relationship topology graphs, sentiment series, and emerging trend rankings. |
| **NTRO Protected (`require_ntro_analyst`)** | `GET /api/v1/analytics` (`/analytics/overview`), `GET /api/v1/narratives`, `/narratives/{id}`, `/narratives/{id}/sentiment`, `GET /api/v1/messages`, `/messages/{id}`, `POST /api/v1/messages/triage`, `GET /api/v1/pipeline/metrics`, `GET /api/v1/temporal/snapshots`, `/temporal/narratives*`, `GET /api/v1/stream/channels`, `POST /api/v1/stream/simulate` | Institutional telemetry requiring a verified Supabase JWT with `app_metadata.role` (`ntro_analyst` / `ntro` / `analyst`), whitelisted `NTRO_ANALYST_EMAILS`, or trusted `X-Internal-Service-Key`. Client `user_metadata` is strictly rejected. |
| **Role-Aware WebSocket** | `WS /api/v1/ws/live` | Duplex stream accepting `?token=<jwt>` or `X-Internal-Service-Key` / `?service_key=`; priority alerts are restricted to verified analyst connections. |

---

## 8. Dual-Persona Frontend & Telegram Bot

### Frontend Routes (`http://localhost:3000`)
Built with **React 18.3**, **TypeScript 5.7**, **Vite 6.0**, **Tailwind CSS 3.4**, **Three.js**, **Apache ECharts**, and **`@xyflow/react`**:
- **Public Persona (`PublicShell`)**:
  - `/`, `/home`, `/landing`: Interactive Three.js 3D Earth Globe with animated coordinate beacons and live conversation callouts.
  - `/trends`, `/trends/:id`: Public topic catalog with pagination, compact `Headlines Only` toggle, keyword breakdown, and volume curves (without internal narrative/channel intelligence).
  - `/emerging-trends`: Sanitized 24h/6h predictive emergence rankings.
  - `/login`, `/signup`, `/unauthorized`: Supabase authentication views.
- **NTRO Analyst Console (`ProtectedRoute` + `NtroShell`, `/console/*`)**:
  - `/console/overview`: Live corpus KPIs (`10,444+` posts, `331` trends, `712` narratives), priority breakdown, sentiment donut, and multi-trend **Trend Orbit** carousel (`#1/10–#10/10`).
  - `/console/trends` & `/console/trends/:id`: Hierarchical multi-narrative trend explorer with **`View all N narratives`** branching (`Story #` + stance badges).
  - `/console/narratives` & `/console/narratives/:id`: Ranked multi-perspective story triage, 4G sub-score radar, sentiment breakdown, and sibling angle links.
  - `/console/communities` & `/console/communities/:id`: Domain channel cohorts (`telegram_sources.json` + resolved IDs) and cross-channel overlap graphs.
  - `/console/propagation`: Dual-mode **Flow Graph** (`@xyflow/react`) and paginated **Cascade List** showing origin channels → topic → promoted stories → amplification channels.
  - `/console/alerts`: Live alert triage queue with WebSocket toast alerts.
  - `/console/explorer`: Paginated raw/canonical message inspector with search and payload modals.
  - `/console/settings` & `/console/emerging-trends`: Kinetic metrics, thresholds, and runtime configuration.

### Standalone Telegram Bot (`backend/app/bot/`)
Powered by **Aiogram 3.x** (`python -m app.bot.main`), subscribing to `/api/v1/ws/live` and authenticating to backend REST routes via `X-Internal-Service-Key`:
- **Commands**: `/start`, `/help`, `/status`, `/narratives [tier]`, `/trends`, `/forecast`, `/channels`, `/search <query>`
- **Forward-to-Triage (`triage.py`)**: Forwarding any Telegram message to the bot invokes `POST /api/v1/messages/triage`, returning language ID, RoBERTa sentiment polarity, cosine narrative centroid alignment, and uncredited syndication flags.

---

## 9. Testing & Quality Assurance

Run the offline verification suites (zero external network calls required):

```powershell
# Backend test collection & suite (from backend/):
.\.venv\Scripts\python.exe -m pytest --collect-only -q   # 424 tests across 54 files
.\.venv\Scripts\python.exe -m pytest -q

# Frontend production typecheck/build & integration/security suite (from frontend/):
npm run build
npm test                                                 # 46 tests across 4 files
```

- **Backend (`54` modules, `424` collected tests)**: Covers schemas, Telegram/Discord/Threads collectors & replayers, Parquet storage, data quality, dataset/language/sentiment/topic/feature/narrative modules, viewpoint branching, temporal kinetics & lineage, 8C–8E forecasting, REST APIs, WebSocket streaming, Telegram Bot (`test_telegram_bot.py`), JWT verification (`test_backend_auth_9b.py`), and data segregation (`test_data_segregation_9c.py`).
- **Frontend (`4` suites, `46` tests via `node --test tests/*.test.js`)**: `authFoundation.test.js` (`8` tests), `dualPersonaRouting.test.js` (`6` tests), `forecastingFrontend.test.js` (`13` tests), and `telemetryIntegration.test.js` (`19` tests verifying semantic guardrails, no client-side score math, channel link helpers, and statement formatting).

---

## 10. Authoritative Documentation Map

- **Flagship Reference**: [`complete_technical_guide.md`](complete_technical_guide.md) → [`docs/COMPLETE_TECHNICAL_GUIDE.md`](docs/COMPLETE_TECHNICAL_GUIDE.md)
- **Subsystem READMEs**: [`backend/README.md`](backend/README.md), [`frontend/README.md`](frontend/README.md), [`frontend/docs/api-contract.md`](frontend/docs/api-contract.md), [`discord/README.md`](backend/app/collectors/discord/README.md), [`threads/README.md`](backend/app/collectors/threads/README.md)
- **Engineering Deep-Dives & Audits**:
  - [`docs/TRAJECT_COMPLETE_TECHNICAL_DEEP_DIVE.md`](docs/TRAJECT_COMPLETE_TECHNICAL_DEEP_DIVE.md) & [`docs/TRAJECT_MODEL_ACCURACY_DATASET_AND_SCALING_BENCHMARKS.md`](docs/TRAJECT_MODEL_ACCURACY_DATASET_AND_SCALING_BENCHMARKS.md)
  - Milestone Audits: [`5A Spec`](docs/MILESTONE_5A_BACKEND_ANALYTICS_API_SPEC.md), [`5A Audit`](docs/MILESTONE_5A_BACKEND_ANALYTICS_API_AUDIT.md), [`5B Integration`](docs/MILESTONE_5B_FRONTEND_INTEGRATION_AUDIT.md), [`5B Acceptance`](docs/MILESTONE_5B_FINAL_ACCEPTANCE_AUDIT.md), [`6A`](docs/MILESTONE_6A_MULTI_CHANNEL_TELEGRAM_AUDIT.md), [`6B`](docs/MILESTONE_6B_REAL_TELEGRAM_CORPUS_AUDIT.md), [`6C`](docs/MILESTONE_6C_NARRATIVE_QUALITY_AUDIT.md), [`6D`](docs/MILESTONE_6D_INCREMENTAL_COLLECTION_AUDIT.md), [`6E`](docs/MILESTONE_6E_TEMPORAL_LINEAGE_OPERATIONAL_AUDIT.md), [`6F`](docs/MILESTONE_6F_REAL_TEMPORAL_EVOLUTION_AUDIT.md), [`7 Viewpoints`](docs/MILESTONE_7_MULTI_PERSPECTIVE_NARRATIVE_AUDIT.md), [`7A Streaming`](docs/MILESTONE_7A_REALTIME_STREAMING_AND_OPERATIONAL_AUDIT.md), [`8D.1 Strategy`](docs/milestones/8D1_FORECASTING_STRATEGY.md), [`8E Backend`](docs/milestones/8E_FORECASTING_PRODUCTION_BACKEND.md), [`8F Frontend`](docs/milestones/8F_EMERGING_TRENDS_FRONTEND.md), and [`9A–9G Auth & Dual-Persona Architecture`](docs/MILESTONE_9_AUTH_AND_DUAL_PERSONA_ARCHITECTURE.md).

---

## 11. Project Roadmap

### Completed Milestones (`1–9G`)
- [x] **Milestones 1–3C**: Core 27-field `CanonicalMessage`, Telethon MTProto collector, Discord/Threads collectors, offline JSONL replay, Snappy Parquet lakehouse, quality validation & deduplication.
- [x] **Milestones 4A–4H**: Language ID, NFC text prep, RoBERTa/XLM-RoBERTa sentiment, MiniLM-L12-v2 + HDBSCAN + c-TF-IDF topic discovery, 4F enrichment, frozen 4G Priority Signal Scoring, singleton lifecycle & SQLite inference caching.
- [x] **Milestones 5A–5B**: FastAPI analytics serving (`/api/v1`) and reactive React/TypeScript analyst workstation.
- [x] **Milestones 6A–6F**: Multi-channel registry (expanded to 70 channels across 9 domains), quality evidence auditing, monotonic incremental checkpointing, and cross-snapshot bipartite Jaccard lineage tracking.
- [x] **Milestones 7 & 7A**: Multi-perspective viewpoint branching ($1\text{ Trend} \rightarrow 1..N\text{ Narratives}$), real-time MTProto push ingestion, 5–8s jitter auto-join, WebSocket pub/sub hub, and standalone Aiogram `3.x` Telegram Bot.
- [x] **Milestones 8A–8F**: Engagement observation tracking, temporal kinetics, causal 6-cutoff walk-forward backtest, frozen 50/50 Volume+Velocity Hybrid forecasting backend, and Emerging Trends UI.
- [x] **Milestones 9A–9G**: Supabase auth foundation, cryptographic JWKS/HS256 JWT verification & RBAC (`public_user` vs `ntro_analyst` + `X-Internal-Service-Key`), dual-shell route segregation (`/public/*` & `/console/*`), 3D Three.js interactive Globe, and human-readable narrative presentation.

### Future Scope (`Milestone 10+`)
- [ ] **Additional Platform Collectors**: Native **X (Twitter)**, **Reddit**, **YouTube**, **Instagram**, and **Facebook** collectors normalizing into `CanonicalMessage`.
- [ ] **1M+ Horizontal Scale**: Kafka/Redpanda ingestion stream, partitioned Parquet + DuckDB pushdown, Qdrant/Milvus ANN index, PostgreSQL/TimescaleDB + Redis cache, and GPU ONNX/Triton inference workers.
- [ ] **Cross-Platform Cascade Graphs**: Persistent Neo4j entity & amplification graph across heterogeneous social platforms.

---

## 12. License

Distributed under the MIT License (see [`backend/pyproject.toml`](backend/pyproject.toml)).
