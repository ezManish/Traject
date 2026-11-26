# TRAJECT: Complete Technical Architecture & Engineering Reference Guide

<div align="center">

[![Specification](https://img.shields.io/badge/Specification-Authoritative%20Reference%20v3.0-2563EB?style=for-the-badge&logo=googledocs&logoColor=white)](COMPLETE_TECHNICAL_GUIDE.md)
[![Milestones](https://img.shields.io/badge/Milestones-1%20to%209G%20Complete-059669?style=for-the-badge)](COMPLETE_TECHNICAL_GUIDE.md)
[![Telegram Bot](https://img.shields.io/badge/Telegram_Bot-Aiogram%203.x%20Operational-26A5E4?style=for-the-badge&logo=telegram&logoColor=white)](../backend/app/bot/)
[![Test Suite](https://img.shields.io/badge/Tests-424%20Backend%20%7C%2046%20Frontend-10B981?style=for-the-badge)](../backend/tests/)

</div>

---

## Document Metadata & Source-of-Truth Guarantee
- **Project Name**: TRAJECT (originally codenamed TESSERA) — Social Media Analytics, Multi-Perspective Narrative Intelligence & Emerging Trend Forecasting Platform
- **Context**: Smart India Hackathon (SIH) 2026 — Problem Statement 26152 (National Technical Research Organisation — NTRO)
- **Document Version**: 3.0.0 (Covering Milestones 1 through 9G, Multi-Perspective Narrative Branching, Emerging Trend Forecasting, Operational Telegram Bot, and Dual-Persona RBAC)
- **Verification Policy**: Every schema field, model identifier, mathematical formula, file path, route, CLI flag, and test count in this reference is grounded directly against source code in the repository.

---

## Table of Contents
1. [Executive Summary & Conceptual Model](#1-executive-summary--conceptual-model)
2. [End-to-End System Architecture](#2-end-to-end-system-architecture)
3. [Canonical Data Contracts & Storage (Milestones 1, 3A–3C, 7B, 8A)](#3-canonical-data-contracts--storage)
4. [Multi-Platform Ingestion & Live MTProto Streaming (Milestones 2, 6A–6D, 7A)](#4-multi-platform-ingestion--live-mtproto-streaming)
5. [Deterministic ML Pipeline (Stages 4A–4H)](#5-deterministic-ml-pipeline-stages-4a4h)
6. [Frozen 4G Priority Signal Scoring Formulas](#6-frozen-4g-priority-signal-scoring-formulas)
7. [Multi-Perspective Narrative Intelligence & Viewpoint Branching (Milestone 7)](#7-multi-perspective-narrative-intelligence--viewpoint-branching)
8. [Temporal Narrative Lineage Tracking (Milestones 6E & 6F)](#8-temporal-narrative-lineage-tracking)
9. [Temporal Kinetics & Emerging Trend Forecasting (Milestones 8A–8E)](#9-temporal-kinetics--emerging-trend-forecasting)
10. [Security Architecture, JWT Verification & Dual-Persona Segregation (Milestones 9A–9G)](#10-security-architecture-jwt-verification--dual-persona-segregation)
11. [FastAPI Backend Serving Specification (`/api/v1`)](#11-fastapi-backend-serving-specification)
12. [Frontend Architecture (React 18, Dual Shells, 3D Globe & Cascade Graphs)](#12-frontend-architecture)
13. [Operational Telegram Bot Worker (`backend/app/bot/`)](#13-operational-telegram-bot-worker)
14. [Complete Source & Script Reference Map](#14-complete-source--script-reference-map)
15. [Local Reproducibility & Verification Commands](#15-local-reproducibility--verification-commands)

---

## 1. Executive Summary & Conceptual Model

TRAJECT transforms high-volume public communications streams into auditable, explainable intelligence. Unlike systems that run opaque LLM summarization over raw feeds or force every cluster into a 1:1 label, TRAJECT enforces strict separation across four analytical layers:

```text
Raw Platform Payload (Telegram JSONL / Discord JSONL / Meta Threads JSONL)
   │  [Normalizers + 4-Gate Data Quality + First-Occurrence Deduplication]
   ▼
CanonicalMessage (27-field Pydantic v2 Contract, Snappy Apache Parquet)
   │  [MiniLM-L12-v2 384d Embeddings + HDBSCAN + c-TF-IDF Keywords]
   ▼
TopicRecord / Trend ("What" conversation cluster is circulating: e.g. 331 Trends)
   │  [Viewpoint/Community Sub-Clustering + 4F Enrichment + 4G Scoring]
   ▼
NarrativeCandidate ("1 Trend -> 1..N Narratives": e.g. 712 Stance/Community Stories)
   │  [Bipartite Jaccard Snapshot Matching (6E) + Causal 24h/6h Forecasting (8D/8E)]
   ▼
NarrativeLineage (Persistent Evolution)  &  EmergingTrendForecast (Next 24h/6h Rank)
```

### Core Architectural Invariants
1. **Single Canonical Contract**: All platform collectors normalize into `CanonicalMessage` before entering Parquet storage or ML pipelines.
2. **Immutable Raw Provenance**: Wire payloads are preserved append-only (`data/raw/`) and referenced via `raw_reference` (`file:line`), allowing full offline replay (`app/replay/`).
3. **Zero ML on Serving Read Paths**: FastAPI REST handlers query in-memory `ArtifactRepository` and `ForecastArtifactRepository` indices loaded from immutable JSON artifacts (`telegram-analytics-artifact.json`, `emerging_trend_forecasts.json`), yielding sub-millisecond reads.
4. **Descriptive Guardrails**: Priority Signal Scoring ($S \in [0, 1]$) measures observational *Spread*, *Potential Coordination Signals*, *Observed Reach*, and *Friction*—never claiming unverified Coordinated Inauthentic Behavior (CIB) proof or population-wide consensus.

---

## 2. End-to-End System Architecture

```mermaid
flowchart TD
    subgraph INGEST["1. Collectors & Streaming (6A, 6D, 7A)"]
        REG["telegram_sources.json (v1.1.0)\n70 Monitored Sources / 9 Domains"]
        CHK["TelegramCheckpointManager\nMonotonic min_id Cursors"]
        LCS["LiveCollectorService (Telethon)\n@events.NewMessage + 5–8s Staggered Auto-Join"]
        DC_TH["Discord & Meta Threads Collectors\napp/collectors/{discord,threads}"]
        RAW["Raw Append-Only JSONL\ndata/raw/<platform>/*.jsonl"]
    end

    subgraph LAKE["2. Quality & Parquet Storage (3A–3C, 7B)"]
        NORM["Platform Normalizers\nTelegram / Discord / Threads -> CanonicalMessage"]
        PQ_MSG["telegram_messages.parquet\n10,444+ Canonical Messages (Snappy)"]
        PQ_OBS["telegram_engagement_observations.parquet\nLongitudinal Engagement Deltas"]
        CACHE["ml_inference_cache.db\nSQLite SHA-256 Embedding & Sentiment Cache"]
    end

    subgraph ML["3. Offline Batch ML, Lineage & Forecasting (4A–8E)"]
        P4AB["4A/4B: Text Prep + Seeded langdetect (seed=0)"]
        P4CD["4C/4D: CardiffNLP RoBERTa & XLM-RoBERTa Sentiment"]
        P4E["4E: paraphrase-multilingual-MiniLM-L12-v2 (384d)\n+ HDBSCAN + c-TF-IDF"]
        P4F["4F: Entities, Engagement, Propagation & Syndication (>=0.92)"]
        P7["Milestone 7 + 4G: Viewpoint Branching\n+ Identity Synthesis + Priority Score"]
        P6E["6E/6F: Bipartite Jaccard Temporal Lineage\n(lineage_state.json + lineage_events.jsonl)"]
        P8["8A–8E: Topic Kinetics + Causal 50/50 Vol+Vel Hybrid Forecasts"]
    end

    subgraph SERVE["4. FastAPI Backend & Auth Boundary (5A, 7A, 9B, 9C)"]
        REPOS["ArtifactRepository & ForecastArtifactRepository"]
        JWT["SupabaseJWTVerifier (JWKS/HS256)\n+ INTERNAL_SERVICE_KEY"]
        API["11 Typed /api/v1 Router Modules\n& StreamingManager (/api/v1/ws/live)"]
    end

    subgraph UI["5. Consumers (5B, 8F, 9A–9G, Bot)"]
        PUB["PublicShell\n/, 3D Three.js Globe, /trends, /emerging-trends"]
        NTRO["Protected NtroShell (/console/*)\nOverview, Trends, Narratives, Communities, Propagation, Alerts, Explorer"]
        BOT["Standalone Aiogram 3.x Telegram Bot\nAlert Listener + Commands + Forward Triage"]
    end

    REG --> LCS --> RAW
    CHK <--> LCS
    DC_TH --> RAW --> NORM --> PQ_MSG & PQ_OBS
    LCS --> NORM
    LCS -->|In-Flight Alerts & Posts| API
    PQ_MSG --> P4AB --> P4CD & P4E
    P4CD & P4E <--> CACHE
    P4E & P4CD --> P4F --> P7 --> P6E
    PQ_MSG & PQ_OBS --> P8
    P7 & P6E & P8 --> REPOS --> API
    JWT --> API
    API <-->|REST + WebSocket| PUB & NTRO & BOT
```

---

## 3. Canonical Data Contracts & Storage

### 3.1 `CanonicalMessage` (27 Fields)
Defined in `backend/app/schemas/canonical_message.py` (`ConfigDict(extra="forbid", str_strip_whitespace=True)`):

| Group | Field Name | Type | Validation / Contract Semantics |
| :--- | :--- | :--- | :--- |
| **Identity** | `canonical_id` | `str` | Primary key generated via `build_canonical_id`: `telegram:{chat_id}:{native_id}` or `{platform}:{native_id}`. |
| | `platform` | `Platform` | Enum: `"telegram"`, `"x"`, `"discord"`, `"threads"`. |
| | `native_id` | `str` | Platform-native post/message ID. |
| **Author** | `author_id` | `str` | Origin user, bot, or channel identifier. |
| | `author_username` | `str \| None` | Optional handle/username. |
| | `author_type` | `AuthorType` | Enum: `"channel"`, `"group"`, `"user"`, `"unknown"`. |
| | `channel_title` | `str \| None` | Human-readable channel/community display name. |
| | `subscriber_count` | `int \| None` | Non-negative ($\ge 0$) subscriber/member count. |
| **Temporal** | `published_at` | `datetime` | Original post time; naive datetimes rejected, converted to UTC. |
| | `collected_at` | `datetime` | Ingestion time (timezone-aware UTC; `collected_at >= published_at` enforced in quality checks). |
| **Content** | `text_content` | `str` | UTF-8 body/caption (defaults `""` for media-only posts). |
| | `language` | `str \| None` | ISO-639-1 tag (e.g. `en`, `hi`) or `unknown`. |
| | `media_types` | `list[str]` | Attachment categories (`photo`, `video`, `document`). |
| | `has_media` | `bool` | Media presence indicator. |
| **Lineage** | `is_forward` | `bool` | Native forward flag. |
| | `is_repost` | `bool` | Native repost/retweet flag. |
| | `origin_source_id` | `str \| None` | Upstream message/channel reference (`telegram:{orig_chat_id}:{orig_msg_id}`). |
| | `reply_to_id` | `str \| None` | Native parent message ID for replies. |
| | `thread_id` | `str \| None` | Forum/conversation thread ID. |
| **Engagement** | `views_count` | `int \| None` | Non-negative impression count. |
| | `forwards_count` | `int \| None` | Non-negative forward/share count. |
| | `replies_count` | `int \| None` | Non-negative reply count. |
| | `reactions` | `dict[str, int]` | Map of emoji string → non-negative integer count. |
| **Entities** | `urls` | `list[str]` | Extracted HTTP/HTTPS links. |
| | `hashtags` | `list[str]` | Extracted `#hashtags`. |
| | `mentions` | `list[str]` | Extracted `@mentions`. |
| **Provenance** | `raw_reference` | `str \| None` | Trace pointer (`<jsonl_file>:<line_number>`). |

### 3.2 `EngagementObservation` & `TopicTemporalKinetics`
- **`EngagementObservation`** (`backend/app/schemas/engagement_observation.py`): Longitudinal snapshots of views, forwards, replies, and reactions stored in `data/processed/telegram/telegram_engagement_observations.parquet`.
- **`TopicTemporalKinetics`** (`backend/app/schemas/topic_kinetics.py`): Cutoff-safe multi-window counts (`1h`..`24h`), velocities (`messages/hour`), accelerations (`messages/hour²`), new-channel diffusion, active-hour persistence, and Goh-Barabási burstiness.

### 3.3 Disk Layout & Quality Engine (`app/storage/parquet.py`, `app/quality/validation.py`)
```text
data/
├── raw/telegram/*.jsonl                                  # Immutable raw channel logs
├── processed/telegram/
│   ├── telegram_messages.parquet                         # Canonical 27-column Snappy Parquet (CANONICAL_MESSAGE_ARROW_SCHEMA)
│   ├── telegram_messages.quality.json                    # Paired validation & deduplication audit report
│   ├── telegram_engagement_observations.parquet          # Longitudinal engagement observations
│   ├── telegram-analytics-artifact.json                  # Precomputed 4A–4H + Milestone 7 analytics (`MLPipelineResult`)
│   ├── telegram_messages-analytics-artifact.json         # Active dataset-named mirror artifact
│   └── emerging_trend_forecasts.json                     # Precomputed 8E forecasting artifact
├── temporal/lineage/
│   ├── lineage_state.json                                # Persistent cross-snapshot NarrativeLineage states
│   └── lineage_events.jsonl                              # Append-only deterministic lineage transition audit log
├── manifests/telegram/                                   # Reproducible collection manifests & checksums
├── reports/                                              # Walk-forward backtest & 8D forecast reports
└── backend/data/cache/ml_inference_cache.db              # SQLite cache (5,730+ RoBERTa sentiment & MiniLM vectors)
```

---

## 4. Multi-Platform Ingestion & Live MTProto Streaming

### 4.1 Telegram Source Registry (`backend/config/telegram_sources.json`)
Version `1.1.0` configures **70 enabled public sources across 9 operational domains** (`telegram_sources.schema.json`):
- **`general_news` (16)**: `@BNONews`, `@ReutersWorldChannel`, `@BBCWorld`, `@nytimes`, `@guardian`, `@washingtonpost`, `@skynews`, `@France24_en`, `@France24_fr`, `@TRTWORLD`, `@aljazeeraenglish`, `@AJENews_Official`, `@disclosetv`, `@insiderpaper`, `@WorldNews`, `@cnalatest`
- **`business_finance` (11)**: `@bsindiaofficial`, `@livemint`, `@moneycontrolcom`, `@cnbc_tv18`, `@TheFinancialExpressOnline`, `@Bloomberg`, `@statista_infographics_statistics`, `@HinduBusinessLine`, `@indianstartupnewsofficial`, `@stocknews_live`, `@news_finance`
- **`india_affairs` (10)**: `@indianexpress`, `@ieexplained`, `@hindustantimes`, `@timesofindia`, `@TOIcampaigns`, `@news18hindi`, `@firstpostin`, `@zeenews`, `@THnewsupdates`, `@pibindiaenglish`
- **`cybersecurity` (9)**: `@thehackernews`, `@ctinow`, `@cybdetective`, `@bleepingcomputer`, `@cyber_security_feed`, `@Daily_Writeups`, `@CisoasaService`, `@androidMalware`, `@QubesOS`
- **`technology` (8)**: `@computer_science_and_programming`, `@sysadm_in_channel`, `@hacker_news_feed`, `@Cisco`, `@linuxgram`, `@CodingNews`, `@ml_world`, `@datascienceiot`
- **`geopolitics` (7)**: `@warmonitors`, `@GeoPWatch`, `@traject_test`, `@middleeasteye_tg`, `@moscowtimes_en`, `@the_jerusalem_post`, `@bricsnews`
- **`conflict` (4)**: `@liveuamap`, `@OSINTdefender`, `@KyivIndependent_official`, `@Kyivpost_official`
- **`crypto_finance` (3)**: `@www_Bitcoin_com`, `@CryptoWorldNews`, `@BinanceResearch`
- **`india_defence` (2)**: `@Ministry_Of_Defence_Gvt_India`, `@majormadhankumarmmk`

### 4.2 Secondary Platform Collectors & Offline Replayers
- **Discord** (`app/collectors/discord/`, `app/normalizers/discord.py`, `app/replay/discord_jsonl.py`): Channel/guild message collection using `DISCORD_BOT_TOKEN` with `--channel`, `--guild`, or `--all`.
- **Meta Threads** (`app/collectors/threads/`, `app/normalizers/threads.py`, `app/replay/threads_jsonl.py`): Profile and keyword collection using `THREADS_ACCESS_TOKEN` with `--user` or `--query`.

### 4.3 `LiveCollectorService` (`backend/app/services/live_collector_service.py`)
1. **Dynamic `@events.NewMessage` Listener**: Normalizes incoming posts across monitored chat IDs/usernames, appends cleanly to `ArtifactRepository` & Parquet (`append_canonical_messages`), and evaluates in-flight alert rules (`forwards_count >= 15`, `views_count >= 5000`, or high-priority narrative match).
2. **Staggered Auto-Join Worker**: Joins monitored channels sequentially with **5–8s randomized jitter** and isolated error handling to prevent Telegram `FloodWaitError`.
3. **Checkpoint Polling Loop**: Monotonic cursor recovery (`TelegramCheckpointManager`) prevents gaps across restarts.

---

## 5. Deterministic ML Pipeline (Stages 4A–4H)

| Stage | Module | Exact Models / Parameters | Responsibility |
| :--- | :--- | :--- | :--- |
| **4A** | `app/ml/dataset.py`, `normalization.py` | NFC Unicode hygiene; URL, `@mention`, `#hashtag` & emoji preservation | Excludes media-only empty posts from text embeddings without dropping them from Parquet storage. |
| **4B** | `app/ml/language.py` | `langdetect` (`DetectorFactory.seed = 0`), min len `10`, min conf `0.70` | Deterministic language identification with `unknown` fallback. |
| **4C/4D** | `app/ml/sentiment/` | English: `cardiffnlp/twitter-roberta-base-sentiment-latest`<br>Multilingual: `cardiffnlp/twitter-xlm-roberta-base-sentiment` | Batched 3-class sentiment (`negative`, `neutral`, `positive`); never fabricates 100% neutral when inference is unavailable. |
| **4E** | `app/ml/topics/` | `sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2` (384d, L2-normalized)<br>HDBSCAN: `min_cluster_size=2`, `min_samples=1`, `metric="euclidean"`, `cluster_selection_method="eom"`<br>c-TF-IDF top keywords & centroid proximity ranking | Discovers semantic clusters (retaining outlier noise label `-1` cleanly) and computes $W_{t,c} = \text{TF}_{t,c} \cdot \log(1 + \frac{A}{f_t})$. |
| **4F** | `app/ml/features/` | Entities, engagement ratios, emoji polarity, forward propagation, uncredited syndication (`cosine >= 0.92` across non-forwards), Goh-Barabási burstiness $B = \frac{\sigma - \mu}{\sigma + \mu}$ | Produces deterministic per-topic diagnostic feature vectors. |
| **4G/M7** | `app/ml/narratives/` | Sub-clustering (`viewpoints.py`), title/summary generation (`identity.py`), Priority Signal Score (`scoring.py`), promotion (`detector.py`) | Promotes 1..N viewpoint narratives per topic and computes explainable priority scores. |
| **4H** | `app/ml/pipeline/` | `ModelLifecycleManager`, SQLite `InferenceCache`, `run_ml_pipeline()` | Reuses model singletons, caches embeddings/sentiment by SHA-256 keys, exports `MLPipelineResult`. |

---

## 6. Frozen 4G Priority Signal Scoring Formulas

Implemented in `backend/app/ml/narratives/scoring.py`. Every sub-score and composite score is deterministically bounded in $[0.0, 1.0]$:

### 6.1 Component Sub-Scores
1. **Spread ($S_{\text{spread}}$)** — $N_{\text{cross}} = 3.0$, $N_{\text{amp}} = 3.0$:
   $$S_{\text{spread}} = 0.50 \cdot \min\left(\frac{C_{\text{cross}}}{3.0}, 1\right) + 0.30 \cdot R_{\text{fwd}} + 0.20 \cdot \min\left(\frac{A_{\text{amp}}}{3.0}, 1\right)$$
2. **Coordination ($S_{\text{coord}}$)** — $K_{\text{scale}} = 2.0$, $N_{\text{vel}} = 10.0$, default $B_{\text{term}} = 0.50$:
   $$S_{\text{coord}} = 0.50 \cdot \min\left(\frac{M_{\text{synd}}}{\max(M_{\text{non-fwd}}, 1)} \cdot 2.0, 1\right) + 0.30 \cdot \max\left(\frac{B + 1.0}{2.0}, 0\right) + 0.20 \cdot \min\left(\frac{V_{\text{entry}}}{10.0}, 1\right)$$
3. **Reach ($S_{\text{reach}}$)** — $N_{\text{views\_log}} = 6.0$, $N_{\text{fwd\_ratio}} = 0.08$:
   $$S_{\text{reach}} = 0.60 \cdot \min\left(\frac{\log_{10}(\max(V_{\text{total}}, 1))}{6.0}, 1\right) + 0.40 \cdot \min\left(\frac{R_{\text{fwd/view}}}{0.08}, 1\right)$$
4. **Friction ($S_{\text{friction}}$)** — $N_{\text{reply}} = 0.04$, $E_{\text{neg}} = \max(-P_{\text{emoji}}, 0)$, $T_{\text{reply}} = \min(R_{\text{reply/view}} / 0.04, 1)$:
   $$S_{\text{friction}} = 0.45 \cdot R_{\text{text\_neg}} + 0.35 \cdot E_{\text{neg}} + 0.20 \cdot T_{\text{reply}}$$
   *(If text sentiment is unavailable, renormalized over `0.35 * E_neg + 0.20 * T_reply` by `0.55` rather than fabricating neutral text sentiment.)*

### 6.2 Composite Index & Priority Tiers
$$S_{\text{priority}} = 0.30 \cdot S_{\text{spread}} + 0.30 \cdot S_{\text{coord}} + 0.20 \cdot S_{\text{reach}} + 0.20 \cdot S_{\text{friction}}$$

| Priority Tier | Score Threshold | Triage Interpretation |
| :--- | :---: | :--- |
| **`critical`** | $\ge 0.75$ | Urgent multi-channel cascade / severe contention requiring immediate analyst review |
| **`high`** | $0.55 \le S < 0.75$ | High priority triage queue |
| **`elevated`** | $0.35 \le S < 0.55$ | Notable multi-source movement / monitoring tier |
| **`routine`** | $< 0.35$ | Standard baseline cluster |

---

## 7. Multi-Perspective Narrative Intelligence & Viewpoint Branching

Implemented in `backend/app/ml/narratives/viewpoints.py`, `identity.py`, and `detector.py`:
- **Separating Trends from Narratives**: A `TopicRecord` represents the shared conversation topic; `discover_trend_viewpoints()` partitions exact topic messages (`topic_sample_map`) into distinct viewpoint/stance and community branches (`supportive`, `critical`, `skeptical`, `informational` across channel community cohorts such as *Global Breaking News*, *Conflict & Frontline OSINT*, *Cyber Threat Intelligence*, *India & Defence Dispatch*, and *Markets & Policy Feeds*), keeping up to `4` corroborated branches per trend.
- **Log-Damped Evidence Strength ($S_{\text{evidence}}$)**:
  $$S_{\text{evidence}}(k) = 0.40 \cdot \frac{|M_k|}{|M_T|} + 0.25 \cdot \frac{|\text{Ch}(M_k)|}{|\text{Ch}(M_T)|} + 0.20 \cdot \frac{\log_{10}(1 + R_k)}{\log_{10}(1 + R_T)} + 0.15 \cdot \frac{\log_{10}(1 + V_k)}{\log_{10}(1 + V_T)}$$
- **Sibling Linking & Observational Naming**: Dominant viewpoints receive `is_dominant=True` and secondary perspectives receive dotted story IDs (`narrative_XXX_2` → `Story #X.2`), reciprocally linked via `sibling_narrative_ids` while preserving clean observational summaries via `derive_narrative_identity()` and `derive_trend_identity()`.

---

## 8. Temporal Narrative Lineage Tracking

Implemented in `backend/app/temporal/matcher.py`, `tracker.py`, and `store.py`:
- **Deterministic Bipartite Matching**: Matches clusters across chronological snapshots $T_A \to T_B$ using weighted Jaccard similarity across message sets, channel handles, and lexical/entity tokens:
  $$\text{MatchScore}(A, B) = 0.50 \cdot J_{\text{messages}} + 0.25 \cdot J_{\text{channels}} + 0.25 \cdot J_{\text{lexical}}$$
- **Lifecycle State Machine**: Assigns persistent `lineage_XXXXXX` IDs across `NEW`, `PERSISTING`, `WEAKENING`, `DISAPPEARED`, `REAPPEARED` states and appends idempotent transition records to `data/temporal/lineage/lineage_events.jsonl`.

---

## 9. Temporal Kinetics & Emerging Trend Forecasting

Implemented in `backend/app/temporal/kinetics.py` and `backend/app/ml/forecasting/`:
- **Strict Anti-Leakage Causal Guarantee**: All topic representations (`CausalTopicProfile`), publication counts ($N_{24h}$), 6h velocities ($V_{6h}$), and percentiles are computed strictly on records with `published_at <= T`.
- **Walk-Forward Evaluation (`6` cutoffs, $N=523$ candidate instances, Horizon $H=24\text{h}$)**:

| Model | ROC-AUC | PR-AUC | F1 | Precision@5 | Precision@10 |
| :--- | :---: | :---: | :---: | :---: | :---: |
| Volume Alone | 0.7106 | 0.2940 | 0.4000 | 0.6000 | 0.6000 |
| Velocity Alone | 0.6798 | 0.2957 | 0.2644 | 0.6000 | **0.8000** |
| **Production Hybrid: Volume + Velocity (50/50)** | **0.7171** | **0.3544** | **0.4186** | **0.8000** | **0.8000** |

- **Production Formula (`8D.1_production_freeze`)**:
  $$\text{ForecastScore} = 0.50 \cdot \text{Percentile}_{\text{cutoff}}(N_{24h}) + 0.50 \cdot \text{Percentile}_{\text{cutoff}}(V_{6h})$$
- **Enums (`backend/app/schemas/forecasting.py`)**:
  - `ForecastTier`: `STRONG_EMERGENCE`, `MODERATE_EMERGENCE`, `EARLY_SIGNAL`, `LOW_MOMENTUM`
  - `TrajectoryPhase`: `ACCELERATING`, `GROWING`, `PERSISTENT`, `STABLE`, `WEAKENING`, `INSUFFICIENT_DATA`
  - `ConfidenceTier`: `HIGH`, `MEDIUM`, `LOW`, `INSUFFICIENT_DATA`

---

## 10. Security Architecture, JWT Verification & Dual-Persona Segregation

Implemented across **Milestones 9A–9G** ([see full details](MILESTONE_9_AUTH_AND_DUAL_PERSONA_ARCHITECTURE.md)):
1. **Cryptographic Verification (`backend/app/core/auth.py`)**: `SupabaseJWTVerifier` verifies incoming `Authorization: Bearer <token>` JWTs via Supabase asymmetric **JWKS (`RS256`/`ES256`)** or symmetric `SUPABASE_JWT_SECRET` (`HS256`), validating `exp`, `sub`, `iss`, and `aud`.
2. **Untrusted Metadata Rejection**: Role assignment (`UserRole.NTRO_ANALYST` vs `UserRole.PUBLIC_USER`) inspects ONLY server-controlled `app_metadata.role` / `app_metadata.roles` and optional `NTRO_ANALYST_EMAILS` whitelist. Client-editable `user_metadata` is strictly ignored.
3. **Internal Service Auth (`backend/app/api/deps.py`)**: Trusted background workers (e.g., the Telegram Bot) authenticate with constant-time comparison (`secrets.compare_digest`) against `X-Internal-Service-Key`.
4. **Public vs. NTRO Route Segregation (`public.py` + `routes.tsx`)**:
   - `/api/v1/public/*` serves sanitized public trend summaries and emerging forecasts without raw message bodies, channel IDs, coordination diagnostics, or internal coordinates.
   - Frontend enforces dual shells: `PublicShell` (`/trends`, `/emerging-trends`, `/login`, `/signup`) vs `ProtectedRoute(requiredRole="ntro_analyst")` + `NtroShell` (`/console/*`).

---

## 11. FastAPI Backend Serving Specification

All **11 router groups** mount under `settings.api_prefix` (`/api/v1` in `backend/app/api/v1/__init__.py`) with unified `ErrorEnvelope` exception handling (`app/main.py`):

| Router Module | Endpoints | Auth Policy |
| :--- | :--- | :--- |
| `public.py` | `GET /api/v1/public/trends`<br>`GET /api/v1/public/trends/{topic_id}`<br>`GET /api/v1/public/forecasting/emerging-trends` | Sanitized public access |
| `health.py` | `GET /api/v1/health` | Open operational readiness |
| `trends.py` | `GET /api/v1/trends`<br>`GET /api/v1/trends/{trend_id}`<br>`GET /api/v1/trends/{trend_id}/graph`<br>`GET /api/v1/trends/{trend_id}/sentiment` | Open / dual-persona compatible (`Topic` & `Trend` IDs accepted) |
| `topics.py` | `GET /api/v1/topics`<br>`GET /api/v1/topics/{topic_id}`<br>`GET /api/v1/topics/{topic_id}/graph`<br>`GET /api/v1/topics/{topic_id}/sentiment` | Open cluster browsing & compatibility routes |
| `forecasting.py` | `GET /api/v1/forecasting/emerging-trends`<br>`GET /api/v1/forecasting/status` | Precomputed forecast serving (`mtime` cache) |
| `analytics.py` | `GET /api/v1/analytics`<br>`GET /api/v1/analytics/overview` | `Depends(require_ntro_analyst)` |
| `narratives.py` | `GET /api/v1/narratives`<br>`GET /api/v1/narratives/{narrative_id}`<br>`GET /api/v1/narratives/{narrative_id}/sentiment` | `Depends(require_ntro_analyst)` |
| `messages.py` | `GET /api/v1/messages`<br>`GET /api/v1/messages/{message_id:path}`<br>`POST /api/v1/messages/triage` | `Depends(require_ntro_analyst)` |
| `pipeline.py` | `GET /api/v1/pipeline/status` (open)<br>`GET /api/v1/pipeline/metrics` | `/metrics`: `Depends(require_ntro_analyst)` |
| `temporal.py` | `GET /api/v1/temporal/status` (open)<br>`GET /api/v1/temporal/snapshots`<br>`GET /api/v1/temporal/narratives`<br>`GET /api/v1/temporal/narratives/{lineage_id}`<br>`GET /api/v1/temporal/narratives/by-narrative/{narrative_id}` | `/snapshots`, `/narratives*`: `Depends(require_ntro_analyst)` |
| `stream.py` | `WS /api/v1/ws/live`<br>`GET /api/v1/stream/channels`<br>`POST /api/v1/stream/simulate` | `WS` inspects `?token` / `X-Internal-Service-Key` for role; `/channels` & `/simulate`: `Depends(require_ntro_analyst)` |

---

## 12. Frontend Architecture

Built with **React 18.3.1**, **TypeScript 5.7.2**, **Vite 6.0.3**, **Tailwind CSS 3.4**, **Three.js 0.186**, **Apache ECharts 6.1**, **`@xyflow/react` 12.11**, **`cmdk`**, and **`@tanstack/react-table`**:

- **Standalone Landing (`/`, `/home`, `/landing`)**: Interactive Three.js 3D Globe with animated event coordinates and non-overlapping popup callouts (`LandingPage.tsx`, `LandingGlobe.tsx`).
- **Public Portal (`PublicShell`)**: `/trends`, `/trends/:id`, `/emerging-trends`, `/login`, `/signup`, `/unauthorized`.
- **Protected Console (`NtroShell`, `/console/*`)**:
  - `overview`: Live corpus KPIs, Priority Spectrum, Sentiment Donut, and interactive **Trend Orbit** top-10 carousel (`#1/10–#10/10`).
  - `trends` & `trends/:id`: Top & bottom pagination across `331` trends, **`Headlines Only` / `Expand Stories`** toggle, and **`View all N narratives`** branch switcher.
  - `narratives` & `narratives/:id`: Ranked multi-angle stories, 4G sub-score radar, sentiment timeline, and sibling perspective chips.
  - `communities` & `communities/:id`: Cohort intelligence aggregated across monitored sources (`channelRegistry.ts`).
  - `propagation`: React Flow cascade graph + paginated **Cascade List** (`Story #` / `Topic #`, human headlines, resolved channel names, stance & tier pills).
  - `alerts`, `explorer`, `emerging-trends`, `settings`.
- **Semantic Guardrails**: Verified via `telemetryIntegration.test.js` & `forecastingFrontend.test.js` (`node --test`): zero frontend priority score computation, explicit `SentimentProfile.is_available` handling, and prohibited CIB/threat phrasing checks.

---

## 13. Operational Telegram Bot Worker (`backend/app/bot/`)

Implemented with **Aiogram 3.x** as a separate process isolated from Uvicorn `--reload`:

```text
backend/app/bot/
├── config.py                  # BotSettings (TELEGRAM_BOT_TOKEN, TELEGRAM_ALERT_CHAT_ID, INTERNAL_SERVICE_KEY)
├── client.py                  # Bot & Dispatcher factory
├── main.py                    # Async long-polling loop + WebSocketAlertListener startup
├── handlers/
│   ├── commands.py            # /start, /help, /status, /narratives, /trends, /forecast, /channels, /search
│   ├── triage.py              # Intercepts forwarded posts/private text -> POST /api/v1/messages/triage
│   └── callbacks.py           # Inline shortcuts (cmd:narratives, cmd:trends) & local URL safety popups
└── services/
    ├── alert_listener.py      # Subscribes to ws://127.0.0.1:8000/api/v1/ws/live
    └── backend_client.py      # Async httpx client sending X-Internal-Service-Key
```

---

## 14. Complete Source & Script Reference Map

- **`backend/scripts/collect_seed_channels.py`**: Initial seed collection helper.
- **`backend/scripts/run_incremental_collection.py`**: Bounded incremental collection + checkpoint/manifest updates.
- **`backend/scripts/generate_corpus_and_run_ml.py`**: Synthetic 200-msg corpus + ML smoke runner.
- **`backend/scripts/generate_analytics_snapshot.py`**: Immutable timestamped 4A–4H analytics snapshot generator.
- **`backend/scripts/update_temporal_lineage.py`**: Executes cross-snapshot Jaccard matching & updates `lineage_state.json` / `lineage_events.jsonl`.
- **`backend/scripts/validate_8a_kinetics.py`** & **`smoke_test_engagement_observations.py`**: Empirical temporal kinetics & engagement observation verification.
- **`backend/scripts/run_milestone_8b.py`**, **`run_milestone_8c_backtest.py`**, **`run_milestone_8d_forecast.py`**: Forecasting cohort prep, 6-cutoff walk-forward evaluation, and production artifact export.
- **`backend/scripts/start_full_stack.ps1`**: Launches Backend API, Vite UI, and Telegram Bot worker cleanly across Windows PowerShell terminals.

---

## 15. Local Reproducibility & Verification Commands

```powershell
# 1. Setup & Backend Tests (from backend/)
.\.venv\Scripts\Activate.ps1
pytest --collect-only -q        # 424 tests collected across 54 files
pytest -q                       # Full offline backend suite

# 2. Frontend Build & Tests (from frontend/)
npm run build                   # tsc + vite build -> dist/
npm test                        # 46 tests across 4 files via node --test

# 3. Runtime Services
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload    # Backend (from backend/)
python -m app.bot.main                                         # Bot Worker (from backend/)
npm run dev                                                    # Frontend on :3000 (from frontend/)
```
