const STORAGE_KEY = 'fhir_radar_checked_tests_v1';
const CUSTOM_GAPS_KEY = 'fhir_radar_custom_gaps_v1';

/**
 * Load checked Inferno / compliance test keys from localStorage safely (SSR-safe).
 */
export function loadCheckedTests() {
  if (typeof window === 'undefined' || !window.localStorage) {
    return {};
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

/**
 * Persist checked Inferno / compliance test keys to localStorage safely.
 */
export function saveCheckedTests(nextState) {
  if (typeof window === 'undefined' || !window.localStorage) {
    return;
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
  } catch {
    // Ignore storage quota / private-mode errors
  }
}

/**
 * Load user-logged custom gap items keyed by regulation ID (SSR-safe).
 */
export function loadCustomGaps() {
  if (typeof window === 'undefined' || !window.localStorage) {
    return {};
  }
  try {
    const raw = window.localStorage.getItem(CUSTOM_GAPS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

/**
 * Persist user-logged custom gap items to localStorage safely.
 */
export function saveCustomGaps(nextState) {
  if (typeof window === 'undefined' || !window.localStorage) {
    return;
  }
  try {
    window.localStorage.setItem(CUSTOM_GAPS_KEY, JSON.stringify(nextState));
  } catch {
    // Ignore storage quota / private-mode errors
  }
}

/**
 * Build a stable key for a specific regulation check item.
 */
export function makeTestCheckKey(ruleId, index) {
  return `${ruleId}::${index}`;
}

/**
 * Compute remaining test gaps for a single regulation (official Inferno checks + custom gaps).
 */
export function countRuleGaps(req, checkedMap = {}, customGapsMap = {}) {
  const checks = req?.dummy_guide?.compliance_testing?.checks || [];
  const customItems = Array.isArray(customGapsMap?.[req?.id]) ? customGapsMap[req.id] : [];
  let done = 0;
  const openItems = [];

  for (let i = 0; i < checks.length; i += 1) {
    if (checkedMap[makeTestCheckKey(req.id, i)]) {
      done += 1;
    } else {
      openItems.push(checks[i]);
    }
  }

  for (let j = 0; j < customItems.length; j += 1) {
    const item = customItems[j];
    if (item?.done) {
      done += 1;
    } else if (item?.text) {
      openItems.push(`[Custom Gap] ${item.text}`);
    }
  }

  const total = checks.length + customItems.length;
  return {
    total,
    done,
    gaps: Math.max(0, total - done),
    openItems,
  };
}

/**
 * Build a clean Markdown/Slack gap report across one or more regulations.
 */
export function buildGapReportMarkdown(rules, checkedMap = {}, customGapsMap = {}) {
  const lines = ['# FHIR & Interop Gap Report', ''];
  let totalOpen = 0;
  let totalAll = 0;

  for (const req of rules || []) {
    const stats = countRuleGaps(req, checkedMap, customGapsMap);
    totalOpen += stats.gaps;
    totalAll += stats.total;
    if (stats.total === 0) continue;

    const statusLabel = stats.gaps === 0 ? 'READY (0 gaps)' : `${stats.gaps}/${stats.total} open`;
    lines.push(
      `## ${req.short_name || req.title} (${req.deadline_label || 'Ongoing'}) — ${statusLabel}`
    );
    if (stats.openItems.length > 0) {
      for (const item of stats.openItems) {
        lines.push(`- [ ] ${item}`);
      }
    } else {
      lines.push('- [x] All tracked Inferno & compliance checks verified');
    }
    lines.push('');
  }

  lines.splice(
    1,
    0,
    `**Summary:** ${totalOpen} open gaps remaining (${totalAll - totalOpen}/${totalAll} checks verified)`,
    ''
  );
  return lines.join('\n').trim();
}
