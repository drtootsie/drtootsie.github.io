import React, { useMemo, useState } from 'react';
import { Badge, Button, Col, Form, Row } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import radarData from '../../data/fhir_radar.json';
import './FhirRadar.css';

const URGENCY_META = {
  critical: { label: 'Critical / Imminent', bg: 'danger' },
  high: { label: 'High Priority', bg: 'primary' },
  watch: { label: 'Active Baseline', bg: 'secondary' },
};

function formatCountdown(req) {
  const days = req.days_to_deadline;
  if (req.status === 'Enforcement Active') {
    return 'Active Enforcement';
  }
  if (typeof days === 'number') {
    if (days < 0) return `Passed (${Math.abs(days)}d ago)`;
    if (days === 0) return 'Due Today';
    if (days <= 60) return `${days}d remaining`;
    return req.deadline || req.status;
  }
  return req.status;
}

function statusClass(status) {
  const norm = String(status || 'ongoing').toLowerCase();
  if (norm.includes('imminent')) return 'status-imminent';
  if (norm.includes('active')) return 'status-active';
  if (norm.includes('upcoming')) return 'status-upcoming';
  return 'status-ongoing';
}

const FhirRadar = () => {
  const [selectedPersona, setSelectedPersona] = useState('All');
  const [selectedUrgency, setSelectedUrgency] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const requirements = radarData?.requirements || [];
  const personas = radarData?.personas || ['All'];
  const summary = radarData?.summary_metrics || {};
  const pillars = radarData?.market_lens?.strategic_pillars || [];
  const trackedReleases = radarData?.tracked_releases || [];
  const frFeed = radarData?.federal_register_feed || [];

  const filteredRequirements = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return requirements.filter((req) => {
      const personaMatch =
        selectedPersona === 'All' || (req.personas || []).includes(selectedPersona);
      const urgencyMatch = selectedUrgency === 'all' || req.urgency === selectedUrgency;
      if (!personaMatch || !urgencyMatch) return false;
      if (!q) return true;
      const haystack = [
        req.code,
        req.title,
        req.agency,
        req.tweet_summary,
        req.executive_summary,
        req.highlight_badge,
        ...(req.due_dates || []).map((d) => `${d.date} ${d.milestone}`),
        ...(req.engineering_impact?.fhir_resources || []),
        ...(req.impacted_integrations || []).map((i) => `${i.system} ${i.protocol}`),
        ...(req.personas || []),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [requirements, selectedPersona, selectedUrgency, searchQuery]);

  const hasActiveFilters =
    selectedPersona !== 'All' || selectedUrgency !== 'all' || searchQuery.trim().length > 0;

  return (
    <div className="fhir-radar-page">
      {/* ================================================================= */}
      {/* EXECUTIVE PAGE HERO & KPI SUMMARY STRIP                           */}
      {/* ================================================================= */}
      <section className="exec-page-hero" aria-label="FHIR Regulatory Radar Overview">
        <div className="exec-container">
          <div className="d-flex justify-content-between align-items-start flex-wrap gap-2">
            <div>
              <span className="exec-eyebrow">
                Healthcare Interoperability &amp; Regulatory Intelligence
              </span>
              <h1 className="exec-page-title">FHIR &amp; Interop Regulatory Radar</h1>
            </div>
            <span
              className="exec-hero-badge mb-0"
              data-snapshot-mask
              title="100% public authoritative Federal Register, ASTP/ONC, CMS, HL7 & Inferno feeds"
            >
              Synced {radarData.sync_date}
            </span>
          </div>

          <p className="exec-page-lead">
            Automated public intelligence across ASTP/ONC, CMS, SAMHSA, OCR, HL7 FHIR IGs, and TEFCA
            QHINs. Click any regulation below for system sequence diagrams, certification rules,
            XDR/CDS Hooks integrations, and architectural comparisons.
          </p>

          <div className="exec-metrics-grid">
            <div className="exec-metric-card">
              <div className="exec-metric-value" data-snapshot-mask>
                {summary.total_requirements ?? requirements.length} Rules
              </div>
              <div className="exec-metric-label">Tracked Mandates</div>
              <div className="small fhir-subtle-text mt-1">
                CMS-0057-F, HTI-5, Part 2, TEFCA, PACIO &amp; USCDI+
              </div>
            </div>

            <div className="exec-metric-card" style={{ borderTopColor: '#a4262c' }}>
              <div className="exec-metric-value" data-snapshot-mask>
                {summary.imminent_45d ?? 0}
              </div>
              <div className="exec-metric-label" style={{ color: '#a4262c' }}>
                Imminent &le;45d
              </div>
              <div className="small fhir-subtle-text mt-1">
                HTI-5 (Dec 28) &amp; CMS-0057-F (Jan 1)
              </div>
            </div>

            <div className="exec-metric-card" style={{ borderTopColor: '#006b5e' }}>
              <div className="exec-metric-value" data-snapshot-mask>
                {(summary.federal_register_signals ?? 0) + (summary.tracked_repos ?? 0)}
              </div>
              <div className="exec-metric-label" style={{ color: '#006b5e' }}>
                Live Signals
              </div>
              <div className="small fhir-subtle-text mt-1" data-snapshot-mask>
                {summary.federal_register_signals ?? 0} Federal Register &bull;{' '}
                {summary.tracked_repos ?? 0} Inferno/HL7
              </div>
            </div>

            <div className="exec-metric-card">
              <div className="exec-metric-value" style={{ fontSize: '1.22rem' }}>
                Post-Acute, BH &amp; QHIN
              </div>
              <div className="exec-metric-label">Market Focus Lens</div>
              <div className="small fhir-subtle-text mt-1">
                100% Public Authoritative Sources
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* INTERACTIVE FILTER BAR & CLICKABLE REGULATION MATRIX              */}
      {/* ================================================================= */}
      <section className="exec-section" aria-label="Tracked FHIR Requirements">
        <div className="exec-container">
          <div className="fhir-filter-panel mb-4" role="region" aria-label="Filter Regulatory Requirements">
            <Row className="g-3 align-items-end">
              <Col xs={12} md={7}>
                <Form.Label htmlFor="fhir-radar-search" className="fw-semibold small mb-1 text-dark">
                  Search Rules, Workflows, Integrations (XDR, CDS Hooks, UDAP) or FHIR Resources
                </Form.Label>
                <Form.Control
                  id="fhir-radar-search"
                  type="search"
                  size="sm"
                  placeholder="e.g., Prior Auth, CDS Hooks, Facilitated FHIR, XDR, Consent, DS4P, PACIO..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </Col>
              <Col xs={12} md={3}>
                <Form.Label htmlFor="fhir-urgency-select" className="fw-semibold small mb-1 text-dark">
                  Urgency Filter
                </Form.Label>
                <Form.Select
                  id="fhir-urgency-select"
                  size="sm"
                  value={selectedUrgency}
                  onChange={(e) => setSelectedUrgency(e.target.value)}
                >
                  <option value="all">All Urgency Levels ({requirements.length})</option>
                  <option value="critical">Critical / Imminent Only</option>
                  <option value="high">High Priority Only</option>
                  <option value="watch">Active Baseline Only</option>
                </Form.Select>
              </Col>
              <Col xs={12} md={2} className="d-grid">
                <Button
                  variant={hasActiveFilters ? 'outline-danger' : 'outline-secondary'}
                  size="sm"
                  disabled={!hasActiveFilters}
                  onClick={() => {
                    setSelectedPersona('All');
                    setSelectedUrgency('all');
                    setSearchQuery('');
                  }}
                >
                  Reset Filters
                </Button>
              </Col>
            </Row>

            <div className="mt-3" role="group" aria-label="Filter by market vertical">
              <div className="small fw-semibold fhir-subtle-text mb-2">Market Vertical / Persona:</div>
              <div className="d-flex flex-wrap gap-2">
                {personas.map((persona) => {
                  const active = selectedPersona === persona;
                  return (
                    <Button
                      key={persona}
                      type="button"
                      size="sm"
                      variant={active ? 'primary' : 'outline-secondary'}
                      aria-pressed={active}
                      onClick={() => setSelectedPersona(persona)}
                    >
                      {persona}
                    </Button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
            <h2 className="h4 fw-bold mb-0 fhir-navy-heading">
              Tracked FHIR &amp; Interoperability Regulations ({filteredRequirements.length})
            </h2>
            <span className="small fhir-subtle-text">
              Click any regulation card for workflow diagrams, certification criteria &amp; Jira AC
              export
            </span>
          </div>

          {filteredRequirements.length === 0 ? (
            <div className="fhir-filter-panel text-center py-4">
              <p className="mb-2 fw-semibold text-dark">No regulations match your active filters.</p>
              <Button
                size="sm"
                variant="primary"
                onClick={() => {
                  setSelectedPersona('All');
                  setSelectedUrgency('all');
                  setSearchQuery('');
                }}
              >
                Reset Filters
              </Button>
            </div>
          ) : (
            <div className="fhir-tile-grid">
              {filteredRequirements.map((req) => {
                const meta = URGENCY_META[req.urgency] || URGENCY_META.watch;
                const dueDates = req.due_dates || [];
                const resourceCount = (req.engineering_impact?.fhir_resources || []).length;
                const integrationCount = (req.impacted_integrations || []).length;

                return (
                  <Link
                    key={req.id}
                    to={`/projects/fhir-radar/${req.id}`}
                    className={`fhir-req-tile urgency-${req.urgency || 'watch'}`}
                  >
                    <div>
                      {/* Top Metadata Badges */}
                      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">
                        <div className="d-flex flex-wrap align-items-center gap-1">
                          <Badge bg={meta.bg}>{req.code}</Badge>
                          <Badge bg="dark">{req.agency}</Badge>
                        </div>
                        <Badge bg="light" text="dark" className="border" data-snapshot-mask>
                          {formatCountdown(req)}
                        </Badge>
                      </div>

                      {/* Title */}
                      <h3 className="h5 fw-bold fhir-navy-heading mb-0">{req.title}</h3>

                      {/* Tweet-Length Summary of Purpose */}
                      <p className="fhir-tile-tweet">
                        {req.tweet_summary || req.executive_summary}
                      </p>

                      {/* Due Dates Box */}
                      <div className="fhir-due-box">
                        <div className="fhir-due-box-label">Key Due Date(s)</div>
                        {dueDates.length > 0 ? (
                          <ul className="fhir-due-list">
                            {dueDates.map((d) => (
                              <li key={`${req.id}-${d.date}`} className="fhir-due-item">
                                <span className={`fhir-due-date-pill ${statusClass(d.status)}`}>
                                  {d.date}
                                </span>
                                <span>{d.milestone}</span>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <div className="small text-dark">{req.deadline_label}</div>
                        )}
                      </div>
                    </div>

                    {/* Card Footer: Deep-Dive Preview Chips & CTA */}
                    <div className="fhir-tile-footer">
                      <div className="d-flex flex-wrap align-items-center gap-1">
                        {req.highlight_badge && (
                          <span className="fhir-protocol-pill">{req.highlight_badge}</span>
                        )}
                        <span className="fhir-code-chip">
                          {resourceCount} FHIR &bull; {integrationCount} Integrations
                        </span>
                      </div>
                      <span className="fhir-tile-cta" aria-hidden="true">
                        Deep Dive &amp; Diagram &rarr;
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* ================================================================= */}
      {/* STRATEGIC POSITIONING PILLARS & LIVE UPSTREAM FEEDS               */}
      {/* ================================================================= */}
      <section className="exec-section-alt" aria-label="Strategic Positioning and Live Feeds">
        <div className="exec-container">
          {pillars.length > 0 && (
            <div className="mb-5">
              <div className="exec-section-header is-left mb-4">
                <span className="exec-eyebrow">Executive Strategy</span>
                <h2 className="exec-section-title">Strategic Market Positioning Pillars</h2>
                <p className="exec-section-lead">{radarData?.market_lens?.focus}</p>
              </div>

              <Row className="g-4">
                {pillars.map((pillar, idx) => (
                  <Col xs={12} md={6} key={pillar.title}>
                    <div className="exec-card h-100">
                      <div className="fhir-kicker-label mb-2">Positioning Pillar 0{idx + 1}</div>
                      <h3 className="h5 fw-bold fhir-navy-heading mb-2">{pillar.title}</h3>
                      <p className="small fhir-subtle-text mb-0">{pillar.summary}</p>
                    </div>
                  </Col>
                ))}
              </Row>
            </div>
          )}

          <div className="exec-section-header is-left mb-4">
            <span className="exec-eyebrow">Zero-Scraping Public Telemetry</span>
            <h2 className="exec-section-title">Live Automated Upstream Feeds</h2>
          </div>

          <Row className="g-4 mb-4">
            <Col xs={12} lg={5}>
              <div className="fhir-exec-panel">
                <div className="fhir-exec-panel-header">Live Inferno &amp; HL7 IG Releases</div>
                <div className="fhir-exec-panel-body">
                  <div className="d-flex flex-column gap-2" data-snapshot-mask>
                    {trackedReleases.map((rel) => (
                      <div
                        key={rel.repo}
                        className="d-flex justify-content-between align-items-start gap-2 pb-2 border-bottom"
                      >
                        <div>
                          <div className="fw-semibold small text-dark">{rel.label}</div>
                          <div className="small fhir-subtle-text">{rel.category}</div>
                        </div>
                        <div className="text-end flex-shrink-0">
                          <a
                            href={rel.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="badge bg-primary text-decoration-none"
                          >
                            {rel.tag} &#8599;
                          </a>
                          {rel.published_at && (
                            <div className="small fhir-subtle-text mt-1">{rel.published_at}</div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </Col>

            <Col xs={12} lg={7}>
              <div className="fhir-exec-panel">
                <div className="fhir-exec-panel-header">Recent Federal Register Interop Signals</div>
                <div className="fhir-exec-panel-body">
                  <div className="d-flex flex-column gap-3" data-snapshot-mask>
                    {frFeed.slice(0, 6).map((doc) => (
                      <div key={doc.id} className="pb-2 border-bottom">
                        <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
                          <Badge bg="secondary">{doc.doc_type}</Badge>
                          <span className="small fhir-subtle-text">{doc.published_date}</span>
                          <span className="small fhir-subtle-text">
                            &bull; {(doc.agencies || []).join(', ')}
                          </span>
                        </div>
                        <div className="fw-semibold small mb-1">
                          <a href={doc.url} target="_blank" rel="noopener noreferrer">
                            {doc.title} &#8599;
                          </a>
                        </div>
                        <p className="small fhir-subtle-text mb-0">{doc.summary}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </Col>
          </Row>

          <div className="small fhir-subtle-text text-center pt-2">
            {radarData?.market_lens?.disclaimer}
          </div>
        </div>
      </section>
    </div>
  );
};

export default FhirRadar;
