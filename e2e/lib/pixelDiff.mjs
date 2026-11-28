import fs from 'node:fs';
import path from 'node:path';
import { PNG } from 'pngjs';
import pixelmatch from 'pixelmatch';

/**
 * Pads a PNG onto a transparent canvas of (targetWidth x targetHeight)
 * so dimension changes can still be diffed pixel-by-pixel instead of crashing.
 */
function padPng(src, targetWidth, targetHeight) {
  if (src.width === targetWidth && src.height === targetHeight) {
    return src;
  }
  const out = new PNG({ width: targetWidth, height: targetHeight, fill: true });
  // Fill with subtle neutral gray alpha so added/missing regions stand out cleanly in diff
  out.data.fill(0);
  PNG.bitblt(src, out, 0, 0, src.width, src.height, 0, 0);
  return out;
}

/**
 * Compares two PNG buffers pixel-by-pixel using Mapbox pixelmatch.
 *
 * @param {Buffer} baselineBuf
 * @param {Buffer} actualBuf
 * @param {object} [options]
 * @param {number} [options.threshold=0.1] Per-pixel YIQ color distance threshold (0..1)
 * @param {boolean} [options.includeAA=false] Whether to count anti-aliased pixels as diffs
 * @param {number} [options.maxDiffPct=0.15] Maximum tolerated percentage of changed pixels (0..100)
 * @returns {{
 *   passed: boolean,
 *   changedPixels: number,
 *   totalPixels: number,
 *   diffPct: number,
 *   dimensionMismatch: boolean,
 *   baselineSize: { width: number, height: number },
 *   actualSize: { width: number, height: number },
 *   diffBuffer: Buffer,
 * }}
 */
export function comparePngBuffers(baselineBuf, actualBuf, options = {}) {
  const {
    threshold = 0.1,
    includeAA = false,
    maxDiffPct = 0.15,
  } = options;

  const baseImg = PNG.sync.read(baselineBuf);
  const actualImg = PNG.sync.read(actualBuf);

  const dimensionMismatch =
    baseImg.width !== actualImg.width || baseImg.height !== actualImg.height;

  const width = Math.max(baseImg.width, actualImg.width);
  const height = Math.max(baseImg.height, actualImg.height);

  const normBase = padPng(baseImg, width, height);
  const normActual = padPng(actualImg, width, height);
  const diffImg = new PNG({ width, height });

  const changedPixels = pixelmatch(
    normBase.data,
    normActual.data,
    diffImg.data,
    width,
    height,
    {
      threshold,
      includeAA,
      alpha: 0.15,
      diffColor: [255, 0, 128], // vivid magenta highlight for changed pixels
      diffColorAlt: [0, 180, 255],
    }
  );

  const totalPixels = width * height;
  const diffPct = totalPixels > 0 ? Number(((changedPixels / totalPixels) * 100).toFixed(4)) : 0;
  const passed = !dimensionMismatch && diffPct <= maxDiffPct;

  return {
    passed,
    changedPixels,
    totalPixels,
    diffPct,
    dimensionMismatch,
    baselineSize: { width: baseImg.width, height: baseImg.height },
    actualSize: { width: actualImg.width, height: actualImg.height },
    diffBuffer: PNG.sync.write(diffImg),
  };
}

/**
 * Generates a self-contained HTML Visual Diff Report referencing relative PNG files
 * in the same output directory (ideal for ephemeral GitHub Actions artifacts).
 */
export function renderVisualDiffReportHtml(summary) {
  const rows = summary.results
    .map((r) => {
      const badgeClass =
        r.status === 'pass'
          ? 'pass'
          : r.status === 'baseline-created'
            ? 'created'
            : 'fail';
      const badgeLabel =
        r.status === 'pass'
          ? 'PASS'
          : r.status === 'baseline-created'
            ? 'BASELINE CREATED'
            : 'PIXEL DIFF DETECTED';

      const imgRow =
        r.status === 'baseline-created'
          ? `<div class="panels"><figure><figcaption>Baseline Created</figcaption><img src="${r.actualFile}" alt="Actual ${r.name}" /></figure></div>`
          : `<div class="panels">
              <figure><figcaption>Baseline (${r.baselineSize.width}x${r.baselineSize.height})</figcaption><img src="${r.baselineFile}" alt="Baseline ${r.name}" /></figure>
              <figure><figcaption>Actual (${r.actualSize.width}x${r.actualSize.height})</figcaption><img src="${r.actualFile}" alt="Actual ${r.name}" /></figure>
              <figure><figcaption>Pixel Diff (${r.changedPixels.toLocaleString()} px / ${r.diffPct}%)</figcaption><img src="${r.diffFile}" alt="Diff ${r.name}" /></figure>
            </div>`;

      return `
        <section class="card ${badgeClass}">
          <header>
            <div>
              <strong>${r.name}</strong>
              <span class="meta">${r.route} • ${r.viewport}</span>
            </div>
            <span class="badge ${badgeClass}">${badgeLabel} (${r.diffPct}%)</span>
          </header>
          <p class="stats">
            Changed Pixels: <strong>${r.changedPixels.toLocaleString()}</strong> / ${r.totalPixels.toLocaleString()}
            (Threshold: &le; ${summary.maxDiffPct}%)
            ${r.dimensionMismatch ? ' • <strong>⚠️ Dimension mismatch detected</strong>' : ''}
          </p>
          ${imgRow}
        </section>`;
    })
    .join('\n');

  const selfTestBlock = summary.selfTest
    ? `<section class="card ${summary.selfTest.passed ? 'pass' : 'fail'}">
        <header>
          <div><strong>Pixel Diff Engine Self-Test</strong> <span class="meta">Synthetic DOM mutation verification</span></div>
          <span class="badge ${summary.selfTest.passed ? 'pass' : 'fail'}">${summary.selfTest.passed ? 'VERIFIED' : 'FAILED'}</span>
        </header>
        <p class="stats">
          Mutated capture detected <strong>${summary.selfTest.mutatedChangedPixels.toLocaleString()}</strong> changed pixels (${summary.selfTest.mutatedDiffPct}%) •
          Clean re-capture detected <strong>${summary.selfTest.cleanChangedPixels.toLocaleString()}</strong> changed pixels (${summary.selfTest.cleanDiffPct}%).
        </p>
      </section>`
    : '';

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Visual Diff Report — ${summary.generatedAt}</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; margin: 0; padding: 24px; background: #f8f9fa; color: #212529; }
    h1 { margin: 0 0 8px; }
    .sub { color: #565e64; margin: 0 0 24px; }
    .card { background: #fff; border: 1px solid #dee2e6; border-left: 5px solid #0a58ca; border-radius: 10px; padding: 16px; margin-bottom: 18px; }
    .card.pass { border-left-color: #146c43; }
    .card.fail { border-left-color: #bb2d3b; }
    .card.created { border-left-color: #0a58ca; }
    header { display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; }
    .meta { color: #565e64; font-size: 0.9rem; margin-left: 8px; }
    .stats { font-size: 0.9rem; color: #495057; margin: 8px 0 12px; }
    .badge { padding: 4px 10px; border-radius: 999px; font-size: 0.8rem; font-weight: 700; color: #fff; }
    .badge.pass { background: #146c43; }
    .badge.fail { background: #bb2d3b; }
    .badge.created { background: #0a58ca; }
    .panels { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 12px; }
    figure { margin: 0; border: 1px solid #dee2e6; border-radius: 6px; padding: 8px; background: #fcfcfd; }
    figcaption { font-size: 0.8rem; font-weight: 600; margin-bottom: 6px; color: #495057; }
    img { width: 100%; height: auto; display: block; border: 1px solid #e9ecef; }
  </style>
</head>
<body>
  <h1>Visual Diff Report</h1>
  <p class="sub">Generated ${summary.generatedAt} • ${summary.passedCount}/${summary.results.length} passed • Threshold &le; ${summary.maxDiffPct}%</p>
  ${selfTestBlock}
  ${rows}
</body>
</html>`;
}

/**
 * Helper to create a solid-color PNG buffer (useful for unit tests and synthetic fixtures).
 */
export function createSolidPngBuffer(width, height, rgba = [255, 255, 255, 255], rect = null) {
  const png = new PNG({ width, height });
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (width * y + x) << 2;
      const inRect =
        rect &&
        x >= rect.x &&
        x < rect.x + rect.w &&
        y >= rect.y &&
        y < rect.y + rect.h;
      const color = inRect ? rect.rgba : rgba;
      png.data[idx] = color[0];
      png.data[idx + 1] = color[1];
      png.data[idx + 2] = color[2];
      png.data[idx + 3] = color[3];
    }
  }
  return PNG.sync.write(png);
}

export function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
  return path.resolve(dirPath);
}
