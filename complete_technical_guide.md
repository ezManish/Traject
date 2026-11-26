# TRAJECT: Complete Technical Architecture & Engineering Reference Guide

[![Architecture Guide](https://img.shields.io/badge/Architecture-Authoritative%20Reference%20v3.0-2563EB?style=for-the-badge&logo=googledocs&logoColor=white)](docs/COMPLETE_TECHNICAL_GUIDE.md)
[![Milestones](https://img.shields.io/badge/Milestones-1%20to%209G%20Complete-059669?style=for-the-badge)](docs/COMPLETE_TECHNICAL_GUIDE.md)
[![Tests](https://img.shields.io/badge/Tests-424%20Backend%20%7C%2046%20Frontend-10B981?style=for-the-badge)](README.md#9-testing--quality-assurance)

> [!NOTE]
> The complete, authoritative engineering specification is maintained at [`docs/COMPLETE_TECHNICAL_GUIDE.md`](docs/COMPLETE_TECHNICAL_GUIDE.md).
>
> Refer to that guide for verified, code-grounded documentation covering:
> - **Data Contracts & Storage**: Exact 27-field `CanonicalMessage` Pydantic v2 schema, Snappy Apache Parquet persistence (`telegram_messages.parquet`, `telegram_engagement_observations.parquet`), and 4-gate first-occurrence deduplication.
> - **Multi-Platform Ingestion**: Telegram MTProto (`70` channels across `9` domains in `backend/config/telegram_sources.json`), Discord REST collector, Meta Threads collector, and 100% offline JSONL replayers.
> - **ML Pipeline (`4A–4H`) & Multi-Perspective Intelligence (`Milestone 7`)**: Seeded `langdetect`, `paraphrase-multilingual-MiniLM-L12-v2` (384d) + HDBSCAN + c-TF-IDF, CardiffNLP RoBERTa / XLM-RoBERTa sentiment with SQLite caching, frozen 4G Priority Signal Scoring, and $1\text{ Trend} \rightarrow 1..N\text{ Narratives}$ viewpoint branching.
> - **Temporal Lineage & Forecasting (`6E–6F`, `8A–8E`)**: Bipartite Jaccard narrative continuity state machine and causal `volume_velocity_hybrid` 24h/6h emerging trend forecasts.
> - **Serving, Security & Consumers (`5A–9G`)**: FastAPI `/api/v1` (11 router groups, Supabase JWKS/HS256 JWT + `X-Internal-Service-Key` RBAC, `/api/v1/public/*` strict data segregation), bidirectional WebSocket streaming (`/api/v1/ws/live`), Dual-Persona React 18 UI (`PublicShell` + `/console/*` `NtroShell`), and standalone Aiogram `3.x` Telegram Bot.
