const STORAGE_KEY = 'fhir_radar_checked_tests_v1';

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
 * Build a stable key for a specific regulation check item.
 */
export function makeTestCheckKey(ruleId, index) {
  return `${ruleId}::${index}`;
}

/**
 * Compute remaining test gaps for a single regulation.
 */
export function countRuleGaps(req, checkedMap) {
  const checks = req?.dummy_guide?.compliance_testing?.checks || [];
  let done = 0;
  for (let i = 0; i < checks.length; i += 1) {
    if (checkedMap[makeTestCheckKey(req.id, i)]) {
      done += 1;
    }
  }
  return {
    total: checks.length,
    done,
    gaps: Math.max(0, checks.length - done),
  };
}
