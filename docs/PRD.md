# Product Requirements Document (PRD) — `drtootsie.github.io` (`pepperpancoast.com`)

## 1. Product Goal

Serve as Paul ("Pepper") Pancoast's personal engineering leadership portfolio, healthcare interoperability intelligence hub, and interactive labs/family showcase hosted at `www.pepperpancoast.com` (`public/CNAME`). The single-page application pairs an executive resume and technical blog with live-synced telemetry dashboards and client-side games/utilities.

## 2. Target Users

- **Engineering & Healthcare Leadership Peers / Recruiters:**
  - Review career timeline (`Home.jsx`), quantified impact metrics (`resume.json`), and engineering/AI articles (`Blog.jsx`, `posts.json` with `aiAuthored` disclosure).
- **Health-IT Architects & Product Engineers:**
  - Inspect `FhirRadar` and `FhirRadarDetail` regulatory timelines, Mermaid sequence workflows, impacted integrations, and copyable Jira briefs (`buildJiraBrief`).
- **Coaches, Athletes & Family Visitors:**
  - Track Moses Brown Track & XC results (`MosesBrownTrack`), run `ClueTracker` / `Murdoku` deductions, or use `InteractiveHub`, `KidsCorner`, `StoryTime`, `PlaylistConverter`, and `MocktailRecipes`.

## 3. Current Feature Inventory (Verified in Code)

### Executive Portfolio (`/`, `/#/about`, `/#/blog`, `/#/projects`)

- `Home.jsx`: Pre-expands current Senior Director role, provides `Expand All`/`Collapse All` career timeline (`resume.json`), skill groups (`CORE_SKILL_LIMIT = 5`), and executive project highlights.
- `Blog.jsx`, `About.jsx`, and `GitHubProjects.jsx`: Tag/text filtering across `posts.json` with Bootstrap modal reader, biography, and open-source project showcase.

### FHIR & Interop Regulatory Radar (`/#/projects/fhir-radar`, `/#/projects/fhir-radar/:ruleId`)

- Persona, urgency, and text filtering across 8 regulatory requirements (`fhir_radar.json`: e.g., `CMS-0057-F`, `TEFCA QTF / FHIR`), plus `tracked_releases` and `federal_register_feed`.
- Deep-dive rule views render Mermaid sequence diagrams (`FhirWorkflowDiagram`, `buildMermaidSequenceDiagram`), integration/resource tables, and `buildJiraBrief` Markdown export.

### Endurance Telemetry Lab (`/#/projects/endurance-lab`, `/#/projects/fitness`)

- Windows 8 Live Tile Start Screen (`MetroThemeContext`, `LiveTile`) with pause, peek back faces, and light/dark canvas toggle.
- 8 URL-synced views (`APP_VIEWS`, `?view=`): Today's Mission, At-Risk Sentinel & ACWR What-If Simulator, Trends & Tracker (CTL/ATL/TSB + 48h cycling guardrail), Race & Split Planner + Celiac Fueling, 80/20 & Engine, Tendon Armor, Shoe Rotation, and 84-day Heatmap/PR Shelf (`fitness_stats.json`).

### Gaming DNA & Discovery Lab (`/#/projects/gaming-dna`, `/#/projects/games`)

- 4 DNA pillars, 5 anti-bloat guardrails, unplayed recommendation filters, `localStorage` wishlist/played/hidden persistence (`PREFS_STORAGE_KEY`), and paginated (`LIBRARY_PAGE_SIZE = 30`) searchable Lifetime Library (`gaming_stats.json`).

### Quakers Track Analytics & Family/Game Suite

- `MosesBrownTrack` (`/#/projects/quakers-track`): Moses Brown Track & XC scoreboard, meet archive, schedule, and boys/girls rosters (`track_stats.json`, synced daily via `sync_track_stats.py`).
- Interactive tools & games: `ClueTracker` (`solveClueKnowledge`), `Murdoku` (`TEMPLATES`, 9x9 logic grid), `PlaylistConverter`, `InteractiveHub` (`PugglePatrol`, `AdventureLog`, `MocktailMixer`, `MurdokuTeaser`), `KidsCorner` (`BlockFit`, `EmojiMatch`, `PicturePuzzle`, `SimonSays`, `TreasureMap`), `StoryTime`, `MocktailRecipes`, and static `public/glutenshield/privacy.html`.

## 4. Backlog / Next

- Complete 2026 Championship season tracking (RIIL State & New England Championships in `track_stats.json`) and coach analytics highlights (`PROJECT_STATUS.md`).
- Keep external `fhir_radar.json`, `fitness_stats.json`, and `gaming_stats.json` sync pipelines feeding `develop` without visual or WCAG regressions.
- Maintain Linux Chromium ARIA & visual baselines via `.github/workflows/snapshot-ci.yml` (`workflow_dispatch`) as UI sections evolve.

## 5. Explicit Non-Goals

- **No backend runtime or user authentication:** Static SPA only; user preferences (`GamingDnaLab`, `ClueTracker`, `MetroThemeContext`) stay strictly in browser `localStorage`.
- **No raw PII or private financial/health DB exposure:** Never publish private identifiers, handles, or time-of-day activity timestamps in public JSON feeds.
- **No direct edits to `gh-pages` or committed screenshot PNGs:** `gh-pages` is CI-managed; `.visual-baselines/` and `test-results/` remain untracked.

## 6. Acceptance Criteria

- All 17 `HashRouter` routes render >20 chars with zero `pageerror`s, `<= 2px` mobile (`375x812`) horizontal overflow, and zero critical/serious `axe-core` WCAG 2.1 AA violations (`e2e/smoke.spec.mjs`, `src/__tests__/a11y.test.jsx`).
- All 8 interactive user flows pass Playwright + `axe-core` contrast checks (`e2e/workflows.spec.mjs`).
- Vitest (`npm test`) and Python track-stats tests (`python3 -m unittest discover -s tests -v`) pass before `deploy.yml` publishes `dist/` to `gh-pages`.
