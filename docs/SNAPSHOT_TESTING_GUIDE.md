# Cross-Framework Snapshot Testing Architecture (React, Angular & Vue)

This repository implements a **2-Tier, Framework-Agnostic Snapshot Testing Architecture** built for `pepperpancoast.com` (React + Vite) and designed to port cleanly with minimal boilerplate to **Angular** and **Vue** applications.

---

## Why 2 Tiers?

| Tier                                  | Engine                                    | What It Catches                                                                              | OS / Font Flake?                  | React / Angular / Vue Portability                                |
| :------------------------------------ | :---------------------------------------- | :------------------------------------------------------------------------------------------- | :-------------------------------- | :--------------------------------------------------------------- |
| **Tier 1: Fast Structural Snapshots** | **Vitest** + `snapshotNormalizer.js`      | Missing headings/buttons/routes, broken templates, accidental DOM deletions                  | **Zero**                          | **100% shared normalizer**; swap only the 3-line render helper   |
| **Tier 2A: Browser ARIA Snapshots**   | **Playwright** + `snapshot-manifest.json` | Accessibility regressions, hydration bugs, broken client routing, real rendered UI structure | **Zero** (semantic YAML)          | **100% identical runner** — swap only `readySelector` & `routes` |
| **Tier 2B: Visual Pixel Snapshots**   | **Playwright** (`--visual`)               | CSS layout breakage, responsive overflow, z-index bugs, theme/color regressions              | Controlled via Linux CI baselines | **100% identical runner** — framework-invisible                  |

---

## Key Engineering Guardrails Built In

1. **Framework Noise Stripping (`src/testing/snapshotNormalizer.js`)**
   - Automatically strips React (`<!-- -->`, `data-reactroot`, `:r0:` IDs), Angular (`_ngcontent-*`, `_nghost-*`, `ng-reflect-*`, `ng-version`, `ng-tns-*`), and Vue (`data-v-*`, `<!--[-->`, `<!---->`) artifacts so snapshots reflect _your UI_, not framework internals.
2. **Auto-Sync Data Resilience (`extractStructuralSkeleton`)**
   - Routes backed by daily automated JSON syncs (`EnduranceLab`, `MosesBrownTrack`) use **Structural Skeleton Snapshots** that mask live telemetry numbers and dates (`<NUM>`, `<METRIC>`, `<DATE>`, `<YEAR>`), preventing false-positive CI failures on data refreshes.
3. **Deterministic Browser Baselines (`e2e/snapshots.spec.mjs`)**
   - Freezes CSS animations/transitions (`reducedMotion: 'reduce'`), masks `[data-snapshot-mask]` widgets, and supports 1-click Linux Chromium baseline refreshes via GitHub Actions (`snapshot-ci.yml`).

---

## Porting to Angular (v17–v21+)

### 1. Tier 1 — Vitest Component Snapshots

Modern Angular supports Vitest natively (`@angular/build:unit-test` in Angular 20/21, or `@analogjs/vitest-angular` for Angular 17–19). Copy `src/testing/snapshotNormalizer.js` into your Angular repo:

```ts
import { TestBed } from '@angular/core/testing';
import { expect, it } from 'vitest';
import { formatCanonicalHtml } from '../testing/snapshotNormalizer';
import { DashboardComponent } from './dashboard.component';

it('matches canonical HTML snapshot', async () => {
  const fixture = TestBed.createComponent(DashboardComponent);
  fixture.detectChanges();
  expect(formatCanonicalHtml(fixture.nativeElement.innerHTML)).toMatchSnapshot();
});
```

### 2. Tier 2 — Playwright ARIA & Visual Snapshots

Copy `e2e/snapshots.spec.mjs` unchanged and update `e2e/snapshot-manifest.json`:

```json
{
  "appName": "my-angular-app",
  "framework": "angular",
  "baseUrl": "http://127.0.0.1:4200",
  "readySelector": "app-root",
  "disableAnimations": true,
  "viewports": {
    "desktop": { "width": 1280, "height": 800 },
    "mobile": { "width": 375, "height": 812 }
  },
  "routes": [
    { "name": "home", "path": "/", "viewports": ["desktop", "mobile"] },
    { "name": "settings", "path": "/settings", "viewports": ["desktop"] }
  ]
}
```

---

## Porting to Vue 3 (Vite / Nuxt)

### 1. Tier 1 — Vitest + `@vue/test-utils`

Vitest is maintained by the Vue/Vite core team—zero extra runner config needed. Copy `src/testing/snapshotNormalizer.js` into your Vue repo:

```ts
import { mount } from '@vue/test-utils';
import { expect, it } from 'vitest';
import { formatCanonicalHtml } from '../testing/snapshotNormalizer';
import StatusCard from './StatusCard.vue';

it('matches canonical HTML snapshot', () => {
  const wrapper = mount(StatusCard, { props: { title: 'System Healthy' } });
  expect(formatCanonicalHtml(wrapper.html())).toMatchSnapshot();
});
```

### 2. Tier 2 — Playwright ARIA & Visual Snapshots

Copy `e2e/snapshots.spec.mjs` unchanged and point `readySelector` at Vue's mount root (`#app` for Vite, `#__nuxt` for Nuxt):

```json
{
  "appName": "my-vue-app",
  "framework": "vue-vite",
  "baseUrl": "http://127.0.0.1:5173",
  "readySelector": "#app",
  "disableAnimations": true,
  "viewports": {
    "desktop": { "width": 1280, "height": 800 },
    "mobile": { "width": 375, "height": 812 }
  },
  "routes": [{ "name": "home", "path": "/", "viewports": ["desktop", "mobile"] }]
}
```

---

## Commands (This Repo)

- `npm run test:snapshots` — Run all Vitest structural + cross-framework snapshots
- `npm run test:snapshots:update` — Refresh Vitest `.snap` baselines after intentional UI changes
- `npm run test:e2e:snapshots` — Run Playwright ARIA snapshots locally (requires Chromium)
- `npm run test:e2e:snapshots:update` — Record/refresh Playwright ARIA baselines locally
- **GitHub Actions → `Browser Snapshot Testing (ARIA & Visual)` → `Run workflow`** with `update_baselines: true` — Record Linux Chromium baselines without installing Chromium locally.
