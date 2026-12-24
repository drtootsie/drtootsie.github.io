import { describe, it, expect } from 'vitest';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import {
  formatCanonicalHtml,
  extractStructuralSkeleton,
  stripFrameworkArtifacts,
} from '../testing/snapshotNormalizer';

import Layout from '../components/Layout';
import Home from '../pages/Home';
import About from '../pages/About';
import Blog from '../pages/Blog';
import InteractiveHub from '../pages/InteractiveHub';
import ClueTracker from '../pages/projects/ClueTracker';
import KidsCorner from '../pages/projects/KidsCorner';
import MosesBrownTrack from '../pages/projects/MosesBrownTrack';
import PlaylistConverter from '../pages/projects/PlaylistConverter';
import StoryTime from '../pages/projects/StoryTime';
import MocktailRecipes from '../pages/projects/MocktailRecipes';
import GitHubProjects from '../pages/projects/GitHubProjects';
import Murdoku from '../pages/projects/Murdoku';
import EnduranceLab from '../pages/projects/EnduranceLab';
import GamingDnaLab from '../pages/projects/GamingDnaLab';
import FhirRadar from '../pages/projects/FhirRadar';
import FhirRadarDetail from '../pages/projects/FhirRadarDetail';

function renderRouteHtml(routePath, Component, routePattern) {
  const prevStorage = globalThis.localStorage;
  const prevWindow = globalThis.window;
  globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
  globalThis.window = globalThis;
  try {
    return renderToString(
      React.createElement(
        MemoryRouter,
        { initialEntries: [routePath] },
        React.createElement(
          Routes,
          null,
          React.createElement(
            Route,
            { path: '/', element: React.createElement(Layout) },
            React.createElement(Route, {
              path: routePattern || (routePath === '/' ? '' : routePath.slice(1)),
              element: React.createElement(Component),
            })
          )
        )
      )
    );
  } finally {
    globalThis.localStorage = prevStorage;
    globalThis.window = prevWindow;
  }
}

describe('Website Structural Snapshots (Core Static Routes)', () => {
  const staticRoutes = [
    ['Home (/)', '/', Home],
    ['About (/about)', '/about', About],
    ['Blog (/blog)', '/blog', Blog],
    ['Family Hub (/hub)', '/hub', InteractiveHub],
    ['GitHub Projects (/projects)', '/projects', GitHubProjects],
    ['Clue Investigator (/projects/clue)', '/projects/clue', ClueTracker],
    ['Murdoku (/projects/murdoku)', '/projects/murdoku', Murdoku],
    ['Kids Corner (/projects/kids-corner)', '/projects/kids-corner', KidsCorner],
    ['Playlist Converter (/projects/convert)', '/projects/convert', PlaylistConverter],
    ['AI Story Studio (/projects/story-time)', '/projects/story-time', StoryTime],
    [
      'Mocktail Recipes (/projects/mocktail-recipes)',
      '/projects/mocktail-recipes',
      MocktailRecipes,
    ],
  ];

  for (const [label, routePath, Component] of staticRoutes) {
    it(`matches canonical HTML snapshot for ${label}`, () => {
      const rawHtml = renderRouteHtml(routePath, Component);
      const canonical = formatCanonicalHtml(rawHtml);
      expect(canonical).toMatchSnapshot();
    });
  }
});

describe('Website Resilient Skeleton Snapshots (Auto-Synced Data Routes)', () => {
  // These pages consume daily automated JSON syncs (fitness_stats.json & track_stats.json).
  // Skeleton snapshots lock down navigation, headings, tabs, buttons, and layout contracts
  // without breaking when live VO2/ACWR numbers or MileSplit meet dates update.
  const dynamicRoutes = [
    ['Endurance Lab (/projects/endurance-lab)', '/projects/endurance-lab', EnduranceLab],
    ['Gaming DNA Lab (/projects/gaming-dna)', '/projects/gaming-dna', GamingDnaLab],
    ['FHIR Regulatory Radar (/projects/fhir-radar)', '/projects/fhir-radar', FhirRadar],
    [
      'FHIR Radar Deep Dive — CMS-0057-F (/projects/fhir-radar/cms-0057-f)',
      '/projects/fhir-radar/cms-0057-f',
      FhirRadarDetail,
      'projects/fhir-radar/:ruleId',
    ],
    [
      'FHIR Radar Deep Dive — TEFCA Facilitated FHIR (/projects/fhir-radar/tefca-facilitated-fhir)',
      '/projects/fhir-radar/tefca-facilitated-fhir',
      FhirRadarDetail,
      'projects/fhir-radar/:ruleId',
    ],
    ['Quakers Track (/projects/quakers-track)', '/projects/quakers-track', MosesBrownTrack],
  ];

  for (const [label, routePath, Component, routePattern] of dynamicRoutes) {
    it(`matches data-resilient structural skeleton for ${label}`, () => {
      const rawHtml = renderRouteHtml(routePath, Component, routePattern);
      const skeleton = extractStructuralSkeleton(rawHtml, { maskDynamicText: true });
      expect(skeleton).toMatchSnapshot();
    });
  }

  it('remains invariant when live telemetry numbers and timestamps change', () => {
    const dayOneHtml = `
      <main>
        <h1>Endurance Lab</h1>
        <button>VO2 45.8</button>
        <button>Drift 8.46%</button>
        <span data-snapshot-mask>Synced 2026-11-28T21:00:00Z</span>
      </main>
    `;
    const dayTwoHtml = `
      <main>
        <h1>Endurance Lab</h1>
        <button>VO2 47.2</button>
        <button>Drift 4.10%</button>
        <span data-snapshot-mask>Synced 2026-12-15T06:30:00Z</span>
      </main>
    `;

    expect(extractStructuralSkeleton(dayOneHtml, { maskDynamicText: true })).toBe(
      extractStructuralSkeleton(dayTwoHtml, { maskDynamicText: true })
    );
  });

  it('masks nested data-snapshot-mask containers cleanly across weekday rollovers and live feed changes', () => {
    const saturdayHtml = `
      <main>
        <section aria-label="Endurance Lab Start Screen">
          <button>
            <span data-snapshot-mask>Saturday</span> • Dual-Option
            <div data-snapshot-mask>OUTDOOR: 6.0 mi Long Run</div>
            <div class="armor-check-strip" data-snapshot-mask>
              <span><span>M</span><span>■</span></span>
              <span><span>T</span><span>■</span></span>
              <span><span>S</span><span>■</span></span>
            </div>
            <span>Today’s Mission</span>
            <span>Tomorrow: <span data-snapshot-mask>Sunday</span> →</span>
          </button>
        </section>
        <div data-snapshot-mask>
          <div><a href="https://example.com/release/v1.0.0">v1.0.0</a></div>
          <div><a href="https://example.com/doc/2026-11-28">Old Rule</a></div>
        </div>
      </main>
    `;

    const sundayHtml = `
      <main>
        <section aria-label="Endurance Lab Start Screen">
          <button>
            <span data-snapshot-mask>Sunday</span> • Dual-Option
            <div data-snapshot-mask>Active Recovery: Barefoot walking</div>
            <div class="armor-check-strip" data-snapshot-mask>
              <span><span>T</span><span>■</span></span>
              <span><span>W</span><span>■</span></span>
              <span><span>S</span><span>·</span></span>
            </div>
            <span>Today’s Mission</span>
            <span>Tomorrow: <span data-snapshot-mask>Monday</span> →</span>
          </button>
        </section>
        <div data-snapshot-mask>
          <div><a href="https://example.com/release/v2.0.0">v2.0.0</a></div>
        </div>
      </main>
    `;

    const satSkeleton = extractStructuralSkeleton(saturdayHtml, { maskDynamicText: true });
    const sunSkeleton = extractStructuralSkeleton(sundayHtml, { maskDynamicText: true });
    expect(satSkeleton).toBe(sunSkeleton);
    expect(satSkeleton).toContain('Today’s Mission');
    expect(satSkeleton).not.toContain('Saturday');
    expect(satSkeleton).not.toContain('Sunday');
    expect(satSkeleton).not.toContain('v1.0.0');
  });
});

describe('Cross-Framework Snapshot Portability (React vs Angular vs Vue)', () => {
  const reactRendered = `
    <!--$--><section data-reactroot="" class="card shadow-sm">
      <header>
        <h2 id=":r0:">CareFabric Status</h2>
      </header>
      <main>
        <button aria-labelledby=":r0:" class="btn btn-primary">View Telemetry<!-- --></button>
        <a href="/dashboard">Open Dashboard</a>
      </main>
      <footer>&copy; 2026 Engineering Platform</footer>
    </section><!--/$-->
  `;

  const angularRendered = `
    <section _ngcontent-ng-c392817="" _nghost-ng-c392817="" ng-version="19.2.0" class="card ng-tns-c42-1 shadow-sm ng-star-inserted">
      <!--bindings={"ng-reflect-ng-if":"true"}-->
      <header _ngcontent-ng-c392817="">
        <h2 _ngcontent-ng-c392817="" id="mat-input-4">CareFabric Status</h2>
      </header>
      <main _ngcontent-ng-c392817="">
        <button _ngcontent-ng-c392817="" ng-reflect-variant="primary" aria-labelledby="mat-input-4" class="btn btn-primary">View Telemetry</button>
        <a _ngcontent-ng-c392817="" ng-reflect-router-link="/dashboard" href="/dashboard">Open Dashboard</a>
      </main>
      <!--container-->
      <footer _ngcontent-ng-c392817="">&copy; 2027 Engineering Platform</footer>
    </section>
  `;

  const vueRendered = `
    <!--[--><section data-v-7ba5bd90="" class="card shadow-sm">
      <header data-v-7ba5bd90="">
        <h2 data-v-7ba5bd90="" id="react-aria100-1">CareFabric Status</h2>
      </header>
      <main data-v-7ba5bd90="">
        <button data-v-7ba5bd90="" aria-labelledby="react-aria100-1" class="btn btn-primary">View Telemetry<!----></button>
        <a data-v-7ba5bd90="" href="/dashboard">Open Dashboard</a>
      </main>
      <footer data-v-7ba5bd90="">&copy; 2028 Engineering Platform</footer>
    </section><!--]-->
  `;

  it('normalizes equivalent React, Angular, and Vue DOM outputs to the exact same canonical HTML snapshot', () => {
    const reactSnap = formatCanonicalHtml(reactRendered);
    const angularSnap = formatCanonicalHtml(angularRendered);
    const vueSnap = formatCanonicalHtml(vueRendered);

    expect(angularSnap).toBe(reactSnap);
    expect(vueSnap).toBe(reactSnap);
    expect(reactSnap).toMatchSnapshot();
  });

  it('extracts identical structural skeletons across React, Angular, and Vue', () => {
    const reactSkel = extractStructuralSkeleton(reactRendered);
    const angularSkel = extractStructuralSkeleton(angularRendered);
    const vueSkel = extractStructuralSkeleton(vueRendered);

    expect(angularSkel).toBe(reactSkel);
    expect(vueSkel).toBe(reactSkel);
    expect(reactSkel).toMatchSnapshot();
  });

  it('strips framework-specific attributes cleanly without corrupting valid attributes', () => {
    const stripped = stripFrameworkArtifacts(angularRendered);
    expect(stripped).not.toContain('_ngcontent');
    expect(stripped).not.toContain('_nghost');
    expect(stripped).not.toContain('ng-reflect');
    expect(stripped).not.toContain('ng-version');
    expect(stripped).not.toContain('ng-tns-c42-1');
    expect(stripped).toContain('href="/dashboard"');
    expect(stripped).toContain('class="card shadow-sm"');
  });
});
