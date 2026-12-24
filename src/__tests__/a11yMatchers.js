import axeCore from 'axe-core';
import { expect } from 'vitest';

/**
 * Run axe-core against a JSDOM container with Jest/Vitest ergonomics.
 * Note: JSDOM does not compute CSS styles or paint pixels, so color-contrast
 * is disabled here and enforced in real Chromium via @axe-core/playwright.
 */
export async function axe(container, options = {}) {
  const { rules = {}, ...rest } = options;
  return axeCore.run(container, {
    rules: {
      'color-contrast': { enabled: false },
      ...rules,
    },
    ...rest,
  });
}

function formatViolations(violations) {
  return violations
    .map((v) => {
      const targets = v.nodes
        .slice(0, 3)
        .map(
          (n) =>
            `    - ${n.target.join(' ')}: ${n.failureSummary?.replace(/\s+/g, ' ').trim() || ''}`
        )
        .join('\n');
      return `[${v.impact?.toUpperCase() || 'UNKNOWN'}] ${v.id}: ${v.help} (${v.helpUrl})\n${targets}`;
    })
    .join('\n\n');
}

export const toHaveNoViolations = {
  toHaveNoViolations(results) {
    const violations = results?.violations ?? [];
    const pass = violations.length === 0;
    return {
      pass,
      message: () =>
        pass
          ? 'Expected accessibility violations, but axe-core found none.'
          : `Expected no axe-core accessibility violations, found ${violations.length}:\n\n${formatViolations(violations)}`,
    };
  },
};

expect.extend(toHaveNoViolations);
