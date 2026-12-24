/**
 * Framework-Agnostic Playwright Browser Snapshot Runner (ARIA + Visual)
 *
 * Works identically against React, Angular, Vue, Svelte, Next.js, or static HTML!
 * Point SNAPSHOT_MANIFEST at any app's JSON manifest to reuse without code changes.
 *
 * Usage:
 *   node e2e/snapshots.spec.mjs                    # Verify ARIA snapshots
 *   node e2e/snapshots.spec.mjs --update           # Record/refresh ARIA baselines
 *   node e2e/snapshots.spec.mjs --visual           # Also verify PNG pixel snapshots
 *   node e2e/snapshots.spec.mjs --visual --update  # Record/refresh ARIA + PNG baselines
 */
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const args = new Set(process.argv.slice(2));
const UPDATE = args.has('--update') || process.env.UPDATE_SNAPSHOTS === '1';
const INCLUDE_VISUAL = args.has('--visual') || process.env.VISUAL_SNAPSHOTS === '1';

const MANIFEST_PATH = path.resolve(
  process.env.SNAPSHOT_MANIFEST || path.join(import.meta.dirname, 'snapshot-manifest.json')
);
const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf-8'));

const BASE_URL = process.env.SMOKE_URL || manifest.baseUrl || 'http://127.0.0.1:4173';
const READY_SELECTOR = manifest.readySelector || 'body';
const SNAPSHOT_DIR = path.resolve(
  process.env.SNAPSHOT_DIR || path.join(import.meta.dirname, '__snapshots__')
);
const ARIA_DIR = path.join(SNAPSHOT_DIR, 'aria');
const VISUAL_DIR = path.join(SNAPSHOT_DIR, 'visual');

function normalizeAriaSnapshot(rawYaml, { scrubDynamicNumbers = false } = {}) {
  let text = String(rawYaml ?? '')
    .replace(/\r\n/g, '\n')
    .trim();
  // Always normalize copyright year & ISO timestamps for year-rollover stability
  text = text.replace(/©\s*20\d{2}\b/g, '© <YEAR>');
  text = text.replace(
    /\b\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})\b/g,
    '<TIMESTAMP>'
  );

  if (scrubDynamicNumbers) {
    text = text
      .replace(/\b\d{4}-\d{2}-\d{2}\b/g, '<DATE>')
      .replace(
        /\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{1,2}(?:,\s*\d{4})?\b/g,
        '<DATE>'
      )
      .replace(
        /\b\d+(?:\.\d+)?\s*(?:%|mi|km|min|hr|hrs|d|days|bpm|ml\/kg\/min|ratio)\b/gi,
        '<METRIC>'
      )
      .replace(/\b\d+:\d{2}(?::\d{2})?(?:\/mi)?\b/g, '<TIME>')
      .replace(/\b\d+(?:\.\d+)?\b/g, '<NUM>');
  }

  return `${text}\n`;
}

function summarizeLineDiff(expected, actual, maxLines = 12) {
  const expLines = expected.split('\n');
  const actLines = actual.split('\n');
  const diffs = [];
  const len = Math.max(expLines.length, actLines.length);
  for (let i = 0; i < len && diffs.length < maxLines; i += 1) {
    if (expLines[i] !== actLines[i]) {
      diffs.push(`L${i + 1}:\n  - ${expLines[i] ?? '<EOF>'}\n  + ${actLines[i] ?? '<EOF>'}`);
    }
  }
  return diffs.join('\n');
}

async function run() {
  fs.mkdirSync(ARIA_DIR, { recursive: true });
  if (INCLUDE_VISUAL) fs.mkdirSync(VISUAL_DIR, { recursive: true });

  const browser = await chromium.launch();
  const failures = [];
  let checked = 0;

  try {
    const context = await browser.newContext({
      reducedMotion: manifest.disableAnimations ? 'reduce' : 'no-preference',
    });
    const page = await context.newPage();

    if (manifest.disableAnimations) {
      await page.addInitScript(() => {
        const style = document.createElement('style');
        style.textContent = `
          *, *::before, *::after {
            animation-duration: 0s !important;
            animation-delay: 0s !important;
            transition-duration: 0s !important;
            transition-delay: 0s !important;
            caret-color: transparent !important;
          }
        `;
        document.addEventListener('DOMContentLoaded', () => document.head.appendChild(style));
      });
    }

    for (const route of manifest.routes) {
      const targetViewports = route.viewports || ['desktop'];

      for (const vpName of targetViewports) {
        const vp = manifest.viewports[vpName];
        assert.ok(vp, `Unknown viewport "${vpName}" in manifest`);

        await page.setViewportSize(vp);
        await page.goto(`${BASE_URL}${route.path}`, { waitUntil: 'networkidle' });
        await page.waitForSelector(READY_SELECTOR, { timeout: 10000 });
        await page.waitForTimeout(150);

        const snapId = `${route.name}.${vpName}`;

        // 1. Framework-Agnostic ARIA / Accessibility Tree Snapshot (OS-independent YAML)
        const rawAria = await page.locator(READY_SELECTOR).ariaSnapshot();
        const normalizedAria = normalizeAriaSnapshot(rawAria, {
          scrubDynamicNumbers: Boolean(route.scrubDynamicNumbers),
        });
        const ariaFile = path.join(ARIA_DIR, `${snapId}.aria.yml`);

        if (UPDATE) {
          fs.writeFileSync(ariaFile, normalizedAria, 'utf-8');
          console.log(`📝 Updated ARIA snapshot: ${snapId}.aria.yml`);
        } else if (!fs.existsSync(ariaFile)) {
          failures.push(`Missing ARIA baseline: ${snapId}.aria.yml (run with --update to create)`);
        } else {
          const expected = fs.readFileSync(ariaFile, 'utf-8');
          if (expected !== normalizedAria) {
            failures.push(
              `ARIA snapshot mismatch on ${snapId}:\n${summarizeLineDiff(expected, normalizedAria)}`
            );
          }
        }

        // 2. Optional Visual Pixel Snapshot (use Linux CI / Docker for consistent font rendering)
        if (INCLUDE_VISUAL) {
          const maskSelectors = [...(manifest.globalMasks || []), ...(route.masks || [])];
          const maskLocators = maskSelectors.map((sel) => page.locator(sel));
          const pngBuffer = await page.screenshot({
            fullPage: false,
            animations: 'disabled',
            mask: maskLocators,
          });
          const pngFile = path.join(VISUAL_DIR, `${snapId}.png`);

          if (UPDATE) {
            fs.writeFileSync(pngFile, pngBuffer);
            console.log(`📸 Updated Visual snapshot: ${snapId}.png`);
          } else if (!fs.existsSync(pngFile)) {
            failures.push(`Missing Visual baseline: ${snapId}.png (run with --visual --update)`);
          } else {
            const expectedBuf = fs.readFileSync(pngFile);
            if (!expectedBuf.equals(pngBuffer)) {
              const actualFile = path.join(VISUAL_DIR, `${snapId}.actual.png`);
              fs.writeFileSync(actualFile, pngBuffer);
              failures.push(
                `Visual snapshot changed on ${snapId} (wrote diff candidate ${snapId}.actual.png)`
              );
            }
          }
        }

        checked += 1;
      }
    }
  } finally {
    await browser.close();
  }

  if (failures.length > 0) {
    console.error(`\n❌ Browser Snapshot Verification Failed (${failures.length} issue(s)):\n`);
    for (const msg of failures) console.error(`• ${msg}\n`);
    process.exit(1);
  }

  console.log(
    `✅ Framework-agnostic Playwright snapshots ${UPDATE ? 'updated' : 'verified'} (${checked} route-viewport checks, framework=${manifest.framework}).`
  );
}

run().catch((err) => {
  console.error('❌ Snapshot runner error:', err);
  process.exit(1);
});
