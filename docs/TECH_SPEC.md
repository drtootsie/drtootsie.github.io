# Technical Specification — `drtootsie.github.io` (`pepperpancoast.com`)

## 1. System Architecture

- **Frontend Stack:** React `18.3.1`, Vite `7.3.0` (`base: './'` in `vite.config.js`), Bootstrap `5.3.9` / `react-bootstrap` `2.10.10`, `react-router-dom` `7.18.7` (`HashRouter`), and `mermaid` `12.4.1`.
- **Shell & Routing (`src/App.jsx`, `src/components/Layout.jsx`):**
  - `MetroThemeProvider` wraps sticky `exec-navbar` and `<Outlet />` (`FULL_BLEED_ROUTES` + `/projects/fhir-radar*`, `/projects/gaming-dna*`, `/projects/games*`).
  - 17 routes: `/`, `/about`, `/blog`, `/hub`, `/projects`, `/projects/clue`, `/projects/kids-corner`, `/projects/quakers-track`, `/projects/endurance-lab` (alias `fitness`), `/projects/gaming-dna` (alias `games`), `/projects/fhir-radar`, `/projects/fhir-radar/:ruleId`, `/projects/convert`, `/projects/story-time`, `/projects/mocktail-recipes`, `/projects/murdoku`.
- **Automated Data Pipelines:**
  - `sync_track_stats.py`: Scrapes MileSplit team ID `14717` (`https://ri.milesplit.com/teams/14717-moses-brown-school/results`) via `window.initialState` JSON or HTML `<table>` fallback, caps `recent_performances` at 15, and writes `src/data/track_stats.json`. Triggered daily at `03:00 UTC` via `.github/workflows/sync_stats.yml` pushing to `develop`.
  - Automated exporters update `fitness_stats.json`, `gaming_stats.json`, and `fhir_radar.json` in `src/data/` and `public/data/` on `develop`.
- **CI/CD (`.github/workflows/deploy.yml`, `snapshot-ci.yml`):**
  - Push/PR on `develop` runs `npm test` (Vitest), Python `unittest`, `npm run build`, Playwright `smoke.spec.mjs`, `workflows.spec.mjs`, and `visual-diff.mjs --bootstrap-if-missing` (`.visual-baselines` cached via `actions/cache@v6`).
  - Non-PR runs deploy `./dist` to `gh-pages` via `peaceiris/actions-gh-pages@v4`.

## 2. Key Data Models & Contracts

- **`src/data/resume.json` & `src/data/posts.json`:**
  - `resume`: `{ basics, impactMetrics, work, education, skills, projects }`.
  - `posts`: Array of `{ id, title, date (YYYY-MM-DD), aiAuthored, aiNote, summary, tags, content }`.
- **`src/data/track_stats.json`:**
  - `{ recent_performances: [{ athlete, grade, event, mark, meet, date, rank, state_qualified }], full_meet_archive, meet_schedule, roster: { boys, girls } }`.
- **`src/data/fitness_stats.json` (`schema_version: "1.0.0"`):**
  - `{ exported_at, exported_at_ct, athlete, scorecard, today_mission, goal_tracking, at_risk_focus, consistency_heatmap (84 days, armor_last_7d), training_balance (30d/90d/ytd), pr_shelf, race_projection, weekly_compliance (7d), fitness_form_curve, cycling_guardrail_calendar (7d), modality_tracking, speed_trends, monthly_tracker, roadmap_2027, shoe_rotation, benchmarks, recent_activities }`.
- **`src/data/gaming_stats.json` (`schema_version: "1.0.0"`):**
  - `{ connections: { nintendo, xbox }, summary, dna: { mode, dominant_pillar, pillars }, games: [{ id, title, platform, device_type, total_minutes, hours, duration_label, first_played_date, last_played_date, pillars, pillar_badges, verdict, image_url, rank, share_pct, bar_pct }], insights, recommendations, catalog_stats, server_prefs: { wishlisted, played_override } }`.
  - Client state persisted in `localStorage` under `PREFS_STORAGE_KEY = 'pp_gaming_dna_prefs_v1'`.
- **`src/data/fhir_radar.json` (`schema_version: "1.0.0"`):**
  - `{ synced_at, sync_date, market_lens, summary_metrics, personas, requirements: [{ id, code, title, agency, status, urgency, deadline, due_dates, workflow_diagram, impacted_integrations, engineering_impact, testability, ... }], tracked_releases, federal_register_feed, content_hash }`.
  - `buildMermaidSequenceDiagram(workflow_diagram)` (`src/components/FhirRadar/mermaidBuilder.js`) generates Mermaid `sequenceDiagram` markup.
- **Client Deduction Engine (`src/hooks/useClueEngine.js`):**
  - `solveClueKnowledge(config, myCards, turns)` computes the player/envelope knowledge matrix (`1` owned, `-1` eliminated, `0` unknown).

## 3. Privacy, WCAG & Deployment Invariants

- **PII & Telemetry Sanitization:** Public feeds (`fitness_stats.json`, `gaming_stats.json`, `fhir_radar.json`) exclude account handles (`gamertag`, `nickname`), platform IDs (`xuid`, `nsuid`, `title_id`), private identifiers, and granular activity time-of-day timestamps (`gaming_stats.json` exposes date-only `first_played_date`/`last_played_date` and `last_sync_date`).
- **Snapshot Masking (`src/testing/snapshotNormalizer.js`):** Dynamic synced elements carry `data-snapshot-mask` so `maskTaggedSubtrees`, `maskDynamicValues`, and `extractStructuralSkeleton` mask volatile values (`[MASKED]`, `<NUM>`, `<METRIC>`, `<DATE>`) without breaking DOM balance.
- **WCAG 2.1 AA Contrast (`>= 4.5:1`):** Enforced across all routes and interactive states by `src/__tests__/a11y.test.jsx` (jsdom `axe-core`) and `e2e/smoke.spec.mjs` + `e2e/workflows.spec.mjs` (Playwright `@axe-core/playwright` with `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`; critical/serious violations fail CI).
- **Branch & Artifact Discipline:** All development and automated metric syncs target `develop`; `gh-pages` is CI-only (`deploy.yml`). `.visual-baselines/`, `test-results/`, and `*.png` diff artifacts must never be committed.

## 4. Verification Commands

```bash
npm test                                           # Vitest unit, a11y, snapshot & pixelDiff tests
python3 -m unittest discover -s tests -v           # Python MileSplit sync tests
npm run build                                      # Production Vite bundle -> dist/
npm run preview -- --host 127.0.0.1 --port 4173 &  # Serve built bundle for Playwright
SMOKE_URL=http://127.0.0.1:4173 node e2e/smoke.spec.mjs
SMOKE_URL=http://127.0.0.1:4173 node e2e/workflows.spec.mjs
```
