/**
 * Framework-Agnostic Snapshot Normalizer & Structural Skeleton Extractor
 *
 * Works identically across React, Angular, Vue, Svelte, Next.js, and static HTML.
 * Zero framework dependencies — drop into any Vitest, Jest, or Playwright suite.
 */

const VOID_TAGS = new Set([
  'area',
  'base',
  'br',
  'col',
  'embed',
  'hr',
  'img',
  'input',
  'link',
  'meta',
  'param',
  'source',
  'track',
  'wbr',
]);

/**
 * Strips framework-injected comments, scoped CSS hashes, and unstable runtime IDs
 * so React, Angular, and Vue DOM outputs canonicalize to the same clean HTML.
 */
export function stripFrameworkArtifacts(rawHtml) {
  let html = String(rawHtml ?? '');

  // 1. Strip HTML comments (React <!-- --> / <!--$-->, Angular <!--bindings=...--> / <!--container-->, Vue <!--[--> / <!---->)
  html = html.replace(/<!--[\s\S]*?-->/g, '');

  // 2. Strip Angular scoped & debug attributes (_ngcontent-*, _nghost-*, ng-reflect-*, ng-version)
  html = html.replace(/\s+(?:_ngcontent|ng-reflect|_nghost)-[a-zA-Z0-9_-]+(?:="[^"]*")?/g, '');
  html = html.replace(/\s+ng-version="[^"]*"/g, '');
  html = html.replace(/\s+ng-star-inserted(?=\s|"|>)/g, '');

  // 3. Strip Vue scoped CSS attributes (data-v-xxxxxxxx)
  html = html.replace(/\s+data-v-[a-f0-9]+(?:="[^"]*")?/gi, '');

  // 4. Strip React legacy/SSR hydration attributes
  html = html.replace(/\s+data-reactroot(?:="[^"]*")?/g, '');
  html = html.replace(/\s+data-reactid="[^"]*"/g, '');

  // 5. Strip Angular animation helper classes (ng-tns-c123-4, ng-trigger-*)
  html = html.replace(/\bng-(?:tns-c\d+-\d+|trigger-[a-zA-Z0-9_-]+|star-inserted)\b/g, '');

  // 6. Normalize framework-generated dynamic IDs (React useId :r0: / :R2q: standalone or embedded, Angular Material, React Aria)
  const idMap = new Map();
  let idCounter = 0;
  const mapVolatileId = (rawId) => {
    if (!idMap.has(rawId)) {
      idCounter += 1;
      idMap.set(rawId, `snapshot-id-${idCounter}`);
    }
    return idMap.get(rawId);
  };

  html = html.replace(
    /\b(id|for|aria-controls|aria-labelledby|aria-describedby)="([^"]*(?::[rR][a-zA-Z0-9]+:|_[rR]_[a-zA-Z0-9]+_|mat-[a-z]+-\d+|cdk-describedby-message-[a-zA-Z0-9-]+|react-aria\d+-\d+)[^"]*)"/g,
    (_, attr, val) => {
      const normalized = val.replace(
        /(?::[rR][a-zA-Z0-9]+:|_[rR]_[a-zA-Z0-9]+_|mat-[a-z]+-\d+|cdk-describedby-message-[a-zA-Z0-9-]+|react-aria\d+-\d+)/g,
        (token) => mapVolatileId(token)
      );
      return `${attr}="${normalized}"`;
    }
  );

  // 7. Collapse leftover whitespace inside class="..." and remove empty class attributes
  html = html.replace(/\s+class="([^"]*)"/g, (_, classes) => {
    const cleaned = classes.trim().replace(/\s+/g, ' ');
    return cleaned ? ` class="${cleaned}"` : '';
  });

  // 8. Normalize boolean & spacing quirks inside opening tags
  html = html.replace(/\s+>/g, '>');
  html = html.replace(/\s+\/>/g, ' />');

  return html.trim();
}

/**
 * Replaces the inner HTML of any element carrying `data-snapshot-mask` with `[MASKED]`,
 * tracking nested tags of the same name so container elements (e.g. 7-day check strips,
 * live feed lists, or KPI wrappers with child <strong>/<span> nodes) mask cleanly
 * without breaking DOM balance.
 */
function maskTaggedSubtrees(html) {
  const openRe = /<([a-zA-Z0-9-]+)([^>]*\bdata-snapshot-mask(?:="[^"]*")?[^>]*)>/g;
  let result = '';
  let cursor = 0;

  while (cursor < html.length) {
    openRe.lastIndex = cursor;
    const match = openRe.exec(html);
    if (!match) {
      result += html.slice(cursor);
      break;
    }

    const fullOpen = match[0];
    const tagName = match[1].toLowerCase();
    const startIdx = match.index;
    const afterOpen = startIdx + fullOpen.length;

    result += html.slice(cursor, afterOpen);

    if (fullOpen.endsWith('/>') || VOID_TAGS.has(tagName)) {
      cursor = afterOpen;
      continue;
    }

    // Scan forward for balanced matching closing tag </tagName>
    const tagScanRe = new RegExp(`<(\\/?)${tagName}\\b[^>]*>`, 'gi');
    tagScanRe.lastIndex = afterOpen;
    let depth = 1;
    let closeMatch = null;
    while (depth > 0) {
      const nextTag = tagScanRe.exec(html);
      if (!nextTag) break;
      const isClosing = nextTag[1] === '/';
      const isSelfClosing = nextTag[0].endsWith('/>');
      if (isClosing) {
        depth -= 1;
        if (depth === 0) {
          closeMatch = nextTag;
        }
      } else if (!isSelfClosing) {
        depth += 1;
      }
    }

    if (closeMatch) {
      result += `[MASKED]${closeMatch[0]}`;
      cursor = closeMatch.index + closeMatch[0].length;
    } else {
      cursor = afterOpen;
    }
  }

  return result;
}

/**
 * Masks volatile values (copyright years, ISO timestamps, custom patterns) so
 * daily automated data syncs and clock rollovers never trigger false snapshot failures.
 */
export function maskDynamicValues(html, options = {}) {
  const { maskCopyrightYear = true, maskIsoTimestamps = true, customMasks = [] } = options;

  let out = String(html ?? '');

  if (maskCopyrightYear) {
    out = out.replace(/(©|&copy;)\s*20\d{2}\b/g, '$1 [YEAR]');
  }

  if (maskIsoTimestamps) {
    out = out.replace(
      /\b\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})\b/g,
      '[TIMESTAMP]'
    );
  }

  // Mask contents of any element explicitly tagged with data-snapshot-mask (supports nested tags)
  out = maskTaggedSubtrees(out);

  for (const [pattern, replacement] of customMasks) {
    out = out.replace(pattern, replacement);
  }

  return out;
}

/**
 * Pretty-prints normalized HTML into deterministic, readable lines for clean git diffs.
 */
export function formatCanonicalHtml(rawHtml, options = {}) {
  const cleaned = maskDynamicValues(stripFrameworkArtifacts(rawHtml), options)
    .replace(/>\s+</g, '><')
    .trim();

  const tokens = cleaned.match(/(<[^>]+>|[^<]+)/g) || [];
  const lines = [];
  let depth = 0;

  for (const rawToken of tokens) {
    const token = rawToken.trim();
    if (!token) continue;

    if (token.startsWith('</')) {
      depth = Math.max(0, depth - 1);
      lines.push(`${'  '.repeat(depth)}${token}`);
    } else if (token.startsWith('<')) {
      const tagMatch = token.match(/^<([a-zA-Z0-9-]+)/);
      const tagName = tagMatch ? tagMatch[1].toLowerCase() : '';
      const isSelfClosing = token.endsWith('/>') || VOID_TAGS.has(tagName);
      lines.push(`${'  '.repeat(depth)}${token}`);
      if (!isSelfClosing && !token.startsWith('<!')) {
        depth += 1;
      }
    } else {
      const normalizedText = token.replace(/\s+/g, ' ');
      lines.push(`${'  '.repeat(depth)}${normalizedText}`);
    }
  }

  return lines.join('\n');
}

/**
 * Extracts a compact, semantic UI structure tree (landmarks, headings, nav links,
 * tabs, buttons, form controls, table headers).
 *
 * Ideal for live data-synced routes (telemetry dashboards, stats tables) where
 * numeric data updates daily, while structural UI regressions must still fail CI.
 */
export function extractStructuralSkeleton(rawHtml, options = {}) {
  const { maskDynamicText = false } = options;
  const cleaned = maskDynamicValues(stripFrameworkArtifacts(rawHtml), options);

  const normalizeText = (raw) => {
    let text = raw
      .replace(/&amp;/g, '&')
      .replace(/&copy;/g, '©')
      .replace(/&nbsp;/g, ' ')
      .replace(/&rarr;/g, '→')
      .replace(/\s+/g, ' ')
      .trim();
    if (maskDynamicText) {
      text = text
        .replace(/\b\d{4}-\d{2}-\d{2}\b/g, '<DATE>')
        .replace(
          /\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{1,2}(?:,\s*\d{4})?\b/g,
          '<DATE>'
        )
        .replace(
          /\b\d+(?:\.\d+)?\s*(?:%|mi|km|min|hr|hrs|d|days|bpm|ml\/kg\/min|ratio|s|ms)\b/gi,
          '<METRIC>'
        )
        .replace(/\b\d+:\d{2}(?::\d{2})?(?:\/mi)?\b/g, '<TIME>')
        .replace(/\b\d+(?:\.\d+)?\b/g, '<NUM>');
    }
    return text;
  };

  const getAttr = (attrs, name) => {
    const match = attrs.match(new RegExp(`\\b${name}="([^"]*)"`, 'i'));
    return match ? match[1] : null;
  };

  const LANDMARKS = new Set(['header', 'nav', 'main', 'footer', 'section', 'aside']);
  const HEADINGS = new Set(['h1', 'h2', 'h3', 'h4', 'h5', 'h6']);
  const CONTROLS = new Set(['a', 'button', 'th']);
  const INPUTS = new Set(['input', 'select', 'textarea']);

  const tokens = cleaned.match(/(<[^>]+>|[^<]+)/g) || [];
  const lines = [];
  const stack = [];
  let capture = null;

  const indent = () => '  '.repeat(stack.length);

  for (const token of tokens) {
    if (token.startsWith('</')) {
      const tag = token.slice(2, -1).trim().toLowerCase();
      if (capture && capture.tag === tag) {
        const text = normalizeText(capture.text.join(' '));
        const suffix = capture.meta ? ` ${capture.meta}` : '';
        if (text || capture.alwaysEmit) {
          lines.push(`${indent()}${capture.prefix} ${text || '(empty)'}${suffix}`);
        }
        capture = null;
      }
      if (stack.length > 0 && stack[stack.length - 1] === tag) {
        stack.pop();
        lines.push(`${indent()}</${tag}>`);
      }
      continue;
    }

    if (token.startsWith('<')) {
      const match = token.match(/^<([a-zA-Z0-9-]+)([\s\S]*?)(\/?)>$/);
      if (!match) continue;
      const tag = match[1].toLowerCase();
      const attrs = match[2] || '';
      const selfClosing = match[3] === '/' || VOID_TAGS.has(tag);
      const role = getAttr(attrs, 'role');

      if (LANDMARKS.has(tag) && !selfClosing) {
        const ariaLabel = getAttr(attrs, 'aria-label');
        const labelAttr = ariaLabel ? ` label="${ariaLabel}"` : '';
        lines.push(`${indent()}<${tag}${labelAttr}>`);
        stack.push(tag);
        continue;
      }

      if (INPUTS.has(tag)) {
        const type = getAttr(attrs, 'type') || tag;
        const placeholder =
          getAttr(attrs, 'placeholder') ||
          getAttr(attrs, 'aria-label') ||
          getAttr(attrs, 'name') ||
          '';
        lines.push(`${indent()}[${tag}:${type}] ${normalizeText(placeholder)}`.trim());
        continue;
      }

      if (!capture && (HEADINGS.has(tag) || CONTROLS.has(tag) || role === 'tab')) {
        let prefix = `[${tag}]`;
        let meta = '';
        if (HEADINGS.has(tag)) prefix = `<${tag}>`;
        if (role === 'tab') prefix = '[tab]';
        else if (tag === 'button') prefix = '[button]';
        else if (tag === 'a') {
          prefix = '[link]';
          const isMaskedLink = /\bdata-snapshot-mask(?:="[^"]*")?/.test(attrs);
          const href = getAttr(attrs, 'href');
          if (href) meta = maskDynamicText && isMaskedLink ? '-> [MASKED]' : `-> ${href}`;
        } else if (tag === 'th') {
          prefix = '[col]';
        }
        capture = { tag, prefix, meta, text: [], alwaysEmit: false };
      }
      continue;
    }

    if (capture) {
      capture.text.push(token);
    }
  }

  return lines.join('\n');
}

/**
 * Vitest / Jest custom snapshot serializer factory for HTML strings.
 * Usage: expect.addSnapshotSerializer(createHtmlSnapshotSerializer());
 */
export function createHtmlSnapshotSerializer(options = {}) {
  return {
    test(val) {
      return typeof val === 'string' && /^<[a-zA-Z]/.test(val.trim());
    },
    serialize(val) {
      return formatCanonicalHtml(val, options);
    },
  };
}
