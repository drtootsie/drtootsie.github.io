# AGENTS.md — drtootsie.github.io

## Purpose & Stack

Personal website (`pepperpancoast.com`) built with React 18, Vite 7, Bootstrap 5 / React-Bootstrap, React Router 7, Vitest, Playwright + `@axe-core/playwright`, and a Python MileSplit track-stats sync (`sync_track_stats.py`).

## Key Entrypoints & Directories

- `src/App.jsx`, `src/main.jsx`, `src/pages/` (`Home.jsx`, `About.jsx`, `Blog.jsx`, `InteractiveHub.jsx`, `projects/`) — App routes and pages.
- `src/data/` — Dynamic JSON data (`resume.json`, `posts.json`, `fitness_stats.json`, `gaming_stats.json`, `fhir_radar.json`, `track_stats.json`).
- `src/__tests__/` — Vitest unit, accessibility (`a11y.test.jsx`), and snapshot tests.
- `e2e/` — Playwright specs (`smoke.spec.mjs`, `workflows.spec.mjs`, `snapshots.spec.mjs`, `visual-diff.mjs`).
- `sync_track_stats.py` & `tests/test_sync_track_stats.py` — Moses Brown MileSplit scraper and Python unittest suite.
- `.github/workflows/deploy.yml` — CI test gate and GitHub Pages deployment from `develop`.

## Build, Test & Deploy Commands

```bash
npm run dev                                        # Local Vite dev server (port 5173)
npm run build                                      # Production build to dist/
npm test                                           # Vitest suite (src/__tests__)
python3 -m unittest discover -s tests -v           # Python track-stats tests
npm run preview -- --host 127.0.0.1 --port 4173 &  # Preview server for Playwright
SMOKE_URL=http://127.0.0.1:4173 node e2e/smoke.spec.mjs
SMOKE_URL=http://127.0.0.1:4173 node e2e/workflows.spec.mjs
```

## Guardrails

- **Branching:** Always work on `develop`; never edit `gh-pages` directly (managed by GitHub Actions).
- **Telemetry & Privacy:** Public JSON feeds (`fitness_stats.json`, `gaming_stats.json`, `fhir_radar.json`) must exclude PII, gamertags/handles, IDs (`xuid`, `nsuid`, `title_id`), and time-of-day timestamps.
- **UI & Visual Testing:** Dynamic synced values in React must carry `data-snapshot-mask` and meet `>= 4.5:1` WCAG 2.1 AA contrast. Never commit `.visual-baselines/`, `test-results/`, or `*.png` diff artifacts.
