import React, { useEffect, useId, useMemo, useState } from 'react';
import { Button, Col, Row } from 'react-bootstrap';
import { buildMermaidSequenceDiagram } from './mermaidBuilder';

let mermaidInitialized = false;

/**
 * Accessible visual workflow diagram & functional example viewer
 * for FHIR & healthcare interoperability regulations (e.g., CDS Hooks + Da Vinci PAS,
 * TEFCA Facilitated FHIR + UDAP, 42 CFR Part 2 DS4P, HL7 PACIO + 360X).
 * Renders an interactive Mermaid sequenceDiagram alongside a detailed step-by-step breakdown.
 */
const FhirWorkflowDiagram = ({
  functionalExample,
  workflowDiagram,
  showFunctionalExample = true,
  showWorkflowDiagram = true,
}) => {
  const reactId = useId();
  const safeDiagramId = useMemo(
    () => `fhir-mermaid-${reactId.replace(/[^a-zA-Z0-9_-]/g, '')}`,
    [reactId]
  );
  const mermaidDefinition = useMemo(
    () => buildMermaidSequenceDiagram(workflowDiagram),
    [workflowDiagram]
  );

  const [svgMarkup, setSvgMarkup] = useState('');
  const [showSource, setShowSource] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;

    if (!mermaidDefinition) {
      setSvgMarkup('');
      return () => {
        cancelled = true;
      };
    }

    // Mermaid relies on SVG layout metrics (getBBox) not available in minimal jsdom
    if (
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
                'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
              fontSize: '14px',
              primaryColor: '#eff6ff',
              primaryTextColor: '#0b2545',
              primaryBorderColor: '#0052a3',
              lineColor: '#0052a3',
              secondaryColor: '#f3e8ff',
              tertiaryColor: '#ecfdf5',
              actorBkg: '#0b2545',
              actorBorder: '#0052a3',
              actorTextColor: '#ffffff',
              actorLineColor: '#94a3b8',
              signalColor: '#0b2545',
              signalTextColor: '#0f172a',
              labelBoxBkgColor: '#f8fafc',
              labelBoxBorderColor: '#cbd5e1',
              labelTextColor: '#0b2545',
              loopTextColor: '#4b2078',
              noteBkgColor: '#fefce8',
              noteBorderColor: '#fde047',
              noteTextColor: '#0f172a',
              sequenceNumberColor: '#ffffff',
            },
            sequence: {
              diagramMarginX: 20,
              diagramMarginY: 16,
              actorMargin: 44,
              width: 170,
              height: 54,
              boxMargin: 10,
              boxTextMargin: 6,
              noteMargin: 10,
              messageMargin: 42,
              mirrorActors: false,
              useMaxWidth: true,
              wrap: true,
            },
          });
          mermaidInitialized = true;
        }

        const { svg } = await mermaid.render(safeDiagramId, mermaidDefinition);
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
  }, [mermaidDefinition, safeDiagramId]);

  const handleCopyMermaid = async () => {
    if (!mermaidDefinition || typeof navigator === 'undefined' || !navigator.clipboard) {
      return;
    }
    try {
      await navigator.clipboard.writeText(mermaidDefinition);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard write may be blocked in non-HTTPS contexts
    }
  };

  if (
    (!showWorkflowDiagram || !workflowDiagram) &&
    (!showFunctionalExample || !functionalExample)
  ) {
    return null;
  }

  const actors = workflowDiagram?.actors || [];
  const steps = workflowDiagram?.steps || [];

  return (
    <div className="fhir-diagram-wrap">
      {showFunctionalExample && functionalExample && (
        <div className="mb-4">
          <div className="fhir-kicker-label mb-1">Real-World Functional Example</div>
          <h3 className="h5 fw-bold fhir-navy-heading mb-2">{functionalExample.title}</h3>
          <p className="mb-3 text-dark">{functionalExample.scenario}</p>

          <Row className="g-3">
            <Col xs={12} md={6}>
              <div className="fhir-before-card h-100">
                <div className="small fw-bold text-uppercase mb-1" style={{ color: '#991b1b' }}>
                  Before (Legacy Friction)
                </div>
                <p className="small mb-0">{functionalExample.before_state}</p>
              </div>
            </Col>
            <Col xs={12} md={6}>
              <div className="fhir-after-card h-100">
                <div className="small fw-bold text-uppercase mb-1" style={{ color: '#065f46' }}>
                  After (Target Architecture)
                </div>
                <p className="small mb-0">{functionalExample.after_state}</p>
              </div>
            </Col>
          </Row>

          {functionalExample.business_outcome && (
            <div className="mt-3 p-3 bg-white border rounded-3 small text-dark">
              <strong className="fhir-navy-heading">Operational Outcome:</strong>{' '}
              {functionalExample.business_outcome}
            </div>
          )}
        </div>
      )}

      {showWorkflowDiagram && workflowDiagram && (
        <div>
          <div className="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-3">
            <div>
              <div className="small fw-bold text-uppercase" style={{ color: '#4b2078' }}>
                System Architecture &amp; Mermaid Sequence Diagram
              </div>
              <h3 className="h5 fw-bold fhir-navy-heading mb-1">{workflowDiagram.title}</h3>
              {workflowDiagram.subtitle && (
                <p className="small fhir-subtle-text mb-0">{workflowDiagram.subtitle}</p>
              )}
            </div>

            {mermaidDefinition && (
              <div className="d-flex align-items-center gap-2">
                <Button
                  type="button"
                  variant="outline-secondary"
                  size="sm"
                  onClick={() => setShowSource((prev) => !prev)}
                  aria-expanded={showSource}
                >
                  {showSource ? 'Hide Mermaid Source' : 'Mermaid Source'}
                </Button>
                <Button
                  type="button"
                  variant="outline-primary"
                  size="sm"
                  onClick={handleCopyMermaid}
                >
                  {copied ? 'Copied' : 'Copy Mermaid'}
                </Button>
              </div>
            )}
          </div>

          {/* Actor Swimlane Summary */}
          {actors.length > 0 && (
            <div className="fhir-actor-lane" role="list" aria-label="Participating systems">
              {actors.map((actor, index) => (
                <div
                  key={actor.id || actor.name}
                  role="listitem"
                  className={`fhir-actor-node tone-${actor.tone || 'cobalt'}`}
                >
                  <div className="d-flex justify-content-between align-items-start gap-1">
                    <span className="fhir-actor-name">{actor.name}</span>
                    <span className="small fw-bold" style={{ opacity: 0.9 }} aria-hidden="true">
                      0{index + 1}
                    </span>
                  </div>
                  <div className="fhir-actor-role">{actor.role}</div>
                </div>
              ))}
            </div>
          )}

          {/* Rendered Mermaid Sequence Diagram */}
          {svgMarkup && (
            <div
              className="fhir-mermaid-card mb-3"
              role="img"
              tabIndex={0}
              aria-label={`Mermaid sequence diagram: ${workflowDiagram.title}`}
            >
              <div className="fhir-mermaid-svg" dangerouslySetInnerHTML={{ __html: svgMarkup }} />
            </div>
          )}

          {/* Optional Collapsible Mermaid Definition */}
          {showSource && mermaidDefinition && (
            <pre
              className="fhir-mermaid-source mb-3"
              aria-label="Mermaid sequence diagram source"
              tabIndex={0}
            >
              <code>{mermaidDefinition}</code>
            </pre>
          )}

          {/* Accessible Step-by-Step Sequence Breakdown (Collapsible) */}
          {steps.length > 0 && (
            <details className="fhir-details-toggle mt-3">
              <summary>
                <span>Step-by-Step Sequence Breakdown ({steps.length} Steps)</span>
              </summary>
              <div className="fhir-details-body">
                <ol className="fhir-sequence-list list-unstyled mb-0">
                  {steps.map((s) => (
                    <li key={s.step} className="fhir-sequence-step">
                      <div className="d-flex align-items-start gap-3">
                        <span className="fhir-step-badge" aria-label={`Step ${s.step}`}>
                          {s.step}
                        </span>
                        <div className="flex-grow-1 min-w-0">
                          <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-1">
                            <div className="fw-bold fhir-navy-heading">
                              <span>{s.from}</span>
                              <span
                                className="mx-2"
                                style={{ color: '#0052a3' }}
                                aria-hidden="true"
                              >
                                &rarr;
                              </span>
                              <span>{s.to}</span>
                            </div>
                            <span className="fhir-protocol-pill">{s.protocol}</span>
                          </div>

                          <div className="fw-semibold small text-dark mb-1">{s.action}</div>
                          <p className="small fhir-subtle-text mb-2">{s.detail}</p>

                          {s.payload && (
                            <div className="small">
                              <span className="fw-semibold text-dark me-1">Payload:</span>
                              <code className="fhir-code-chip">{s.payload}</code>
                            </div>
                          )}
                        </div>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </details>
          )}
        </div>
      )}
    </div>
  );
};

export default FhirWorkflowDiagram;
