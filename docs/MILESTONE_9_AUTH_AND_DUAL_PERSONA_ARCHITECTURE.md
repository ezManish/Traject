# MILESTONES 9A–9G: AUTHENTICATION, CRYPTOGRAPHIC RBAC & DUAL-PERSONA ARCHITECTURE

**Project:** TRAJECT / TESSERA  
**Scope:** Milestones 9A through 9G (`feat(auth): implement dual-persona architecture, Supabase auth, and data segregation`)  
**Status:** IMPLEMENTED, VERIFIED, TESTED (`test_backend_auth_9b.py`, `test_data_segregation_9c.py`, `authFoundation.test.js`, `dualPersonaRouting.test.js`)

---

## 1. Purpose & Security Objectives

TRAJECT serves two distinct user personas from the same unified platform without duplicating analytics pipelines or compromising institutional intelligence:

1. **Public / Open Consumer (`UserRole.PUBLIC_USER`)**: Views the interactive 3D Earth Globe landing view, sanitized trending conversation topics, and forward-looking emerging trend forecasts. Zero access to raw Telegram/platform posts, author/channel identities, propagation topologies, coordination indicators, or internal telemetry.
2. **NTRO Institutional Analyst (`UserRole.NTRO_ANALYST`)**: Unlocks full investigative consoles (`/console/*`), explainable 4G sub-scores, multi-perspective viewpoint dossiers, community co-occurrence networks, forward/amplification cascades, real-time alert queues, raw message inspection, and live Telegram Bot / API triage.

---

## 2. Implementation Layers Across Milestones 9A–9G

### Milestone 9A — Frontend Supabase Authentication Foundation
- **Browser Client ([`frontend/src/auth/supabaseClient.ts`](../frontend/src/auth/supabaseClient.ts))**: Uses `@supabase/supabase-js` with public `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (loaded from repository root `.env`).
- **Session Context ([`frontend/src/auth/AuthContext.tsx`](../frontend/src/auth/AuthContext.tsx))**: Hydrates Supabase session tokens safely and fails closed when credentials are omitted without fabricating fake analyst roles.
- **Auth UI**: [`LoginPage.tsx`](../frontend/src/pages/Auth/LoginPage.tsx), [`SignupPage.tsx`](../frontend/src/pages/Auth/SignupPage.tsx), and [`UnauthorizedPage.tsx`](../frontend/src/pages/Auth/UnauthorizedPage.tsx) enforce email/password-only flows with zero client-side role pickers.

### Milestone 9B — Backend Cryptographic JWT Verification & RBAC
- **Verifier ([`backend/app/core/auth.py`](../backend/app/core/auth.py))**: `SupabaseJWTVerifier` supports asymmetric **JWKS (`RS256`, `ES256`)** via `PyJWKClient` (cached 1h TTL) and symmetric `HS256` via `SUPABASE_JWT_SECRET`, enforcing signature, `exp`, `sub`, `iss` (`SUPABASE_ISSUER`), and `aud` (`SUPABASE_AUDIENCE`).
- **Trusted Role Resolution Invariants**:
  1. Client-editable `user_metadata` is **strictly ignored** and rejected as an authorization claim.
  2. Primary authority inspects server-controlled `app_metadata.role` (`ntro_analyst`, `ntro`, `analyst`) and `app_metadata.roles`.
  3. Secondary authority checks the backend-configured `NTRO_ANALYST_EMAILS` whitelist (`APISettings`).
  4. All other authenticated tokens default strictly to `UserRole.PUBLIC_USER`.
- **Internal Service Key ([`backend/app/api/deps.py`](../backend/app/api/deps.py))**: Trusted daemon clients (e.g., `app/bot/services/backend_client.py`) authenticate via `X-Internal-Service-Key` validated with constant-time `secrets.compare_digest`.
- **Route Dependencies**:
  - `get_current_user`: Rejects missing/malformed/expired tokens with `HTTP 401 Unauthorized`.
  - `require_ntro_analyst`: Rejects `public_user` tokens with `HTTP 403 Forbidden`.

### Milestones 9C–9G — Data Segregation & Dual-Persona Routing
- **Strict Public API ([`backend/app/api/v1/public.py`](../backend/app/api/v1/public.py) & [`backend/app/schemas/api/public.py`](../backend/app/schemas/api/public.py))**:
  - `GET /api/v1/public/trends`
  - `GET /api/v1/public/trends/{topic_id}`
  - `GET /api/v1/public/forecasting/emerging-trends`
  - Every DTO uses `ConfigDict(extra="forbid")` and omits `sample_message_ids`, `origin_channels`, `broadcasting_channels`, `coordination_signals`, sub-scores, and telemetry latencies.
- **Protected Institutional Routers**: `analytics.py`, `narratives.py`, `messages.py`, `pipeline.py` (`/pipeline/metrics`), `temporal.py` (`/snapshots`, `/narratives*`), and `stream.py` (`/stream/channels`, `/stream/simulate`) enforce `Depends(require_ntro_analyst)`.
- **Role-Aware WebSocket Hub ([`backend/app/services/streaming_manager.py`](../backend/app/services/streaming_manager.py))**:
  - `WS /api/v1/ws/live` inspects `?token=<jwt>` or `X-Internal-Service-Key` / `?service_key=` to assign socket clearance (`ntro_analyst` vs `public_user`).
  - `get_recent_history(role)` and `broadcast(..., ntro_only=True)` prevent sensitive `alert_triggered` and `message_ingested` events from reaching unverified/public sockets.
- **Frontend Shells & Routing ([`frontend/src/app/routes.tsx`](../frontend/src/app/routes.tsx))**:
  - `PublicShell` wraps `/trends`, `/trends/:id`, `/emerging-trends`, and auth pages.
  - `ProtectedRoute(requiredRole="ntro_analyst")` guards `/console/*` (`NtroShell`), redirecting unauthenticated/public users cleanly to `/login` or `/unauthorized`.
  - `RoleContext.tsx` derives active console access strictly from trusted verified metadata, and `resolveAppRoute()` keeps in-console links inside `/console/*`.

---

## 3. Automated Security & Segregation Test Coverage

| Test Suite | Tests | Verified Invariants |
| :--- | :---: | :--- |
| [`backend/tests/test_backend_auth_9b.py`](../backend/tests/test_backend_auth_9b.py) | 18 | Rejects missing/expired/tampered JWTs (`401`), blocks client `user_metadata` role injection (`403`), enforces JWKS/HMAC verification, internal service keys, and endpoint RBAC across `/analytics`, `/narratives`, `/messages`, `/pipeline/metrics`, `/temporal`. |
| [`backend/tests/test_data_segregation_9c.py`](../backend/tests/test_data_segregation_9c.py) | 4 | Guarantees `/api/v1/public/trends`, `/public/trends/{id}`, and `/public/forecasting/emerging-trends` succeed anonymously while leaking zero channel handles, message text, or internal coordination metrics. |
| [`frontend/tests/authFoundation.test.js`](../frontend/tests/authFoundation.test.js) | 8 | Audits absence of `switchPersona` or `localStorage` spoofing, enforces email+password-only signup/login, verifies `.env.example` safety. |
| [`frontend/tests/dualPersonaRouting.test.js`](../frontend/tests/dualPersonaRouting.test.js) | 6 | Verifies strict `PublicShell` vs `NtroShell` route segregation, `ProtectedRoute` gating on `/console/*`, and `RoleContext` zero-spoofing rules. |
