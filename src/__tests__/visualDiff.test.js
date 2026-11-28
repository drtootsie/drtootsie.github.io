import { describe, it, expect } from 'vitest';
import {
  comparePngBuffers,
  createSolidPngBuffer,
  renderVisualDiffReportHtml,
} from '../../e2e/lib/pixelDiff.mjs';

describe('Pixel Visual Diff Engine (pixelmatch + pngjs)', () => {
  it('returns 0 changed pixels and passes for identical PNGs', () => {
    const imgA = createSolidPngBuffer(100, 100, [255, 255, 255, 255]);
    const imgB = createSolidPngBuffer(100, 100, [255, 255, 255, 255]);

    const result = comparePngBuffers(imgA, imgB, { maxDiffPct: 0.1 });
    expect(result.passed).toBe(true);
    expect(result.changedPixels).toBe(0);
    expect(result.totalPixels).toBe(10000);
    expect(result.diffPct).toBe(0);
    expect(result.dimensionMismatch).toBe(false);
    expect(result.diffBuffer.length).toBeGreaterThan(0);
  });

  it('detects exact pixel changes when a UI region shifts or recolors', () => {
    const baseline = createSolidPngBuffer(100, 100, [255, 255, 255, 255]);
    // Paint a 10x10 vivid blue block (100 pixels = 1.0%)
    const actual = createSolidPngBuffer(100, 100, [255, 255, 255, 255], {
      x: 20,
      y: 20,
      w: 10,
      h: 10,
      rgba: [10, 88, 202, 255],
    });

    const result = comparePngBuffers(baseline, actual, {
      threshold: 0.1,
      includeAA: true,
      maxDiffPct: 0.25,
    });
    expect(result.passed).toBe(false);
    expect(result.changedPixels).toBe(100);
    expect(result.diffPct).toBe(1);
    expect(result.dimensionMismatch).toBe(false);
  });

  it('flags dimension mismatches cleanly without crashing', () => {
    const baseline = createSolidPngBuffer(100, 80, [255, 255, 255, 255]);
    const actual = createSolidPngBuffer(100, 100, [255, 255, 255, 255]);

    const result = comparePngBuffers(baseline, actual, { maxDiffPct: 50 });
    expect(result.dimensionMismatch).toBe(true);
    expect(result.passed).toBe(false);
    expect(result.baselineSize).toEqual({ width: 100, height: 80 });
    expect(result.actualSize).toEqual({ width: 100, height: 100 });
    expect(result.changedPixels).toBeGreaterThan(0);
  });

  it('renders a valid HTML visual diff report with self-test metadata', () => {
    const html = renderVisualDiffReportHtml({
      generatedAt: '2026-11-28T22:00:00Z',
      maxDiffPct: 0.25,
      passedCount: 1,
      selfTest: {
        passed: true,
        cleanChangedPixels: 0,
        cleanDiffPct: 0,
        mutatedChangedPixels: 1420,
        mutatedDiffPct: 0.15,
      },
      results: [
        {
          name: 'home-desktop',
          route: '/',
          viewport: '1280x720',
          status: 'pass',
          changedPixels: 0,
          totalPixels: 921600,
          diffPct: 0,
          dimensionMismatch: false,
          baselineSize: { width: 1280, height: 720 },
          actualSize: { width: 1280, height: 720 },
          baselineFile: 'home-desktop.baseline.png',
          actualFile: 'home-desktop.actual.png',
          diffFile: 'home-desktop.diff.png',
        },
      ],
    });

    expect(html).toContain('Visual Diff Report');
    expect(html).toContain('home-desktop');
    expect(html).toContain('Pixel Diff Engine Self-Test');
    expect(html).toContain('VERIFIED');
  });
});
