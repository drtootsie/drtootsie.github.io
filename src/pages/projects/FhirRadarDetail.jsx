import React, { useEffect, useState } from 'react';
import { Badge, Col, Row, Table } from 'react-bootstrap';
import { Link, useParams } from 'react-router-dom';
import radarData from '../../data/fhir_radar.json';
import FhirWorkflowDiagram from '../../components/FhirRadar/FhirWorkflowDiagram';
import './FhirRadar.css';

const URGENCY_META = {
  critical: { label: 'Critical / Imminent', bg: 'danger' },
  high: { label: 'High Priority', bg: 'primary' },
  watch: { label: 'Active Baseline', bg: 'secondary' },
};

function statusClass(status) {
  const norm = String(status || 'ongoing').toLowerCase();
  if (norm.includes('imminent')) return 'status-imminent';
  if (norm.includes('active')) return 'status-active';
  if (norm.includes('upcoming')) return 'status-upcoming';
  return 'status-ongoing';
}

function impactLevelClass(level) {
  const norm = String(level || '').toLowerCase();
  if (norm.startsWith('high')) return 'level-high';
  if (norm.startsWith('medium')) return 'level-medium';
  return 'level-low';
}

function buildJiraBrief(req) {
  const impact = req.engineering_impact || {};
  const testability = req.testability || {};
  const cert = req.certification_requirements || {};
  const resources = (impact.fhir_resources || []).join(', ');
  const dueLines = (req.due_dates || []).map(
    (d) => `  - **${d.date}** (${d.status}): ${d.milestone}`
  );
  const integrationLines = (req.impacted_integrations || []).map(
    (i) => `  - **${i.system}** [${i.protocol}] (${i.impact_level}): ${i.details}`
  );
  return [
    `## [${req.code}] ${req.title}`,
    `- **Agency / Authority:** ${req.agency}`,
    `- **Status:** ${req.status} (${req.deadline_label})`,
    `- **Purpose:** ${req.tweet_summary || req.executive_summary}`,
    '',
    '### Key Due Dates',
    ...dueLines,
    '',
    '### Certification Requirements',
    `- **Program:** ${cert.program || 'ASTP/ONC / CMS'}`,
    ...(cert.criteria || []).map((c) => `  - ${c}`),
    `- **Verification:** ${cert.verification || testability.inferno_suite || 'ASTP/ONC Inferno'}`,
    '',
    '### Impacted Integrations',
    ...integrationLines,
    '',
    '### Engineering Acceptance Criteria',
    `- **Impacted FHIR R4 Resources:** ${resources || 'TBD'}`,
    `- **Auth & Security Requirements:** ${impact.auth_security || 'SMART on FHIR v2'}`,
    `- **USCDI / Payload Deltas:** ${impact.uscdi_delta || 'Aligned with US Core'}`,
    `- **Authoritative Source:** ${req.source_url}`,
  ].join('\n');
}

const FhirRadarDetail = () => {
  const { ruleId } = useParams();
  const [copied, setCopied] = useState(false);

  const requirements = radarData?.requirements || [];
  const currentIndex = requirements.findIndex((r) => r.id === ruleId);
  const req = currentIndex >= 0 ? requirements[currentIndex] : null;
  const prevReq = currentIndex > 0 ? requirements[currentIndex - 1] : null;
  const nextReq =
    currentIndex >= 0 && currentIndex < requirements.length - 1
      ? requirements[currentIndex + 1]
      : null;

  useEffect(() => {
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo(0, 0);
    }
    setCopied(false);
  }, [ruleId]);

  if (!req) {
    return (
      <section className="exec-section">
        <div className="exec-container">
          <div className="fhir-filter-panel text-center py-5">
            <h1 className="h4 fw-bold fhir-navy-heading mb-2">FHIR Regulation Not Found</h1>
            <p className="fhir-subtle-text mb-3">
              We couldn&apos;t find a tracked regulation matching <code>{ruleId}</code>.
            </p>
            <Link to="/projects/fhir-radar" className="exec-btn-primary">
              &larr; Return to FHIR Regulatory Radar
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const meta = URGENCY_META[req.urgency] || URGENCY_META.watch;
  const cert = req.certification_requirements || {};
  const integrations = req.impacted_integrations || [];
  const resourceDetails = req.fhir_resource_details || [];
  const comparison = req.comparison || null;

  const handleCopyBrief = async () => {
    const brief = buildJiraBrief(req);
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(brief);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(true);
    }
  };

  return (
    <div className="fhir-detail-page">
      {/* ================================================================= */}
      {/* EXECUTIVE DETAIL HERO BANNER                                      */}
      {/* ================================================================= */}
      <section className="exec-page-hero" aria-label={`${req.code} Regulatory Deep Dive`}>
        <div className="exec-container">
          <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
            <Link to="/projects/fhir-radar" className="fhir-detail-back-link">
              &larr; All FHIR Regulations
            </Link>

            <div className="d-flex flex-wrap align-items-center gap-2">
              <button type="button" className="fhir-action-pill" onClick={handleCopyBrief}>
                {copied ? '✓ Jira Brief Copied' : '📋 Copy Jira Brief'}
              </button>
              <a
                href={req.source_url}
                target="_blank"
                rel="noopener noreferrer"
                className="fhir-action-pill"
              >
                Official Source &#8599;
              </a>
            </div>
          </div>

          <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
            <Badge bg={meta.bg}>{req.code}</Badge>
            <Badge bg="secondary">{req.agency}</Badge>
            <Badge bg="dark">{req.status}</Badge>
            {req.highlight_badge && <span className="fhir-protocol-pill">{req.highlight_badge}</span>}
          </div>

          <h1 className="exec-page-title mb-2">{req.title}</h1>
          <p className="exec-page-lead mb-0">
            <strong>{req.deadline_label}</strong> &bull; Verticals:{' '}
            {(req.personas || []).join(' • ')}
          </p>
        </div>
      </section>

      <section className="exec-section">
        <div className="exec-container">
          {/* ============================================================= */}
          {/* 1. EXECUTIVE TL;DR SUMMARY & MILESTONE STRIP                  */}
          {/* ============================================================= */}
          <div className="mb-4" role="region" aria-label="Executive TL;DR and Due Dates">
            <div className="fhir-tldr-card mb-3">
              <div className="fhir-kicker-label mb-1">Executive TL;DR</div>
              <h2 className="h5 fw-bold fhir-navy-heading mb-3">
                {req.tldr_actions?.length
                  ? `What You Need to Do: ${req.code}`
                  : 'Bottom Line, Deadline & Strategic Action'}
              </h2>

              {req.tldr_actions?.length > 0 ? (
                <div className="fhir-tldr-grid mb-3">
                  {req.tldr_actions.map((item) => (
                    <div className="fhir-tldr-col" key={item.title}>
                      <div className="fhir-tldr-col-title">{item.title}</div>
                      <ul className="fhir-tldr-list">
                        <li>
                          <strong>Build:</strong> {item.build}
                        </li>
                        <li>
                          <strong>Do this:</strong> {item.do_this}
                        </li>
                      </ul>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="fhir-tldr-grid mb-3">
                  <div className="fhir-tldr-col">
                    <div className="fhir-tldr-col-title">1. Bottom Line</div>
                    <p className="small text-dark mb-0">
                      {req.tweet_summary || req.executive_summary}
                    </p>
                  </div>

                  <div className="fhir-tldr-col">
                    <div className="fhir-tldr-col-title">2. Deadline &amp; Scope</div>
                    <div className="fw-semibold small text-dark mb-1">{req.deadline_label}</div>
                    {cert.applies_to && (
                      <p className="small fhir-subtle-text mb-0">{cert.applies_to}</p>
                    )}
                  </div>

                  <div className="fhir-tldr-col">
                    <div className="fhir-tldr-col-title">3. Business &amp; Roadmap Impact</div>
                    <p className="small text-dark mb-0">
                      {req.functional_example?.business_outcome ||
                        comparison?.takeaway ||
                        req.market_positioning}
                    </p>
                  </div>
                </div>
              )}

              {req.workflow_diagram && (
                <div className="mb-3">
                  <FhirWorkflowDiagram
                    workflowDiagram={req.workflow_diagram}
                    showFunctionalExample={false}
                  />
                </div>
              )}

              {(req.due_dates || []).length > 0 && (
                <div className="fhir-milestone-strip mb-3">
                  {(req.due_dates || []).map((d) => (
                    <div key={`${req.id}-detail-${d.date}`} className="fhir-milestone-chip">
                      <div className="d-flex align-items-center justify-content-between gap-2 mb-1">
                        <span className={`fhir-due-date-pill ${statusClass(d.status)}`}>
                          {d.date}
                        </span>
                        <span className="small fhir-subtle-text">{d.status}</span>
                      </div>
                      <div className="fw-semibold text-dark">{d.milestone}</div>
                    </div>
                  ))}
                </div>
              )}

              <details className="fhir-details-toggle">
                <summary>
                  <span>Full Executive Context &amp; Strategic Market Positioning</span>
                </summary>
                <div className="fhir-details-body">
                  <p className="small text-dark mb-3">{req.executive_summary}</p>
                  <div className="p-3 bg-light border rounded-3">
                    <div className="fhir-kicker-label mb-1">Strategic Positioning</div>
                    <p className="small text-dark mb-0">{req.market_positioning}</p>
                  </div>
                </div>
              </details>
            </div>
          </div>

          {/* ============================================================= */}
          {/* 2. REAL-WORLD FUNCTIONAL EXAMPLE (BEFORE VS. AFTER)           */}
          {/* ============================================================= */}
          {req.functional_example && (
            <div className="mb-5" role="region" aria-label="Real-World Functional Example">
              <FhirWorkflowDiagram
                functionalExample={req.functional_example}
                showWorkflowDiagram={false}
              />
            </div>
          )}

          {/* ============================================================= */}
          {/* 3. ARCHITECTURAL COMPARISON                                   */}
          {/* ============================================================= */}
          {comparison && (
            <div className="mb-5" role="region" aria-label="Architectural Comparison">
              <div className="fhir-exec-panel">
                <div className="fhir-exec-panel-header">
                  How It&apos;s Different: {comparison.title}
                </div>
                <div className="fhir-exec-panel-body">
                  {comparison.takeaway && (
                    <div className="fhir-after-card mb-3">
                      <div
                        className="small fw-bold text-uppercase mb-1"
                        style={{ color: '#065f46' }}
                      >
                        Key Architectural Takeaway
                      </div>
                      <p className="small mb-0">{comparison.takeaway}</p>
                    </div>
                  )}

                  <div
                    className="table-responsive"
                    tabIndex={0}
                    role="region"
                    aria-label={`${comparison.title} comparison table`}
                  >
                    <Table bordered hover className="mb-0 fhir-comparison-table">
                      <thead className="table-light">
                        <tr>
                          <th scope="col" style={{ width: '22%' }}>
                            Dimension
                          </th>
                          <th scope="col" style={{ width: '39%' }}>
                            {comparison.left_label}
                          </th>
                          <th scope="col" style={{ width: '39%' }}>
                            {comparison.right_label}
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {(comparison.rows || []).map((row) => (
                          <tr key={row.dimension}>
                            <th scope="row" className="bg-light text-dark">
                              {row.dimension}
                            </th>
                            <td>{row.left}</td>
                            <td className="fhir-comparison-highlight">{row.right}</td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ============================================================= */}
          {/* 4. CERTIFICATION REQUIREMENTS & VERIFICATION                  */}
          {/* ============================================================= */}
          <div className="mb-5" role="region" aria-label="Certification Requirements">
            <div className="fhir-exec-panel">
              <div className="fhir-exec-panel-header">
                Certification Requirements &amp; Compliance Verification
              </div>
              <div className="fhir-exec-panel-body">
                <Row className="g-3 mb-3">
                  <Col xs={12} md={6}>
                    <div className="p-3 bg-light border rounded-3 h-100">
                      <div className="fhir-kicker-label mb-1">Governing Program</div>
                      <div className="fw-semibold text-dark small mb-2">{cert.program}</div>
                      <div className="fhir-kicker-label mb-1">Who Must Comply</div>
                      <div className="small text-dark">{cert.applies_to}</div>
                    </div>
                  </Col>
                  <Col xs={12} md={6}>
                    <div className="p-3 bg-light border rounded-3 h-100">
                      <div
                        className="small fw-bold text-uppercase mb-1"
                        style={{ color: '#006b5e' }}
                      >
                        Test Suite &amp; Verification
                      </div>
                      <div className="small mb-2" data-snapshot-mask>
                        <a
                          href={req.testability?.inferno_url || req.source_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="fw-semibold"
                        >
                          {cert.verification || req.testability?.inferno_suite} &#8599;
                        </a>
                      </div>
                      <div
                        className="small fw-bold text-uppercase mb-1"
                        style={{ color: '#991b1b' }}
                      >
                        Enforcement &amp; Penalties
                      </div>
                      <div className="small text-dark">{cert.enforcement}</div>
                    </div>
                  </Col>
                </Row>

                <details className="fhir-details-toggle">
                  <summary>
                    <span>
                      Specific Certification &amp; Regulatory Criteria ({(cert.criteria || []).length})
                    </span>
                  </summary>
                  <div className="fhir-details-body">
                    <ul className="mb-0 small text-dark">
                      {(cert.criteria || []).map((item) => (
                        <li key={item} className="mb-1">
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </details>
              </div>
            </div>
          </div>

          {/* ============================================================= */}
          {/* 5. IMPACTED INTEGRATIONS (XDR, CDS HOOKS, X12 278, XCA, ETC.) */}
          {/* ============================================================= */}
          <div className="mb-5" role="region" aria-label="Impacted Integrations">
            <h2 className="h4 fw-bold fhir-navy-heading mb-3">
              Impacted Integrations &amp; Legacy Bridges ({integrations.length})
            </h2>
            <Row className="g-3">
              {integrations.map((integ) => (
                <Col xs={12} md={6} key={integ.system}>
                  <div className="fhir-integration-card">
                    <div className="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-2">
                      <h3 className="h6 fw-bold fhir-navy-heading mb-0">{integ.system}</h3>
                      <span className={`fhir-impact-badge ${impactLevelClass(integ.impact_level)}`}>
                        {integ.impact_level}
                      </span>
                    </div>
                    <div className="mb-2">
                      <code className="fhir-code-chip">{integ.protocol}</code>
                    </div>
                    <p className="small fhir-subtle-text mb-0">{integ.details}</p>
                  </div>
                </Col>
              ))}
            </Row>
          </div>

          {/* ============================================================= */}
          {/* 6. FHIR R4 RESOURCES, AUTH & USCDI DELTAS                     */}
          {/* ============================================================= */}
          <div className="mb-4" role="region" aria-label="FHIR Resources and Technical Architecture">
            <div className="fhir-exec-panel">
              <div className="fhir-exec-panel-header">
                FHIR R4 Resources, Auth &amp; Security Architecture
              </div>
              <div className="fhir-exec-panel-body">
                <Row className="g-3 mb-3">
                  <Col xs={12} md={6}>
                    <div className="p-3 bg-light border rounded-3 h-100 small">
                      <div className="fhir-kicker-label mb-1">Auth &amp; Security Model</div>
                      <div className="text-dark">{req.engineering_impact?.auth_security}</div>
                    </div>
                  </Col>
                  <Col xs={12} md={6}>
                    <div className="p-3 bg-light border rounded-3 h-100 small">
                      <div
                        className="fw-bold text-uppercase mb-1"
                        style={{ color: '#006b5e', fontSize: '0.75rem', letterSpacing: '0.07em' }}
                      >
                        USCDI / Payload Delta
                      </div>
                      <div className="text-dark">{req.engineering_impact?.uscdi_delta}</div>
                    </div>
                  </Col>
                </Row>

                <details className="fhir-details-toggle">
                  <summary>
                    <span>Impacted FHIR R4 Resources &amp; Profiles ({resourceDetails.length})</span>
                  </summary>
                  <div className="fhir-details-body">
                    <div
                      className="table-responsive"
                      tabIndex={0}
                      role="region"
                      aria-label={`${req.code} FHIR R4 resources table`}
                    >
                      <Table bordered hover size="sm" className="mb-0 fhir-comparison-table">
                        <thead className="table-light">
                          <tr>
                            <th scope="col" style={{ width: '24%' }}>
                              FHIR R4 Resource
                            </th>
                            <th scope="col" style={{ width: '28%' }}>
                              Profile / IG
                            </th>
                            <th scope="col" style={{ width: '48%' }}>
                              Functional Role
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {resourceDetails.map((res) => (
                            <tr key={res.resource}>
                              <td>
                                <code className="fhir-code-chip">{res.resource}</code>
                              </td>
                              <td className="fw-semibold">{res.profile}</td>
                              <td>{res.role}</td>
                            </tr>
                          ))}
                        </tbody>
                      </Table>
                    </div>
                  </div>
                </details>
              </div>
            </div>
          </div>

          {/* ============================================================= */}
          {/* PREVIOUS / NEXT REGULATION NAVIGATION                         */}
          {/* ============================================================= */}
          <nav
            aria-label="Adjacent regulations navigation"
            className="d-flex justify-content-between align-items-center flex-wrap gap-2 pt-3 border-top"
          >
            <div>
              {prevReq ? (
                <Link to={`/projects/fhir-radar/${prevReq.id}`} className="fhir-detail-back-link">
                  &larr; {prevReq.code}
                </Link>
              ) : (
                <Link to="/projects/fhir-radar" className="fhir-detail-back-link">
                  &larr; Back to Radar Grid
                </Link>
              )}
            </div>

            <Link to="/projects/fhir-radar" className="fhir-action-pill">
              All {requirements.length} Regulations
            </Link>

            <div>
              {nextReq && (
                <Link to={`/projects/fhir-radar/${nextReq.id}`} className="fhir-detail-back-link">
                  {nextReq.code} &rarr;
                </Link>
              )}
            </div>
          </nav>
        </div>
      </section>
    </div>
  );
};

export default FhirRadarDetail;
