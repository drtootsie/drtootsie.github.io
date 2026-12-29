import React, { useEffect, useState } from 'react';
import { Badge, Button, Col, Form, Row, Table } from 'react-bootstrap';
import { Link, useParams } from 'react-router-dom';
import radarData from '../../data/fhir_radar.json';
import FhirWorkflowDiagram from '../../components/FhirRadar/FhirWorkflowDiagram';
import {
  buildGapReportMarkdown,
  countRuleGaps,
  loadCheckedTests,
  loadCustomGaps,
  makeTestCheckKey,
  saveCheckedTests,
  saveCustomGaps,
} from '../../components/FhirRadar/gapStorage';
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
  const [gapCopied, setGapCopied] = useState(false);
  const [newGapText, setNewGapText] = useState('');
  const [checkedTests, setCheckedTests] = useState(() => loadCheckedTests());
  const [customGaps, setCustomGaps] = useState(() => loadCustomGaps());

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
              &larr; Return to Healthcare Interop Tracker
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
            {req.highlight_badge && (
              <span className="fhir-protocol-pill">{req.highlight_badge}</span>
            )}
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
          {/* 1. DUMMY GUIDE & WHAT INFERNO TESTING ENTAILS                 */}
          {/* ============================================================= */}
          <div className="mb-4" role="region" aria-label="Dummy Guide and Inferno Testing">
            <div className="fhir-tldr-card mb-3">
              <div className="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-3">
                <div>
                  <div className="fhir-kicker-label mb-1">Dummy Guide &bull; {req.code}</div>
                  <h2 className="h5 fw-bold fhir-navy-heading mb-0">
                    The Plain-English Breakdown &amp; Inferno Test Checklist
                  </h2>
                </div>
                {req.testability?.inferno_url && (
                  <a
                    href={req.testability.inferno_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="fhir-tldr-action-btn text-decoration-none"
                    data-snapshot-mask
                  >
                    <span>Open Test Suite</span>
                    <span aria-hidden="true">&#8599;</span>
                  </a>
                )}
              </div>

              <div className="fhir-tldr-grid mb-3">
                <div className="fhir-tldr-col">
                  <div className="fhir-tldr-col-title">1. What Is the Requirement?</div>
                  <p className="small text-dark mb-0">
                    {req.dummy_guide?.what || req.tweet_summary || req.executive_summary}
                  </p>
                </div>

                <div className="fhir-tldr-col">
                  <div className="fhir-tldr-col-title">2. Who Is Impacted?</div>
                  <p className="small text-dark mb-2">{req.dummy_guide?.who || cert.applies_to}</p>
                  <div className="fhir-tldr-col-title">3. Why Are They Impacted?</div>
                  <p className="small fhir-subtle-text mb-0">{req.dummy_guide?.why}</p>
                </div>

                <div className="fhir-tldr-col">
                  <div className="fhir-tldr-col-title">4. How Are They Impacted?</div>
                  <p className="small text-dark mb-0">
                    {req.dummy_guide?.how ||
                      req.functional_example?.business_outcome ||
                      req.market_positioning}
                  </p>
                </div>
              </div>

              <div className="p-3 bg-light border rounded-3 mb-3">
                <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-1">
                  <div className="fhir-tldr-col-title mb-0" style={{ color: '#006b5e' }}>
                    5. What Do We Do to Be Compliant? (Testing &amp; Inferno)
                  </div>
                  <div className="d-flex align-items-center flex-wrap gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline-primary"
                      onClick={async () => {
                        const md = buildGapReportMarkdown([req], checkedTests, customGaps);
                        try {
                          if (navigator?.clipboard?.writeText) {
                            await navigator.clipboard.writeText(md);
                            setGapCopied(true);
                            window.setTimeout(() => setGapCopied(false), 2500);
                          }
                        } catch {
                          // Ignore clipboard permission errors
                        }
                      }}
                    >
                      {gapCopied ? '✓ Gap Report Copied' : 'Copy Gap Report'}
                    </Button>
                    {(() => {
                      const stats = countRuleGaps(req, checkedTests, customGaps);
                      if (stats.total === 0) return null;
                      return (
                        <Badge
                          bg={stats.gaps === 0 ? 'success' : 'warning'}
                          text={stats.gaps === 0 ? undefined : 'dark'}
                          data-snapshot-mask
                        >
                          {stats.gaps === 0
                            ? `0 gaps (${stats.done}/${stats.total} verified)`
                            : `${stats.gaps} test ${stats.gaps === 1 ? 'gap' : 'gaps'} (${stats.done}/${stats.total} verified)`}
                        </Badge>
                      );
                    })()}
                  </div>
                </div>
                <p className="small text-dark mb-2">
                  {req.dummy_guide?.compliance_testing?.summary ||
                    'Automated conformance testing checks auth, FHIR profiles, and real workflows.'}
                </p>
                {req.dummy_guide?.compliance_testing?.checks?.length > 0 && (
                  <div
                    className="d-flex flex-column gap-2 mb-2"
                    role="group"
                    aria-label="Inferno test gap checklist"
                  >
                    {req.dummy_guide.compliance_testing.checks.map((chk, idx) => {
                      const key = makeTestCheckKey(req.id, idx);
                      const isDone = Boolean(checkedTests[key]);
                      return (
                        <label
                          key={chk}
                          className="d-flex align-items-start gap-2 small mb-0"
                          style={{ cursor: 'pointer' }}
                        >
                          <input
                            type="checkbox"
                            className="form-check-input mt-1 flex-shrink-0"
                            checked={isDone}
                            onChange={() => {
                              const next = { ...checkedTests, [key]: !isDone };
                              setCheckedTests(next);
                              saveCheckedTests(next);
                            }}
                          />
                          <span
                            className={
                              isDone ? 'text-decoration-line-through fhir-subtle-text' : 'text-dark'
                            }
                          >
                            {chk}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                )}
                {(customGaps[req.id] || []).length > 0 && (
                  <div
                    className="d-flex flex-column gap-2 mb-2 pt-2 border-top"
                    role="group"
                    aria-label="Custom logged gaps"
                  >
                    {(customGaps[req.id] || []).map((item) => (
                      <div
                        key={item.id}
                        className="d-flex align-items-start justify-content-between gap-2 small"
                      >
                        <label
                          className="d-flex align-items-start gap-2 mb-0"
                          style={{ cursor: 'pointer' }}
                        >
                          <input
                            type="checkbox"
                            className="form-check-input mt-1 flex-shrink-0"
                            checked={Boolean(item.done)}
                            onChange={() => {
                              const nextList = (customGaps[req.id] || []).map((g) =>
                                g.id === item.id ? { ...g, done: !g.done } : g
                              );
                              const next = { ...customGaps, [req.id]: nextList };
                              setCustomGaps(next);
                              saveCustomGaps(next);
                            }}
                          />
                          <span
                            className={
                              item.done
                                ? 'text-decoration-line-through fhir-subtle-text'
                                : 'text-dark'
                            }
                          >
                            <strong>[Custom Gap]</strong> {item.text}
                          </span>
                        </label>
                        <button
                          type="button"
                          className="btn btn-link btn-sm p-0 text-danger text-decoration-none"
                          aria-label={`Remove custom gap ${item.text}`}
                          onClick={() => {
                            const nextList = (customGaps[req.id] || []).filter(
                              (g) => g.id !== item.id
                            );
                            const next = { ...customGaps, [req.id]: nextList };
                            setCustomGaps(next);
                            saveCustomGaps(next);
                          }}
                        >
                          &times;
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                <Form
                  className="d-flex gap-2 mt-2 pt-2 border-top"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const trimmed = newGapText.trim();
                    if (!trimmed) return;
                    const existing = customGaps[req.id] || [];
                    const next = {
                      ...customGaps,
                      [req.id]: [...existing, { id: `${Date.now()}`, text: trimmed, done: false }],
                    };
                    setCustomGaps(next);
                    saveCustomGaps(next);
                    setNewGapText('');
                  }}
                >
                  <Form.Control
                    size="sm"
                    type="text"
                    aria-label="Log a custom gap for this regulation"
                    placeholder="Log a new gap (e.g., CDS server requires UDAP auth)..."
                    value={newGapText}
                    onChange={(e) => setNewGapText(e.target.value)}
                  />
                  <Button type="submit" size="sm" variant="outline-dark" className="text-nowrap">
                    + Add Gap
                  </Button>
                </Form>
              </div>

              {req.dummy_guide?.netsmart_readiness && (
                <div className="mb-3">
                  <div className="fhir-tldr-col-title mb-2">
                    6. Netsmart Readiness: Available Today vs. Needed for Compliance
                  </div>
                  <Row className="g-2">
                    <Col xs={12} md={6}>
                      <div className="p-3 bg-light border rounded-3 h-100 small">
                        <div className="fw-bold fhir-navy-heading mb-2">
                          Available Today (Public Baseline)
                        </div>
                        {Array.isArray(req.dummy_guide.netsmart_readiness.available_today) ? (
                          <ul className="fhir-tldr-list mb-0">
                            {req.dummy_guide.netsmart_readiness.available_today.map((item) => (
                              <li key={item}>{item}</li>
                            ))}
                          </ul>
                        ) : (
                          <div className="text-dark">
                            {req.dummy_guide.netsmart_readiness.available_today}
                          </div>
                        )}
                      </div>
                    </Col>
                    <Col xs={12} md={6}>
                      <div
                        className="p-3 border rounded-3 h-100 small"
                        style={{ backgroundColor: '#f0fdf4', borderColor: '#bbf7d0' }}
                      >
                        <div className="fw-bold mb-2" style={{ color: '#065f46' }}>
                          Needed for Compliance
                        </div>
                        {Array.isArray(req.dummy_guide.netsmart_readiness.needed_for_compliance) ? (
                          <ul className="fhir-tldr-list mb-0">
                            {req.dummy_guide.netsmart_readiness.needed_for_compliance.map(
                              (item) => (
                                <li key={item}>{item}</li>
                              )
                            )}
                          </ul>
                        ) : (
                          <div className="text-dark">
                            {req.dummy_guide.netsmart_readiness.needed_for_compliance}
                          </div>
                        )}
                      </div>
                    </Col>
                  </Row>
                </div>
              )}

              {req.dummy_guide?.ownership_split && (
                <div className="mb-3">
                  <div className="fhir-tldr-col-title mb-2">
                    8. Who Builds What? (Health Plan vs. EHR Ownership)
                  </div>
                  <Row className="g-2">
                    <Col xs={12} md={6}>
                      <div className="p-3 bg-light border rounded-3 h-100 small">
                        <div className="fw-bold fhir-navy-heading mb-2">
                          Health Plan / Payer Owns
                        </div>
                        <ul className="mb-0 ps-3 text-dark">
                          {req.dummy_guide.ownership_split.payer_plan.map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    </Col>
                    <Col xs={12} md={6}>
                      <div className="p-3 bg-light border rounded-3 h-100 small">
                        <div className="fw-bold fhir-navy-heading mb-2">EHR / Provider Owns</div>
                        <ul className="mb-0 ps-3 text-dark">
                          {req.dummy_guide.ownership_split.ehr_provider.map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    </Col>
                  </Row>
                </div>
              )}

              {req.dummy_guide?.pm_translation && (
                <div className="mb-3">
                  <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-2">
                    <div className="fhir-tldr-col-title mb-0">
                      7. PM Backlog Translation (User Story &amp; Customer Risk)
                    </div>
                    {req.netsmart_products?.length > 0 && (
                      <div className="d-flex flex-wrap gap-1">
                        {req.netsmart_products.map((prod) => (
                          <span key={prod} className="fhir-code-chip">
                            {prod}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <Row className="g-2">
                    <Col xs={12} md={6}>
                      <div className="p-3 bg-light border rounded-3 h-100 small">
                        <div className="fw-bold fhir-navy-heading mb-1">User Story Starter</div>
                        <div className="text-dark">{req.dummy_guide.pm_translation.user_story}</div>
                      </div>
                    </Col>
                    <Col xs={12} md={6}>
                      <div className="fhir-before-card h-100 small">
                        <div className="fw-bold mb-1" style={{ color: '#991b1b' }}>
                          Customer Risk if Skipped
                        </div>
                        <div className="text-dark">
                          {req.dummy_guide.pm_translation.customer_risk}
                        </div>
                      </div>
                    </Col>
                  </Row>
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
                  <span>Full Regulatory Context, Action Breakdown &amp; Market Positioning</span>
                </summary>
                <div className="fhir-details-body">
                  <p className="small text-dark mb-3">{req.executive_summary}</p>
                  {req.tldr_actions?.length > 0 && (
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
                  )}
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
          {/* 4. CERTIFICATION REQUIREMENTS & VERIFICATION (COLLAPSIBLE)    */}
          {/* ============================================================= */}
          <details className="fhir-details-toggle mb-4">
            <summary>
              <span>
                Certification Requirements &amp; Compliance Verification (
                {(cert.criteria || []).length} Criteria)
              </span>
            </summary>
            <div className="fhir-details-body">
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
                    <div className="small fw-bold text-uppercase mb-1" style={{ color: '#006b5e' }}>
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
                    <div className="small fw-bold text-uppercase mb-1" style={{ color: '#991b1b' }}>
                      Enforcement &amp; Penalties
                    </div>
                    <div className="small text-dark">{cert.enforcement}</div>
                  </div>
                </Col>
              </Row>

              <ul className="mb-0 small text-dark">
                {(cert.criteria || []).map((item) => (
                  <li key={item} className="mb-1">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </details>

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
          {/* 6. FHIR R4 RESOURCES, AUTH & USCDI DELTAS (COLLAPSIBLE)       */}
          {/* ============================================================= */}
          <details className="fhir-details-toggle mb-4">
            <summary>
              <span>
                Technical Spec: FHIR R4 Resources, Auth &amp; USCDI Deltas ({resourceDetails.length}{' '}
                Resources)
              </span>
            </summary>
            <div className="fhir-details-body">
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
