# TRAJECT Web Application (Public Portal & NTRO Analyst Console)

<div align="center">

[![React Version](https://img.shields.io/badge/React-18.3.1-61DAFB?style=for-the-badge&logo=react&logoColor=black)](package.json)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](tsconfig.json)
[![Vite](https://img.shields.io/badge/Vite-6.0-646CFF?style=for-the-badge&logo=vite&logoColor=white)](vite.config.ts)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](tailwind.config.js)
[![Three.js](https://img.shields.io/badge/3D_Globe-Three.js-000000?style=for-the-badge&logo=threedotjs&logoColor=white)](src/pages/Landing/)
[![Apache ECharts](https://img.shields.io/badge/Charts-Apache%20ECharts-AA344D?style=for-the-badge&logo=apache-echarts&logoColor=white)](src/components/ui/charts/)
[![React Flow](https://img.shields.io/badge/Topology-@xyflow/react-FF0072?style=for-the-badge)](src/components/ui/graph/)
[![Tests](https://img.shields.io/badge/Tests-46%20Passed-10B981?style=for-the-badge)](tests/)
[![License](https://img.shields.io/badge/License-MIT-gray?style=for-the-badge)](package.json)

**Dual-Persona React + TypeScript Frontend for Social Media Analytics, Multi-Perspective Narrative Intelligence & Emerging Trend Forecasting**  
*Smart India Hackathon (SIH) 2026 — Problem Statement 26152 (NTRO)*

</div>

---

## 1. Architecture Overview

The TRAJECT frontend enforces clean **dual-persona segregation** (`Milestones 9A–9G`):
1. **Public Portal (`PublicShell`)**: Open interactive access to the 3D Earth Globe landing view (`/`), high-level public trends (`/trends`, `/trends/:id`), sanitized emerging trend forecasts (`/emerging-trends`), and authentication views (`/login`, `/signup`).
2. **NTRO Analyst Console (`ProtectedRoute` + `NtroShell`, `/console/*`)**: Protected operational intelligence workstation gated strictly by verified Supabase JWT claims (`app_metadata.role` / `NTRO_ANALYST_EMAILS`, never client-controlled `user_metadata` or `localStorage`).

```text
FastAPI REST (/api/v1) ───────────┐
                                  ├──→ apiClient + AuthContext ──→ PublicShell (/trends, /emerging-trends)
WebSocket Stream (/ws/live) ──────┘    + LiveStreamContext       └──→ NtroShell (/console/*)
```

---

## 2. Route & View Architecture

### Standalone & Public Routes (`PublicShell`)
- **`/`, `/home`, `/landing`**: Interactive **Three.js 3D Earth Globe** landing view with animated spatial coordinates and non-overlapping trend callouts (`LandingPage.tsx`, `LandingGlobe.tsx`).
- **`/trends`, `/trends/:id`**: Sanitized topic overview with top & bottom pagination, **`Headlines Only` / `Expand Stories`** toggle, c-TF-IDF keyword chips, and volume series.
- **`/emerging-trends`**: Forward-looking 24h & 6h emerging trend forecasts (`STRONG_EMERGENCE`, `MODERATE_EMERGENCE`, `EARLY_SIGNAL`, `LOW_MOMENTUM`).
- **`/login`, `/signup`, `/unauthorized`**: Supabase email/password authentication without client-side role pickers.

### Protected NTRO Console (`/console/*`)
- **`/console/overview`**: Live corpus counters (`10,444+` messages, `331` trends, `712` narratives), priority attention breakdown (`CRITICAL`, `HIGH`, `ELEVATED`, `ROUTINE`), sentiment donut, and multi-trend **Trend Orbit** top-10 switcher (`#1/10–#10/10`).
- **`/console/trends`, `/console/trends/:id`**: Multi-perspective trend trees displaying each cluster's dominant story alongside **`View all N narratives`** expansion across distinct community/stance angles (`Story #`, `Topic #` formatting).
- **`/console/narratives`, `/console/narratives/:id`**: Prioritized story triage queue with 4G sub-score radar (`Spread`, `Potential Coordination`, `Observed Reach`, `Friction`), evidence-density labels, RoBERTa sentiment distribution, and sibling angle links.
- **`/console/communities`, `/console/communities/:id`**: Channel cohort profiles using the 50+ channel registry (`channelRegistry.ts`) and cross-channel co-occurrence graphs.
- **`/console/propagation`**: Dual-mode **Flow Graph** (`@xyflow/react`) and paginated **Cascade List** (`Story #` / `Topic #`, human-readable statements, resolved origin/amplifying channels, stance & tier pills).
- **`/console/alerts`**: Priority alert triage workflow with live WebSocket toast notifications.
- **`/console/explorer`**: Searchable tabular inspection of normalized `CanonicalMessage` records and raw JSON payloads (`@tanstack/react-table`).
- **`/console/settings` & `/console/emerging-trends`**: Runtime metrics and analyst forecast details.

---

## 3. Semantic & Security Invariants

Verified automatically via Node tests (`tests/telemetryIntegration.test.js`, `tests/forecastingFrontend.test.js`, `tests/authFoundation.test.js`, `tests/dualPersonaRouting.test.js`):
- **Zero Frontend Score Fabrication**: Priority Signal Scores and Emerging Trend Scores originate exclusively from backend artifacts; client code only formats backend outputs (`formatPercent(..., alreadyPercent)` distinguishes `[0, 1]` ratios from `[0, 100]` dataset percentages).
- **Non-Accusatory Wording**: Coordination signals are explicitly framed as indicators for analyst review rather than proof of coordinated inauthentic behavior (CIB).
- **Zero Client-Side Role Escalation**: No `switchPersona`, `localStorage` role spoof, or signup role selector exists anywhere in production code; `resolveAppRoute()` preserves `/console` context safely during in-console navigation.

---

## 4. Environment Configuration (`envDir: '../'`)

`vite.config.ts` loads environment variables directly from the **repository root `.env`** (`envDir: '../'`), and configures the dev proxy `/api` → `http://127.0.0.1:8000` (`ws: true`). Reference [`.env.example`](../.env.example) or [`frontend/.env.example`](.env.example):

```env
VITE_API_BASE_URL=http://localhost:8000/api/v1
VITE_USE_MOCK_DATA=false
VITE_REFRESH_INTERVAL=30000
VITE_APP_MODE=development
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your_supabase_anon_publishable_key_here
```

Only `VITE_*` variables are bundled into browser code; backend secrets (`SUPABASE_JWT_SECRET`, `INTERNAL_SERVICE_KEY`, `TELEGRAM_API_HASH`) are never exposed to the client.

---

## 5. Development, Build & Test Commands

```powershell
# From frontend/ directory:
npm install          # Install dependencies
npm run dev          # Launch Vite dev server on http://localhost:3000
npm run build        # Run tsc typecheck + Vite production build into dist/
npm run preview      # Preview production build
npm test             # Run all 46 integration & security tests (node --test tests/*.test.js)
```

- **Current Automated Test Coverage (`46/46` Passing)**:
  - `tests/authFoundation.test.js` (`8` tests)
  - `tests/dualPersonaRouting.test.js` (`6` tests)
  - `tests/forecastingFrontend.test.js` (`13` tests)
  - `tests/telemetryIntegration.test.js` (`19` tests)

For complete REST and WebSocket contracts, see [`docs/api-contract.md`](docs/api-contract.md).
