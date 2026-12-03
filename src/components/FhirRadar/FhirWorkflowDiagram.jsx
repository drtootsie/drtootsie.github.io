import React from 'react';
import { Col, Row } from 'react-bootstrap';

/**
 * Accessible, zero-dependency visual workflow diagram & functional example viewer
 * for FHIR & healthcare interoperability regulations (e.g., CDS Hooks + Da Vinci PAS,
 * TEFCA Facilitated FHIR + UDAP, 42 CFR Part 2 DS4P, HL7 PACIO + 360X).
 */
const FhirWorkflowDiagram = ({ functionalExample, workflowDiagram }) => {
  if (!workflowDiagram && !functionalExample) {
    return null;
  }

  const actors = workflowDiagram?.actors || [];
  const steps = workflowDiagram?.steps || [];

  return (
    <div className="fhir-diagram-wrap">
      {functionalExample && (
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

      {workflowDiagram && (
        <div>
          <div className="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-2">
            <div>
              <div className="small fw-bold text-uppercase" style={{ color: '#4b2078' }}>
                System Architecture &amp; Sequence Diagram
              </div>
              <h3 className="h5 fw-bold fhir-navy-heading mb-1">{workflowDiagram.title}</h3>
              {workflowDiagram.subtitle && (
                <p className="small fhir-subtle-text mb-0">{workflowDiagram.subtitle}</p>
              )}
            </div>
          </div>

          {/* Actor Swimlane Header */}
          {actors.length > 0 && (
            <div className="mt-3">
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

              {/* Clean Decorative Visual Bus Connector SVG */}
              <div className="d-none d-md-block mb-3" aria-hidden="true">
                <svg
                  viewBox="0 0 800 34"
                  width="100%"
                  height="34"
                  role="presentation"
                  style={{ display: 'block' }}
                >
                  <line
                    x1="95"
                    y1="17"
                    x2="705"
                    y2="17"
                    stroke="#0052a3"
                    strokeWidth="2.5"
                    strokeDasharray="6 4"
                  />
                  <circle cx="95" cy="17" r="6" fill="#0052a3" />
                  <polygon points="285,11 299,17 285,23" fill="#4b2078" />
                  <circle cx="305" cy="17" r="6" fill="#4b2078" />
                  <polygon points="495,11 509,17 495,23" fill="#006b5e" />
                  <circle cx="515" cy="17" r="6" fill="#006b5e" />
                  <polygon points="695,11 709,17 695,23" fill="#a4262c" />
                  <circle cx="705" cy="17" r="6" fill="#a4262c" />
                </svg>
              </div>
            </div>
          )}

          {/* Step-by-Step Sequence Flow */}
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
                        <span className="mx-2" style={{ color: '#0052a3' }} aria-hidden="true">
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
      )}
    </div>
  );
};

export default FhirWorkflowDiagram;
