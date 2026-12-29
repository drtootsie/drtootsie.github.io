import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import assert from 'node:assert/strict';

const BASE_URL = process.env.SMOKE_URL || 'http://127.0.0.1:4173';
const A11Y_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

async function assertCleanA11y(page, label) {
  const results = await new AxeBuilder({ page }).withTags(A11Y_TAGS).analyze();
  const blocking = results.violations.filter((v) => ['critical', 'serious'].includes(v.impact));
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
      await page
        .locator('nav')
        .getByRole('link', { name: /^Blog$/i })
        .click();
      await page.getByRole('heading', { name: /Latest Thoughts/i }).waitFor({ state: 'visible' });

      // Open first blog post full-page article and verify content + WCAG contrast
      await page
        .getByRole('link', { name: /Read More/i })
        .first()
        .click();
      await page.getByRole('link', { name: /Back to Blog/i }).waitFor({ state: 'visible' });
      const articleText = await page.locator('article').innerText();
      assert.ok(articleText.length > 200, 'Expected full blog post content on article page');

      await assertCleanA11y(page, 'Blog post full page');

      await page.getByRole('link', { name: /Back to Blog/i }).click();
      await page.getByRole('heading', { name: /Latest Thoughts/i }).waitFor({ state: 'visible' });
    });

    // Workflow 2: Endurance Lab Windows 8 Live Tiles Start Screen & Interactive Lab Views
    await runWorkflow(
      '2/6 Endurance Lab Live Tiles, ACWR Simulator, Heatmap, Split Planner & Trends',
      async () => {
        await page.goto(`${BASE_URL}/#/projects/endurance-lab`, { waitUntil: 'networkidle' });
        await page.getByRole('heading', { name: /Endurance Lab/i }).waitFor({ state: 'visible' });

        // Exercise Live Tile Start Screen controls (Pause, Peek Back Faces, Light Canvas)
        await page.getByRole('button', { name: /Pause Live Tiles/i }).click();
        await page.getByRole('button', { name: /Peek Back Faces/i }).click();
        await assertCleanA11y(page, 'Endurance Lab Start Screen Back Faces');
        await page.getByRole('button', { name: /Light Canvas/i }).click();
        await assertCleanA11y(page, 'Endurance Lab Start Screen Light Canvas');
        await page.getByRole('button', { name: /Dark Canvas/i }).click();
        await page.getByRole('button', { name: /Front Faces/i }).click();

        // 1. Tap At-Risk Sentinel tile -> verify URL deep link (?view=at_risk) + browser Back + simulator
        await page.getByRole('button', { name: /At-Risk Sentinel/i }).click();
        await page.getByText(/At-Risk Stats & Recovery Progress/i).waitFor({ state: 'visible' });
        assert.ok(
          page.url().includes('view=at_risk'),
          `Expected URL deep link ?view=at_risk, got ${page.url()}`
        );
        await page
          .getByText(/Interactive.*What-If.*ACWR Load Simulator/i)
          .waitFor({ state: 'visible' });
        await page.getByRole('button', { name: /After 3 Easy Deload Days/i }).click();
        await page.getByRole('button', { name: /5 mi/i }).click();
        await assertCleanA11y(page, 'Endurance Lab At-Risk Sentinel & What-If Simulator');

        // Browser Back returns to Start Screen
        await page.goBack();
        await page.getByRole('button', { name: /Today.s Mission/i }).waitFor({ state: 'visible' });

        // 2. Jump to Today's Mission -> verify 7-Day Compliance + Treadmill Converter + Full Telemetry
        await page.getByRole('button', { name: /Today.s Mission/i }).click();
        await page.getByText(/7-Day Planned vs\. Actual Compliance/i).waitFor({ state: 'visible' });
        await page.getByText(/Dual-Option Treadmill/i).waitFor({ state: 'visible' });
        const firstChip = page.locator('.status-chip-btn').first();
        await firstChip.click();
        await page.locator('.status-chip-btn.is-selected').waitFor({ state: 'visible' });
        await page.getByRole('button', { name: /Full Telemetry/i }).click();
        await page.getByRole('progressbar').first().waitFor({ state: 'attached' });
        await page.locator('.progress').first().waitFor({ state: 'visible' });
        await assertCleanA11y(page, 'Endurance Lab Today Mission & Full Telemetry');

        // 3. Jump to Trends & Tracker -> CTL/ATL/TSB + 48h Cycling Guardrail + Speed Trends + Monthly Tracker
        await page.getByRole('button', { name: /Trends & Tracker/i }).click();
        await page.getByText(/Fitness \/ Fatigue \/ Form Curve/i).waitFor({ state: 'visible' });
        await page.getByText(/48-Hour Hard-Leg Cycling Guardrail/i).waitFor({ state: 'visible' });
        await page.getByText(/Multi-Sport Tracking/i).waitFor({ state: 'visible' });
        await page.getByRole('button', { name: /Recent 12 Runs/i }).click();
        await page.getByRole('button', { name: /Cycling \(mph\)/i }).click();
        await page.getByRole('button', { name: /^Nov$/i }).click();
        await assertCleanA11y(page, 'Endurance Lab Trends & Monthly Tracker');

        // 4. Jump to Race & Split Planner -> Celiac-Safe Fueling + Treadmill Converter
        await page.getByRole('button', { name: /Race & Split Planner/i }).click();
        await page
          .getByText(/Sub-2:00 Half Marathon Pace & Split Planner/i)
          .waitFor({ state: 'visible' });
        await page
          .getByText(/Celiac-Safe Race & Long-Run Fueling Timeline/i)
          .waitFor({ state: 'visible' });
        await page.getByRole('button', { name: /10 mi Build/i }).click();
        await page.getByRole('button', { name: /Even Splits/i }).click();
        await assertCleanA11y(page, 'Endurance Lab Race & Split Planner');

        // 5. Jump to 80/20 & Engine -> expand Protocol Standards
        await page.getByRole('button', { name: /80\/20 & Engine/i }).click();
        await page.getByRole('button', { name: /^90D$/i }).click();
        await page.getByRole('button', { name: /Show reference/i }).click();
        await page.getByText(/Efficiency Factor \(EF\)/i).waitFor({ state: 'visible' });
        await assertCleanA11y(page, 'Endurance Lab 80/20 & Benchmarks');

        // 6. Jump to Heatmap, PRs & Filterable Log
        await page.getByRole('button', { name: /Heatmap, PRs & Log/i }).click();
        await page.getByText(/2026 PR & Milestone Trophy Shelf/i).waitFor({ state: 'visible' });
        await page.getByRole('button', { name: /Outdoor Run/i }).click();
        await page.getByRole('button', { name: /^30D$/i }).click();
        await assertCleanA11y(page, 'Endurance Lab Heatmap, PR Shelf & Filterable Log');

        // 7. Return to Start Screen
        await page.getByRole('button', { name: /← Start Screen/i }).click();
        await page.getByRole('button', { name: /Today.s Mission/i }).waitFor({ state: 'visible' });
      }
    );

    // Workflow 3: Clue Investigator End-to-End Setup -> Hand -> Turn Logging -> Logic Grid
    await runWorkflow(
      '3/6 Clue Investigator Setup -> Hand Selection -> Turn Logger -> Logic Grid',
      async () => {
        await page.goto(`${BASE_URL}/#/projects/clue`, { waitUntil: 'networkidle' });
        await page
          .getByRole('heading', { name: /Clue Investigator/i })
          .waitFor({ state: 'visible' });

        // Initialize default game engine
        await page.getByRole('button', { name: /Initialize Game Engine/i }).click();
        await page
          .getByRole('heading', { name: /Select Your Cards/i })
          .waitFor({ state: 'visible' });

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
        await page
          .getByRole('heading', { name: /Investigator Advice/i })
          .waitFor({ state: 'visible' });
        await assertCleanA11y(page, 'Clue Investigator Advice');
      }
    );

    // Workflow 4: Family Hub Interactive Widgets + Mocktail Category Filtering
    await runWorkflow(
      '4/6 Family Hub (Puggle Patrol + Adventure Log) & Mocktail Recipe Filter',
      async () => {
        await page.goto(`${BASE_URL}/#/hub`, { waitUntil: 'networkidle' });
        await page.getByRole('heading', { name: /Family Fun Hub/i }).waitFor({ state: 'visible' });

        // Interact with Puggle Patrol & Adventure Log
        await page.getByRole('button', { name: /Give Treat/i }).click();
        await page.getByRole('button', { name: /Throw Ball/i }).click();

        const firstCheckbox = page.locator('input[type="checkbox"]').first();
        const wasChecked = await firstCheckbox.isChecked();
        await firstCheckbox.click();
        assert.notEqual(
          await firstCheckbox.isChecked(),
          wasChecked,
          'Adventure Log checkbox should toggle'
        );
        await assertCleanA11y(page, 'Family Hub interactive state');

        // Mocktail Recipes filtering workflow
        await page.goto(`${BASE_URL}/#/projects/mocktail-recipes`, { waitUntil: 'networkidle' });
        await page.getByRole('button', { name: /Citrus & Bright/i }).waitFor({ state: 'visible' });
        const allCardsCount = await page.locator('.card').count();
        assert.ok(allCardsCount >= 6, `Expected >= 6 mocktail cards, got ${allCardsCount}`);

        await page.getByRole('button', { name: /Citrus & Bright/i }).click();
        const filteredCount = await page.locator('.card').count();
        assert.ok(
          filteredCount > 0 && filteredCount < allCardsCount,
          `Expected filtered mocktail count (${filteredCount}) to be < ${allCardsCount}`
        );
        await assertCleanA11y(page, 'Mocktail Recipes filtered');
      }
    );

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
    await runWorkflow(
      '6/6 Playlist Converter Manual Paste -> Parse -> Generate YT Music Links',
      async () => {
        await page.goto(`${BASE_URL}/#/projects/convert`, { waitUntil: 'networkidle' });
        const pasteBox = page.getByLabel(/Paste songs list/i);
        await pasteBox.fill('Bohemian Rhapsody\tQueen\nMr. Brightside - The Killers');
        await page.getByRole('button', { name: /Parse Playlist/i }).click();

        await page.getByText(/Songs Found \(2\)/i).waitFor({ state: 'visible', timeout: 5000 });
        await page.getByRole('button', { name: /Convert Playlist/i }).click();

        const ytLinks = page.locator('a[href*="music.youtube.com"]');
        await ytLinks.first().waitFor({ state: 'visible', timeout: 5000 });
        assert.equal(await ytLinks.count(), 2, 'Expected 2 YouTube Music search links');
        await assertCleanA11y(page, 'Playlist Converter converted output');
      }
    );

    // Workflow 7: FHIR Regulatory Radar Card Grid -> Click into Deep-Dive Pages (Prior Auth CDS Hooks & Facilitated vs Standard FHIR)
    await runWorkflow(
      '7/7 FHIR Regulatory Radar Cards -> Deep-Dive Workflow Diagrams, XDR Integrations & Facilitated vs Standard FHIR',
      async () => {
        await page.goto(`${BASE_URL}/#/projects/fhir-radar`, { waitUntil: 'networkidle' });
        await page
          .getByRole('heading', { name: /Healthcare Interop Tracker/i })
          .waitFor({ state: 'visible' });

        // Test Netsmart product filter + full-text search for member match & udap
        const myAvatarBtn = page.getByRole('button', { name: 'myAvatar', exact: true });
        await myAvatarBtn.click();
        assert.equal(await myAvatarBtn.getAttribute('aria-pressed'), 'true');
        const searchBox = page.getByPlaceholder(/member match, Inferno/i);
        await searchBox.fill('member match');
        await page.getByRole('link', { name: /^CMS-0057-F\s*•/i }).waitFor({ state: 'visible' });
        await searchBox.fill('udap');
        await page.getByRole('link', { name: /^CMS-0057-F\s*•/i }).waitFor({ state: 'visible' });
        await page
          .getByRole('button', { name: /Reset Filters/i })
          .first()
          .click();

        // Click into CMS-0057-F card from the main page
        await page.getByRole('link', { name: /^CMS-0057-F\s*•/i }).click();
        await page
          .getByRole('heading', { name: /CMS Interoperability & Prior Authorization/i })
          .waitFor({ state: 'visible' });
        await page
          .getByText(/Who Builds What\? \(Health Plan vs\. EHR Ownership\)/i)
          .waitFor({ state: 'visible' });
        await page
          .getByText(/End-to-End Electronic Prior Auth Workflow/i)
          .waitFor({ state: 'visible' });
        await page
          .getByText(/Payer CDS Hooks Server/i)
          .first()
          .waitFor({ state: 'visible' });
        await page
          .getByText(/IHE XDR \/ Direct/i)
          .first()
          .waitFor({ state: 'visible' });

        // Toggle an Inferno gap checkbox and verify custom gap logging
        const firstGapCheckbox = page
          .getByRole('group', { name: /Inferno test gap checklist/i })
          .locator('input[type="checkbox"]')
          .first();
        await firstGapCheckbox.check();
        assert.equal(await firstGapCheckbox.isChecked(), true);
        await page
          .getByLabel(/Log a custom gap for this regulation/i)
          .fill('Verify UDAP dynamic registration');
        await page.getByRole('button', { name: /\+ Add Gap/i }).click();
        await page.getByText(/Verify UDAP dynamic registration/i).waitFor({ state: 'visible' });
        await assertCleanA11y(page, 'FHIR Radar Detail — CMS-0057-F');

        // Return to card grid and click BHIN 26-013 card
        await page.getByRole('link', { name: /All FHIR Regulations/i }).click();
        await page.getByRole('link', { name: /^BHIN 26-013\s*•/i }).click();
        await page
          .getByRole('heading', { name: /CA DHCS BHIN 26-013/i })
          .waitFor({ state: 'visible' });
        await page
          .getByText(/BHIN 26-013 Real-Time ADT, Monthly Roster & ASCMI Consent Workflow/i)
          .waitFor({ state: 'visible' });
        await assertCleanA11y(page, 'FHIR Radar Detail — BHIN 26-013');

        // Return to card grid and click TEFCA Facilitated FHIR card
        await page.getByRole('link', { name: /All FHIR Regulations/i }).click();
        await page.getByRole('link', { name: /^TEFCA QTF \/ FHIR\s*•/i }).click();
        await page
          .getByRole('heading', { level: 1, name: /TEFCA Facilitated FHIR/i })
          .waitFor({ state: 'visible' });
        await page
          .getByText(/TEFCA Facilitated FHIR vs\. Standard Point-to-Point FHIR/i)
          .waitFor({ state: 'visible' });
        await assertCleanA11y(page, 'FHIR Radar Detail — TEFCA Facilitated FHIR');
      }
    );

    // Workflow 8: Gaming DNA & Discovery Lab Pillar Filtering -> Wishlist/Played Toggles -> Lifetime Library Tab + A11y
    await runWorkflow(
      '8/8 Gaming DNA & Discovery Lab Pillar Filter, Wishlist/Played Toggles & Lifetime Library',
      async () => {
        await page.goto(`${BASE_URL}/#/projects/gaming-dna`, { waitUntil: 'networkidle' });
        await page
          .getByRole('heading', { name: /Gaming DNA & Discovery Lab/i })
          .waitFor({ state: 'visible' });
        await assertCleanA11y(page, 'Gaming DNA Lab Discovery initial');

        // Filter by Synergy Dungeon Crawlers pillar card
        const synergyCard = page.getByRole('button', { name: /Synergy Dungeon Crawlers/i });
        await synergyCard.click();
        assert.equal(await synergyCard.getAttribute('aria-pressed'), 'true');
        await assertCleanA11y(page, 'Gaming DNA Lab filtered by pillar');

        // Clear pillar filter
        await page.getByRole('button', { name: /Clear Pillar Filter/i }).click();

        // Toggle Wishlist & Mark Played on first visible card
        const firstCard = page.locator('.gdna-rec-card').first();
        const firstTitle = (await firstCard.locator('.gdna-rec-title').innerText()).trim();
        await firstCard.getByRole('button', { name: /Wishlist/i }).click();
        await firstCard.getByRole('button', { name: /^Mark Played:/i }).click();
        await page.getByText(/Hidden Locally \(1\)/i).waitFor({ state: 'visible' });

        // Restore from Hidden Locally
        await page.getByRole('button', { name: /Manage Hidden/i }).click();
        await page.getByRole('button', { name: `Restore ${firstTitle}` }).click();

        // Switch to Lifetime Library tab and search Halo
        await page.getByRole('tab', { name: /Lifetime Library/i }).click();
        await page.getByLabel(/Search synced game library/i).fill('Halo');
        await page
          .locator('.gdna-lib-row')
          .getByText('Halo 5: Guardians', { exact: true })
          .waitFor({ state: 'visible' });
        await assertCleanA11y(page, 'Gaming DNA Lab Lifetime Library tab');

        // Switch to Wishlist tab
        await page.getByRole('tab', { name: /Wishlist/i }).click();
        await assertCleanA11y(page, 'Gaming DNA Lab Wishlist tab');
      }
    );

    assert.equal(
      pageErrors.length,
      0,
      `Unexpected page errors during workflows: ${pageErrors.join('; ')}`
    );
    console.log(
      '✅ All 8 Playwright end-to-end user workflows + interactive WCAG 2.1 AA checks passed!'
    );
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
