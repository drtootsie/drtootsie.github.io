import { chromium } from 'playwright';
import assert from 'node:assert/strict';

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

async function run() {
  const browser = await chromium.launch();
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
    console.log(`✅ Personal Site Playwright smoke + mobile viewport tests passed across ${ROUTES.length} routes.`);
  } finally {
    await browser.close();
  }
}

run().catch((err) => {
  console.error('❌ Personal Site smoke test failed:', err);
  process.exit(1);
});
