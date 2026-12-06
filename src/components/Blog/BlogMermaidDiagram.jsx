import React, { useEffect, useId, useState } from 'react';

let mermaidInitialized = false;

const BlogMermaidDiagram = ({ definition, caption }) => {
  const reactId = useId();
  const safeId = `blog-mermaid-${reactId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const [svgMarkup, setSvgMarkup] = useState('');
  const [showSource, setShowSource] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setSvgMarkup('');

    if (
      !definition ||
      typeof window === 'undefined' ||
      typeof document === 'undefined' ||
      typeof SVGGraphicsElement === 'undefined' ||
      typeof SVGGraphicsElement.prototype.getBBox !== 'function'
    ) {
      return () => {
        cancelled = true;
      };
    }

    (async () => {
      try {
        const { default: mermaid } = await import('mermaid');
        if (!mermaidInitialized) {
          mermaid.initialize({
            startOnLoad: false,
            securityLevel: 'strict',
            theme: 'base',
            themeVariables: {
              fontFamily:
                "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
              fontSize: '14px',
              primaryColor: '#eef2f7',
              primaryTextColor: '#141d2b',
              primaryBorderColor: '#134e8e',
              lineColor: '#134e8e',
              secondaryColor: '#f3efe8',
              secondaryBorderColor: '#9a4208',
              secondaryTextColor: '#141d2b',
              tertiaryColor: '#ecfdf5',
              tertiaryBorderColor: '#0f766e',
              actorBkg: '#141d2b',
              actorBorder: '#134e8e',
              actorTextColor: '#ffffff',
              actorLineColor: '#94a3b8',
              signalColor: '#141d2b',
              signalTextColor: '#141d2b',
              labelBoxBkgColor: '#faf8f5',
              labelBoxBorderColor: '#cbd5e1',
              labelTextColor: '#141d2b',
              noteBkgColor: '#fefce8',
              noteBorderColor: '#d97706',
              noteTextColor: '#141d2b',
              edgeLabelBackground: '#ffffff',
            },
            flowchart: {
              curve: 'basis',
              padding: 14,
              useMaxWidth: true,
              htmlLabels: true,
            },
            sequence: {
              diagramMarginX: 16,
              diagramMarginY: 14,
              actorMargin: 36,
              width: 155,
              height: 48,
              messageMargin: 36,
              mirrorActors: false,
              useMaxWidth: true,
              wrap: true,
            },
          });
          mermaidInitialized = true;
        }

        const { svg } = await mermaid.render(safeId, definition);
        if (!cancelled) {
          setSvgMarkup(svg);
        }
      } catch {
        if (!cancelled) {
          setSvgMarkup('');
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [definition, safeId]);

  const handleCopy = async () => {
    if (!definition || typeof navigator === 'undefined' || !navigator.clipboard) {
      return;
    }
    try {
      await navigator.clipboard.writeText(definition);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable in restricted contexts
    }
  };

  return (
    <figure className="blog-diagram-card">
      <div className="blog-diagram-header">
        <span className="blog-diagram-label">
          {caption || 'Architecture Diagram'}
        </span>
        <div className="blog-diagram-actions">
          <button
            type="button"
            className="blog-diagram-btn"
            onClick={() => setShowSource((prev) => !prev)}
            aria-expanded={showSource}
          >
            {showSource ? 'Hide Source' : 'Mermaid Source'}
          </button>
          <button
            type="button"
            className="blog-diagram-btn"
            onClick={handleCopy}
          >
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
      </div>

      {svgMarkup ? (
        <div
          className="blog-diagram-svg"
          role="img"
          aria-label={caption || 'Architecture flow diagram'}
          tabIndex={0}
          dangerouslySetInnerHTML={{ __html: svgMarkup }}
        />
      ) : (
        <pre
          className="blog-diagram-fallback"
          tabIndex={0}
          aria-label={caption || 'Mermaid diagram source'}
        >
          <code>{definition}</code>
        </pre>
      )}

      {showSource && svgMarkup && (
        <pre className="blog-diagram-source" tabIndex={0} aria-label="Mermaid source code">
          <code>{definition}</code>
        </pre>
      )}
    </figure>
  );
};

export default BlogMermaidDiagram;
