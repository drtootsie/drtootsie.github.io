import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import assert from 'node:assert/strict';

const BASE_URL = process.env.SMOKE_URL || 'http://127.0.0.1:4173';
const A11Y_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

async function assertCleanA11y(page, label) {
  const results = await new AxeBuilder({ page }).withTags(A11Y_TAGS).analyze();
  const blocking = results.violations.filter((v) =>
    ['critical', 'serious'].includes(v.impact)
  );
  if (blocking.length > 0) {
    const details = blocking
      .map(
        (v) =>
          `[${v.impact}] ${v.id} (${v.nodes.length}): ${v.nodes
            .slice(0, 3)
            .map((n) => n.target.join(' '))
            .join(', ')}`
      )
      .join('\n  ');
    assert.fail(`WCAG 2.1 AA violation during workflow "${label}":\n  ${details}`);
  }
}

async function runWorkflow(name, fn) {
  const start = Date.now();
  await fn();
  console.log(`  ✅ Workflow passed (${Date.now() - start}ms): ${name}`);
}

async function run() {
  const browser = await chromium.launch();
  const pageErrors = [];

  try {
    const context = await browser.newContext({
      viewport: { width: 1280, height: 800 },
      reducedMotion: 'reduce',
    });
    // Freeze CSS transitions/animations so computed color-contrast audits never race mid-transition
    await context.addInitScript(() => {
      const style = document.createElement('style');
      style.textContent = `
        *, *::before, *::after {
          transition-duration: 0s !important;
          transition-delay: 0s !important;
          animation-duration: 0s !important;
          animation-delay: 0s !important;
        }
      `;
      document.addEventListener('DOMContentLoaded', () => document.head.appendChild(style));
    });
    const page = await context.newPage();
    page.on('pageerror', (err) => pageErrors.push(err.message));

    console.log('🧪 Running Playwright End-to-End User Workflow Tests...');

    // Workflow 1: Portfolio Exploration -> Career Timeline -> Skills -> Blog Modal + A11y
    await runWorkflow('1/6 Portfolio Home -> Timeline Expand -> Blog Article Modal', async () => {
      await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle' });
      await page.getByRole('heading', { level: 1 }).waitFor({ state: 'visible' });

      // Expand all career roles
      const expandAllBtn = page.getByRole('button', { name: /Expand All/i });
      await expandAllBtn.click();
      await page.getByRole('button', { name: /Collapse All/i }).waitFor({ state: 'visible' });

      // Expand first Core Expertise skill group if "+N more" exists
      const moreBtn = page.getByRole('button', { name: /\+\d+ more/i }).first();
      if (await moreBtn.isVisible()) {
        await moreBtn.click();
      }

      await assertCleanA11y(page, 'Home expanded state');

      // Navigate to Blog via navbar link
      await page.locator('nav').getByRole('link', { name: /^Blog$/i }).click();
      await page.getByRole('heading', { name: /Latest Thoughts/i }).waitFor({ state: 'visible' });

      // Open first blog post modal and verify article content + WCAG contrast
      await page.getByRole('button', { name: /Read More/i }).first().click();
      const modal = page.locator('.modal.show');
      await modal.waitFor({ state: 'visible' });
      // Wait for Bootstrap modal fade transition (opacity -> 1) before computed contrast audit
      await page.waitForFunction(() => {
        const el = document.querySelector('.modal.show');
        return el && parseFloat(getComputedStyle(el).opacity) >= 0.99;
      });
      const modalText = await modal.innerText();
      assert.ok(modalText.length > 200, 'Expected full blog post content inside modal');

      await assertCleanA11y(page, 'Blog post modal open');

      await modal.locator('.modal-footer').getByRole('button', { name: /^Close$/i }).click();
      await modal.waitFor({ state: 'hidden' });
    });

    // Workflow 2: Endurance Lab Interactive Telemetry & Tabs Flow
    await runWorkflow('2/6 Endurance Lab Pillar Drill-Down, Full Telemetry & Tab Switching', async () => {
      await page.goto(`${BASE_URL}/#/projects/endurance-lab`, { waitUntil: 'networkidle' });
      await page.getByRole('heading', { name: /Endurance Lab/i }).waitFor({ state: 'visible' });

      // Tap first readiness pillar chip in At-a-Glance mode
      const firstChip = page.locator('.status-chip-btn').first();
      await firstChip.click();
      await page.locator('.status-chip-btn.is-selected').waitFor({ state: 'visible' });

      // Verify At-Risk Stats & Recovery Progress section is visible on Overview
      await page.getByText(/At-Risk Stats & Recovery Progress/i).waitFor({ state: 'visible' });

      // Switch to Full Telemetry mode
      await page.getByRole('button', { name: /Full Telemetry/i }).click();
      await page.getByRole('progressbar').first().waitFor({ state: 'visible' });
      await assertCleanA11y(page, 'Endurance Lab Full Telemetry');

      // Inspect new Trends & Tracker tab (Multi-Sport, Speed Trends, Monthly Tracker)
      await page.getByRole('tab', { name: /Trends & Tracker/i }).click();
      await page.getByText(/Multi-Sport Tracking/i).waitFor({ state: 'visible' });
      await page.getByRole('button', { name: /Recent 12 Runs/i }).click();
      await page.getByRole('button', { name: /Cycling \(mph\)/i }).click();
      await page.getByRole('button', { name: /^Nov$/i }).click();
      await assertCleanA11y(page, 'Endurance Lab Trends & Monthly Tracker');

      // Walk through remaining tabs
      for (const tabPattern of [/Roadmap/i, /Shoes/i, /Benchmarks/i, /Log/i]) {
        await page.getByRole('tab', { name: tabPattern }).click();
        await page.waitForTimeout(100);
      }

      // Open Benchmarks protocol standards drawer
      await page.getByRole('tab', { name: /Benchmarks/i }).click();
      await page.waitForTimeout(250);
      await page.getByRole('button', { name: /Show reference/i }).click();
      await page.getByText(/Efficiency Factor \(EF\)/i).waitFor({ state: 'visible' });
      await assertCleanA11y(page, 'Endurance Lab Benchmarks + Protocol Standards');
    });

    // Workflow 3: Clue Investigator End-to-End Setup -> Hand -> Turn Logging -> Logic Grid
    await runWorkflow('3/6 Clue Investigator Setup -> Hand Selection -> Turn Logger -> Logic Grid', async () => {
      await page.goto(`${BASE_URL}/#/projects/clue`, { waitUntil: 'networkidle' });
      await page.getByRole('heading', { name: /Clue Investigator/i }).waitFor({ state: 'visible' });

      // Initialize default game engine
      await page.getByRole('button', { name: /Initialize Game Engine/i }).click();
      await page.getByRole('heading', { name: /Select Your Cards/i }).waitFor({ state: 'visible' });

      // Pick 2 dealt cards
      await page.getByRole('button', { name: 'Mustard' }).click();
      await page.getByRole('button', { name: 'Candlestick' }).click();
      await page.getByText(/Selected:\s*2 cards/i).waitFor({ state: 'visible' });

      // Confirm hand -> switches to Turn Logger
      await page.getByRole('button', { name: /Confirm My Hand/i }).click();
      await page.getByRole('heading', { name: /Turn Logger/i }).waitFor({ state: 'visible' });

      // Log a turn
      await page.getByRole('button', { name: /Log Turn/i }).click();
      await page.getByText(/1 turns logged/i).waitFor({ state: 'visible' });
      await page.getByText(/Recent History/i).waitFor({ state: 'visible' });
      await assertCleanA11y(page, 'Clue Turn Logger with logged turn');

      // Inspect Logic Grid & Investigator Advice tabs
      await page.getByRole('tab', { name: /4\. Logic Grid/i }).click();
      await page.getByRole('heading', { name: /Logic Grid/i }).waitFor({ state: 'visible' });
      await assertCleanA11y(page, 'Clue Logic Grid');

      await page.getByRole('tab', { name: /5\. Investigator Advice/i }).click();
      await page.getByRole('heading', { name: /Investigator Advice/i }).waitFor({ state: 'visible' });
      await assertCleanA11y(page, 'Clue Investigator Advice');
    });

    // Workflow 4: Family Hub Interactive Widgets + Mocktail Category Filtering
    await runWorkflow('4/6 Family Hub (Puggle Patrol + Adventure Log) & Mocktail Recipe Filter', async () => {
      await page.goto(`${BASE_URL}/#/hub`, { waitUntil: 'networkidle' });
      await page.getByRole('heading', { name: /Family Fun Hub/i }).waitFor({ state: 'visible' });

      // Interact with Puggle Patrol & Adventure Log
      await page.getByRole('button', { name: /Give Treat/i }).click();
      await page.getByRole('button', { name: /Throw Ball/i }).click();

      const firstCheckbox = page.locator('input[type="checkbox"]').first();
      const wasChecked = await firstCheckbox.isChecked();
      await firstCheckbox.click();
      assert.notEqual(await firstCheckbox.isChecked(), wasChecked, 'Adventure Log checkbox should toggle');
      await assertCleanA11y(page, 'Family Hub interactive state');

      // Mocktail Recipes filtering workflow
      await page.goto(`${BASE_URL}/#/projects/mocktail-recipes`, { waitUntil: 'networkidle' });
      const allCardsCount = await page.locator('.card').count();
      assert.ok(allCardsCount >= 6, `Expected >= 6 mocktail cards, got ${allCardsCount}`);

      await page.getByRole('button', { name: /Citrus & Bright/i }).click();
      const filteredCount = await page.locator('.card').count();
      assert.ok(
        filteredCount > 0 && filteredCount < allCardsCount,
        `Expected filtered mocktail count (${filteredCount}) to be < ${allCardsCount}`
      );
      await assertCleanA11y(page, 'Mocktail Recipes filtered');
    });

    // Workflow 5: AI Story Studio Prompt -> Story Generation
    await runWorkflow('5/6 AI Story Studio Prompt -> Story & Illustration Generation', async () => {
      await page.goto(`${BASE_URL}/#/projects/story-time`, { waitUntil: 'networkidle' });
      const textarea = page.getByLabel(/What is your epic adventure about/i);
      await textarea.fill('3 friends fly a rocket to space and learn about family');
      await page.getByRole('button', { name: /Write My Epic Story!/i }).click();

      await page.getByRole('heading', { name: /A Tale of space/i }).waitFor({
        state: 'visible',
        timeout: 5000,
      });
      await page.getByText(/Today's Lesson/i).waitFor({ state: 'visible' });
      await assertCleanA11y(page, 'AI Story Studio generated story');
    });

    // Workflow 6: Playlist Converter Parse & YouTube Music Link Generation
    await runWorkflow('6/6 Playlist Converter Manual Paste -> Parse -> Generate YT Music Links', async () => {
      await page.goto(`${BASE_URL}/#/projects/convert`, { waitUntil: 'networkidle' });
      const pasteBox = page.getByLabel(/Paste songs list/i);
      await pasteBox.fill('Bohemian Rhapsody\tQueen\nMr. Brightside - The Killers');
      await page.getByRole('button', { name: /Parse Playlist/i }).click();

      await page.getByText(/Songs Found \(2\)/i).waitFor({ state: 'visible', timeout: 5000 });
      await page.getByRole('button', { name: /GENERATE YOUTUBE MUSIC LINKS/i }).click();

      const ytLinks = page.locator('a[href*="music.youtube.com"]');
      await ytLinks.first().waitFor({ state: 'visible', timeout: 5000 });
      assert.equal(await ytLinks.count(), 2, 'Expected 2 YouTube Music search links');
      await assertCleanA11y(page, 'Playlist Converter converted output');
    });

    assert.equal(pageErrors.length, 0, `Unexpected page errors during workflows: ${pageErrors.join('; ')}`);
    console.log('✅ All 6 Playwright end-to-end user workflows + interactive WCAG 2.1 AA checks passed!');
  } finally {
    await browser.close();
  }
}

run().catch((err) => {
  const msg = String(err?.message || err).replace(/\r?\n/g, ' | ');
  if (process.env.GITHUB_ACTIONS) {
    console.log(`::error title=Playwright Workflow Test Failed::${msg}`);
  }
  console.error('❌ Workflow test failed:', err);
  process.exit(1);
});
