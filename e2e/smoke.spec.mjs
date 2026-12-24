import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const BASE_URL = process.env.SMOKE_URL || 'http://127.0.0.1:4173';
const ROUTES = [
  '/',
  '/#/about',
  '/#/blog',
  '/#/hub',
  '/#/projects',
  '/#/projects/clue',
  '/#/projects/murdoku',
  '/#/projects/quakers-track',
  '/#/projects/endurance-lab',
  '/#/projects/gaming-dna',
  '/#/projects/aidlc-studio',
  '/#/projects/fhir-radar',
  '/#/projects/fhir-radar/cms-0057-f',
  '/#/projects/fhir-radar/bhin-26-008',
  '/#/projects/fhir-radar/bhin-26-013',
  '/#/projects/fhir-radar/tefca-facilitated-fhir',
  '/#/projects/kids-corner',
  '/#/projects/convert',
  '/#/projects/story-time',
  '/#/projects/mocktail-recipes',
];

const A11Y_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

function writeFailureReport(payload) {
  const reportDir = path.resolve(process.cwd(), 'test-results');
  fs.mkdirSync(reportDir, { recursive: true });
  const reportPath = path.join(reportDir, 'axe-e2e-report.json');
  fs.writeFileSync(reportPath, JSON.stringify(payload, null, 2));
}

async function run() {
  const browser = await chromium.launch();
  const a11yFailures = [];

  try {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await context.newPage();
    const errors = [];
    let currentRoute = '/';
    page.on('pageerror', (err) => errors.push(`${currentRoute}: ${err.message}`));

    for (const route of ROUTES) {
      currentRoute = route;
      await page.goto(`${BASE_URL}${route}`, { waitUntil: 'networkidle' });
      await page.waitForFunction(
        () => {
          const root = document.querySelector('#root');
          return root && root.innerText.trim().length > 20;
        },
        { timeout: 10000 }
      );
      const text = await page.locator('#root').innerText();
      assert.ok(text && text.trim().length > 20, `Route ${route} rendered empty content`);

      // Strict real-browser axe-core audit: ALL critical/serious WCAG 2.1 AA issues
      // (including color-contrast!) now block CI.
      const axeResults = await new AxeBuilder({ page }).withTags(A11Y_TAGS).analyze();
      const blocking = axeResults.violations.filter((v) =>
        ['critical', 'serious'].includes(v.impact)
      );
      if (blocking.length > 0) {
        a11yFailures.push({
          route,
          viewport: 'desktop',
          violations: blocking.map((v) => ({
            id: v.id,
            impact: v.impact,
            help: v.help,
            helpUrl: v.helpUrl,
            nodes: v.nodes.slice(0, 10).map((n) => ({
              target: n.target,
              summary: n.failureSummary,
            })),
          })),
        });
      }
    }

    assert.equal(errors.length, 0, `Unexpected page errors: ${errors.join('; ')}`);

    // Mobile viewport (375x812) horizontal-overflow + WCAG 2.1 AA audit on core routes
    await page.setViewportSize({ width: 375, height: 812 });
    for (const route of [
      '/',
      '/#/projects/endurance-lab',
      '/#/projects/gaming-dna',
      '/#/projects/aidlc-studio',
      '/#/projects/fhir-radar',
      '/#/projects/fhir-radar/cms-0057-f',
      '/#/projects/fhir-radar/bhin-26-008',
      '/#/projects/fhir-radar/bhin-26-013',
      '/#/projects/fhir-radar/tefca-facilitated-fhir',
      '/#/about',
      '/#/blog',
      '/#/hub',
    ]) {
      currentRoute = `mobile:${route}`;
      await page.goto(`${BASE_URL}${route}`, { waitUntil: 'networkidle' });
      await page.waitForTimeout(200);
      const overflow = await page.evaluate(() => {
        return document.documentElement.scrollWidth - window.innerWidth;
      });
      assert.ok(overflow <= 2, `Mobile horizontal overflow (${overflow}px) on ${route}`);

      const axeResults = await new AxeBuilder({ page }).withTags(A11Y_TAGS).analyze();
      const blocking = axeResults.violations.filter((v) =>
        ['critical', 'serious'].includes(v.impact)
      );
      if (blocking.length > 0) {
        a11yFailures.push({
          route,
          viewport: 'mobile',
          violations: blocking.map((v) => ({
            id: v.id,
            impact: v.impact,
            help: v.help,
            helpUrl: v.helpUrl,
            nodes: v.nodes.slice(0, 10).map((n) => ({
              target: n.target,
              summary: n.failureSummary,
            })),
          })),
        });
      }
    }

    assert.equal(errors.length, 0, `Unexpected mobile page errors: ${errors.join('; ')}`);

    if (a11yFailures.length > 0) {
      writeFailureReport({ blocking: a11yFailures });
      const summary = a11yFailures
        .map(
          (f) =>
            `[${f.viewport}] ${f.route}: ${f.violations
              .map(
                (v) =>
                  `[${v.impact}] ${v.id} (${v.nodes.length}: ${v.nodes
                    .slice(0, 3)
                    .map(
                      (n) =>
                        `${n.target.join(' ')} => ${String(n.summary || '')
                          .replace(/\s+/g, ' ')
                          .slice(0, 120)}`
                    )
                    .join('; ')})`
              )
              .join(', ')}`
        )
        .join('\n  ');
      assert.fail(
        `Playwright axe-core found critical/serious WCAG 2.1 AA violations (full JSON written to test-results/axe-e2e-report.json):\n  ${summary}`
      );
    }

    console.log(
      `✅ Personal Site Playwright smoke + mobile viewport + strict WCAG 2.1 AA (including color-contrast) passed across ${ROUTES.length} routes.`
    );
  } catch (err) {
    if (a11yFailures.length === 0) {
      writeFailureReport({ error: String(err?.message || err), stack: err?.stack || '' });
    }
    throw err;
  } finally {
    await browser.close();
  }
}

run().catch((err) => {
  const msg = String(err?.message || err).replace(/\r?\n/g, ' | ');
  if (process.env.GITHUB_ACTIONS) {
    console.log(`::error title=Smoke & WCAG 2.1 AA Gate Failed::${msg}`);
  }
  console.error('❌ Personal Site smoke/a11y test failed:', err);
  process.exit(1);
});
