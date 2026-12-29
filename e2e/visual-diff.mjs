import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { comparePngBuffers, renderVisualDiffReportHtml, ensureDir } from './lib/pixelDiff.mjs';

const BASE_URL = process.env.SMOKE_URL || 'http://127.0.0.1:4173';
const BASELINE_DIR = path.resolve(
  process.cwd(),
  process.env.VISUAL_BASELINE_DIR || '.visual-baselines'
);
const REPORT_DIR = path.resolve(
  process.cwd(),
  process.env.VISUAL_REPORT_DIR || 'test-results/visual-diff'
);
const MAX_DIFF_PCT = Number(process.env.VISUAL_DIFF_MAX_PCT ?? '0.25');
const PIXEL_THRESHOLD = Number(process.env.VISUAL_DIFF_THRESHOLD ?? '0.1');

const args = new Set(process.argv.slice(2));
const UPDATE_BASELINES = args.has('--update') || process.env.VISUAL_UPDATE === '1';
const BOOTSTRAP_IF_MISSING =
  args.has('--bootstrap-if-missing') || process.env.VISUAL_BOOTSTRAP === '1';
const STRICT_MODE = args.has('--strict') || process.env.VISUAL_DIFF_STRICT === '1';

const SNAPSHOTS = [
  { name: 'home-desktop', route: '/', viewport: { width: 1280, height: 720 } },
  { name: 'about-desktop', route: '/#/about', viewport: { width: 1280, height: 720 } },
  { name: 'blog-desktop', route: '/#/blog', viewport: { width: 1280, height: 720 } },
  { name: 'hub-desktop', route: '/#/hub', viewport: { width: 1280, height: 720 } },
  {
    name: 'endurance-lab-desktop',
    route: '/#/projects/endurance-lab',
    viewport: { width: 1280, height: 720 },
  },
  {
    name: 'quakers-track-desktop',
    route: '/#/projects/quakers-track',
    viewport: { width: 1280, height: 720 },
  },
  { name: 'clue-desktop', route: '/#/projects/clue', viewport: { width: 1280, height: 720 } },
  { name: 'home-mobile', route: '/', viewport: { width: 375, height: 812 } },
  {
    name: 'endurance-lab-mobile',
    route: '/#/projects/endurance-lab',
    viewport: { width: 375, height: 812 },
  },
  { name: 'blog-mobile', route: '/#/blog', viewport: { width: 375, height: 812 } },
];

const FREEZE_CSS = `
  *, *::before, *::after {
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    caret-color: transparent !important;
    scroll-behavior: auto !important;
  }
`;

async function navigateAndStabilize(page, route, viewport) {
  await page.setViewportSize(viewport);
  await page.goto(`${BASE_URL}${route}`, { waitUntil: 'networkidle' });
  await page.addStyleTag({ content: FREEZE_CSS });
  await page.waitForFunction(
    () => {
      const root = document.querySelector('#root');
      return root && root.innerText.trim().length > 20;
    },
    { timeout: 10000 }
  );
  await page.evaluate(async () => {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
    const imgs = Array.from(document.querySelectorAll('img'));
    await Promise.all(
      imgs.map((img) => {
        if (img.complete) return Promise.resolve();
        return new Promise((resolve) => {
          img.addEventListener('load', resolve, { once: true });
          img.addEventListener('error', resolve, { once: true });
        });
      })
    );
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(120);
}

/**
 * Self-test: proves the pixel-diff pipeline detects real visual regressions
 * by mutating a visible heading color on `/`, comparing against a clean capture,
 * and asserting changedPixels > 0, while a clean re-capture produces 0 changed pixels.
 */
async function runPixelDiffSelfTest(page) {
  await navigateAndStabilize(page, '/', { width: 1280, height: 720 });
  const cleanA = await page.screenshot({ fullPage: false });
  const cleanB = await page.screenshot({ fullPage: false });

  await page.evaluate(() => {
    const h1 = document.querySelector('h1');
    if (h1) {
      h1.style.backgroundColor = '#ff0080';
      h1.style.color = '#ffffff';
    }
  });
  const mutated = await page.screenshot({ fullPage: false });

  const cleanCheck = comparePngBuffers(cleanA, cleanB, {
    threshold: PIXEL_THRESHOLD,
    maxDiffPct: 0,
  });
  const mutatedCheck = comparePngBuffers(cleanA, mutated, {
    threshold: PIXEL_THRESHOLD,
    maxDiffPct: 0,
  });

  const passed = cleanCheck.changedPixels === 0 && mutatedCheck.changedPixels > 100;
  assert.ok(
    passed,
    `Visual diff self-test failed: clean=${cleanCheck.changedPixels}px, mutated=${mutatedCheck.changedPixels}px`
  );

  return {
    passed,
    cleanChangedPixels: cleanCheck.changedPixels,
    cleanDiffPct: cleanCheck.diffPct,
    mutatedChangedPixels: mutatedCheck.changedPixels,
    mutatedDiffPct: mutatedCheck.diffPct,
  };
}

async function run() {
  ensureDir(BASELINE_DIR);
  ensureDir(REPORT_DIR);

  const browser = await chromium.launch();
  const results = [];
  let diffFailures = [];

  try {
    const context = await browser.newContext({
      deviceScaleFactor: 1,
      reducedMotion: 'reduce',
    });
    const page = await context.newPage();

    // 1. Verify the pixel-diff detector itself catches pixel changes accurately
    const selfTest = await runPixelDiffSelfTest(page);
    console.log(
      `🔬 Pixel-diff self-test verified: clean=${selfTest.cleanChangedPixels}px (0%), mutated=${selfTest.mutatedChangedPixels.toLocaleString()}px (${selfTest.mutatedDiffPct}%)`
    );

    // 2. Capture & diff every target route/viewport
    for (const snap of SNAPSHOTS) {
      await navigateAndStabilize(page, snap.route, snap.viewport);
      const actualBuf = await page.screenshot({ fullPage: true });

      const baselinePath = path.join(BASELINE_DIR, `${snap.name}.png`);
      const actualFile = `${snap.name}.actual.png`;
      const baselineFile = `${snap.name}.baseline.png`;
      const diffFile = `${snap.name}.diff.png`;

      fs.writeFileSync(path.join(REPORT_DIR, actualFile), actualBuf);

      const hasBaseline = fs.existsSync(baselinePath);

      if (UPDATE_BASELINES || (!hasBaseline && BOOTSTRAP_IF_MISSING)) {
        fs.writeFileSync(baselinePath, actualBuf);
        results.push({
          name: snap.name,
          route: snap.route,
          viewport: `${snap.viewport.width}x${snap.viewport.height}`,
          status: 'baseline-created',
          changedPixels: 0,
          totalPixels: 0,
          diffPct: 0,
          dimensionMismatch: false,
          actualFile,
          baselineFile: actualFile,
          diffFile: actualFile,
        });
        console.log(`📸 Baseline saved: ${snap.name} (${snap.route})`);
        continue;
      }

      if (!hasBaseline) {
        throw new Error(
          `Missing visual baseline for "${snap.name}" at ${baselinePath}. Run "npm run test:visual:update" to generate baselines.`
        );
      }

      const baselineBuf = fs.readFileSync(baselinePath);
      fs.writeFileSync(path.join(REPORT_DIR, baselineFile), baselineBuf);

      const diff = comparePngBuffers(baselineBuf, actualBuf, {
        threshold: PIXEL_THRESHOLD,
        maxDiffPct: MAX_DIFF_PCT,
      });
      fs.writeFileSync(path.join(REPORT_DIR, diffFile), diff.diffBuffer);

      const status = diff.passed ? 'pass' : 'fail';
      const entry = {
        name: snap.name,
        route: snap.route,
        viewport: `${snap.viewport.width}x${snap.viewport.height}`,
        status,
        changedPixels: diff.changedPixels,
        totalPixels: diff.totalPixels,
        diffPct: diff.diffPct,
        dimensionMismatch: diff.dimensionMismatch,
        baselineSize: diff.baselineSize,
        actualSize: diff.actualSize,
        actualFile,
        baselineFile,
        diffFile,
      };
      results.push(entry);

      if (diff.passed) {
        console.log(
          `✅ Visual match: ${snap.name} — ${diff.changedPixels.toLocaleString()} px changed (${diff.diffPct}%)`
        );
      } else {
        diffFailures.push(entry);
        console.warn(
          `⚠️ Pixel diff detected: ${snap.name} — ${diff.changedPixels.toLocaleString()} px (${diff.diffPct}% > ${MAX_DIFF_PCT}%)${diff.dimensionMismatch ? ' [SIZE CHANGED]' : ''}`
        );
      }

      // Refresh local baseline in CI cache on non-strict runs so next commit diffs against this commit
      if (!STRICT_MODE && process.env.VISUAL_REFRESH_CACHE === '1') {
        fs.writeFileSync(baselinePath, actualBuf);
      }
    }

    const passedCount = results.filter((r) => r.status !== 'fail').length;
    const summary = {
      generatedAt: new Date().toISOString(),
      maxDiffPct: MAX_DIFF_PCT,
      pixelThreshold: PIXEL_THRESHOLD,
      strictMode: STRICT_MODE,
      passedCount,
      failedCount: diffFailures.length,
      selfTest,
      results,
    };

    fs.writeFileSync(path.join(REPORT_DIR, 'report.json'), JSON.stringify(summary, null, 2));
    fs.writeFileSync(path.join(REPORT_DIR, 'index.html'), renderVisualDiffReportHtml(summary));

    if (diffFailures.length > 0 && STRICT_MODE) {
      const list = diffFailures
        .map(
          (f) =>
            `${f.name}: ${f.changedPixels.toLocaleString()} px (${f.diffPct}%)${f.dimensionMismatch ? ' [dimension mismatch]' : ''}`
        )
        .join('\n  ');
      assert.fail(
        `Visual diff exceeded ${MAX_DIFF_PCT}% threshold (see test-results/visual-diff/index.html):\n  ${list}`
      );
    }

    console.log(
      `✅ Visual diff complete across ${results.length} snapshots (${passedCount} matched, ${diffFailures.length} changed). Report: test-results/visual-diff/index.html`
    );
  } finally {
    await browser.close();
  }
}

run().catch((err) => {
  const msg = String(err?.message || err).replace(/\r?\n/g, ' | ');
  if (process.env.GITHUB_ACTIONS) {
    console.log(`::error title=Visual Diff Failed::${msg}`);
  }
  console.error('❌ Visual diff runner failed:', err);
  process.exit(1);
});
