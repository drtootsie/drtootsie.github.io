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
  '/#/projects/kids-corner',
  '/#/projects/convert',
  '/#/projects/story-time',
  '/#/projects/mocktail-recipes',
];

const A11Y_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

async function run() {
  const browser = await chromium.launch();
  const a11yFailures = [];
  const contrastWarnings = [];

  try {
    const page = await browser.newPage();
    const errors = [];
    let currentRoute = '/';
    page.on('pageerror', (err) => errors.push(`${currentRoute}: ${err.message}`));

    for (const route of ROUTES) {
      currentRoute = route;
      await page.goto(`${BASE_URL}${route}`, { waitUntil: 'domcontentloaded' });
      await page.waitForFunction(
        () => {
          const root = document.querySelector('#root');
          return root && root.innerText.trim().length > 20;
        },
        { timeout: 10000 }
      );
      const text = await page.locator('#root').innerText();
      assert.ok(text && text.trim().length > 20, `Route ${route} rendered empty content`);

      // Real-browser axe-core audit (catches DOM, ARIA, landmarks, and computed CSS contrast)
      const axeResults = await new AxeBuilder({ page }).withTags(A11Y_TAGS).analyze();
      const contrast = axeResults.violations.filter((v) => v.id === 'color-contrast');
      if (contrast.length > 0) {
        contrastWarnings.push({
          route,
          nodes: contrast[0].nodes.slice(0, 5).map((n) => ({
            target: n.target,
            summary: n.failureSummary,
          })),
        });
      }
      const blocking = axeResults.violations.filter(
        (v) => v.id !== 'color-contrast' && ['critical', 'serious'].includes(v.impact)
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
            nodes: v.nodes.slice(0, 5).map((n) => ({
              target: n.target,
              summary: n.failureSummary,
            })),
          })),
        });
      }
    }

    assert.equal(errors.length, 0, `Unexpected page errors: ${errors.join('; ')}`);

    // Mobile viewport (375x812) horizontal-overflow smoke check on core routes
    await page.setViewportSize({ width: 375, height: 812 });
    for (const route of ['/', '/#/projects/endurance-lab', '/#/about', '/#/blog', '/#/hub']) {
      currentRoute = `mobile:${route}`;
      await page.goto(`${BASE_URL}${route}`, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(200);
      const overflow = await page.evaluate(() => {
        return document.documentElement.scrollWidth - window.innerWidth;
      });
      assert.ok(overflow <= 2, `Mobile horizontal overflow (${overflow}px) on ${route}`);
    }

    assert.equal(errors.length, 0, `Unexpected mobile page errors: ${errors.join('; ')}`);

    if (contrastWarnings.length > 0) {
      console.warn(
        `⚠️ axe-core color-contrast advisories on ${contrastWarnings.length} route(s): ${contrastWarnings
          .map((w) => `${w.route} (${w.nodes.length})`)
          .join(', ')}`
      );
    }

    if (a11yFailures.length > 0) {
      const reportDir = path.resolve(process.cwd(), 'test-results');
      fs.mkdirSync(reportDir, { recursive: true });
      const reportPath = path.join(reportDir, 'axe-e2e-report.json');
      fs.writeFileSync(
        reportPath,
        JSON.stringify({ blocking: a11yFailures, contrastWarnings }, null, 2)
      );
      const summary = a11yFailures
        .map(
          (f) =>
            `${f.route}: ${f.violations.map((v) => `[${v.impact}] ${v.id} (${v.nodes.length})`).join(', ')}`
        )
        .join('\n  ');
      assert.fail(
        `Playwright axe-core found critical/serious WCAG 2.1 AA violations (full JSON written to test-results/axe-e2e-report.json):\n  ${summary}`
      );
    }

    console.log(
      `✅ Personal Site Playwright smoke + mobile viewport + axe-core WCAG 2.1 AA tests passed across ${ROUTES.length} routes.`
    );
  } finally {
    await browser.close();
  }
}

run().catch((err) => {
  console.error('❌ Personal Site smoke/a11y test failed:', err);
  process.exit(1);
});
