import React, { useMemo, useState } from 'react';
import { Badge, Button, Col, Form, Row } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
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
  const navigate = useNavigate();
  const [selectedPersona, setSelectedPersona] = useState('All');
  const [selectedUrgency, setSelectedUrgency] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const requirements = radarData?.requirements || [];
  const personas = radarData?.personas || ['All'];
  const summary = radarData?.summary_metrics || {};
  const pillars = radarData?.market_lens?.strategic_pillars || [];
  const trackedReleases = radarData?.tracked_releases || [];
  const frFeed = radarData?.federal_register_feed || [];

  const imminentRules = useMemo(
    () => requirements.filter((req) => req.urgency === 'critical').slice(0, 4),
    [requirements]
  );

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
            Plain-English dummy guide to US healthcare data rules (FHIR) and what Inferno testing
            actually checks.
          </p>

          <div className="exec-metrics-grid">
            <div className="exec-metric-card">
              <div className="exec-metric-value" data-snapshot-mask>
                {summary.total_requirements ?? requirements.length} Rules
              </div>
              <div className="exec-metric-label">Tracked Mandates</div>
              <div className="small fhir-subtle-text mt-1">
                CMS-0057-F, HTI-5, CA BHINs, Part 2 &amp; TEFCA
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
                HTI-5 (Dec 28) &amp; CMS / BHINs (Jan 1)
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
      {/* DUMMY GUIDE: PLAIN-ENGLISH CHEAT SHEET & INFERNO TESTING 101      */}
      {/* ================================================================= */}
      <section className="exec-section" aria-label="FHIR Dummy Guide and Inferno Testing Overview">
        <div className="exec-container">
          <div className="fhir-tldr-card mb-4">
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
              <div>
                <span className="fhir-kicker-label">FHIR for Dummies &bull; Jan 1, 2027 Deadline</span>
                <h2 className="h5 fw-bold fhir-navy-heading mb-1">
                  The 30-Second Cheat Sheet: What Health Plans &amp; EHRs Must Build
                </h2>
                <p className="small fhir-subtle-text mb-0">
                  <strong>FHIR</strong> is just a shared JSON format so hospitals, clinics, and
                  insurance plans can swap records without faxes or portals.
                </p>
              </div>
              <Button
                type="button"
                size="sm"
                variant={selectedUrgency === 'critical' ? 'danger' : 'outline-danger'}
                onClick={() =>
                  setSelectedUrgency((prev) => (prev === 'critical' ? 'all' : 'critical'))
                }
              >
                {selectedUrgency === 'critical'
                  ? 'Showing Imminent Rules (Reset)'
                  : `Filter to ${imminentRules.length} Imminent Rules`}
              </Button>
            </div>

            <div className="fhir-tldr-grid">
              <div className="fhir-tldr-col">
                <div className="fhir-tldr-col-title">1. Payer-to-Payer</div>
                <p className="small text-dark mb-2">
                  When you switch insurance, your new plan pulls your past 5 years of claims and
                  records automatically (with your permission).
                </p>
                <div className="d-flex flex-wrap gap-1 mt-auto">
                  <button
                    type="button"
                    className="fhir-tldr-action-btn"
                    onClick={() => navigate('/projects/fhir-radar/cms-0057-f')}
                  >
                    <span>CMS-0057-F</span>
                    <span aria-hidden="true">&rarr;</span>
                  </button>
                  <button
                    type="button"
                    className="fhir-tldr-action-btn"
                    onClick={() => navigate('/projects/fhir-radar/bhin-26-013')}
                  >
                    <span>BHIN 26-013</span>
                    <span aria-hidden="true">&rarr;</span>
                  </button>
                </div>
              </div>

              <div className="fhir-tldr-col">
                <div className="fhir-tldr-col-title">2. Provider Access</div>
                <p className="small text-dark mb-2">
                  Your doctor can pull your insurance claims, lab history, and active approvals
                  directly into their EHR chart (unless you opt out).
                </p>
                <div className="d-flex flex-wrap gap-1 mt-auto">
                  <button
                    type="button"
                    className="fhir-tldr-action-btn"
                    onClick={() => navigate('/projects/fhir-radar/cms-0057-f')}
                  >
                    <span>CMS-0057-F</span>
                    <span aria-hidden="true">&rarr;</span>
                  </button>
                  <button
                    type="button"
                    className="fhir-tldr-action-btn"
                    onClick={() => navigate('/projects/fhir-radar/bhin-26-013')}
                  >
                    <span>BHIN 26-013</span>
                    <span aria-hidden="true">&rarr;</span>
                  </button>
                </div>
              </div>

              <div className="fhir-tldr-col">
                <div className="fhir-tldr-col-title">3. Electronic Prior Auth</div>
                <p className="small text-dark mb-2">
                  Replaces faxed approval forms with instant in-EHR checks and decisions within{' '}
                  <strong>72h urgent / 7d standard</strong>.
                </p>
                <div className="d-flex flex-wrap gap-1 mt-auto">
                  <button
                    type="button"
                    className="fhir-tldr-action-btn"
                    onClick={() => navigate('/projects/fhir-radar/cms-0057-f')}
                  >
                    <span>CMS-0057-F</span>
                    <span aria-hidden="true">&rarr;</span>
                  </button>
                  <button
                    type="button"
                    className="fhir-tldr-action-btn"
                    onClick={() => navigate('/projects/fhir-radar/bhin-26-008')}
                  >
                    <span>BHIN 26-008</span>
                    <span aria-hidden="true">&rarr;</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-3 pt-3 border-top">
              <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-2">
                <div>
                  <span className="fhir-kicker-label" style={{ color: '#006b5e' }}>
                    What Inferno Testing Entails
                  </span>
                  <h3 className="h6 fw-bold fhir-navy-heading mb-0">
                    How the Government&apos;s Robot Tester Grades Your API
                  </h3>
                </div>
                <a
                  href="https://inferno.healthit.gov/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="fhir-tldr-action-btn text-decoration-none"
                >
                  <span>Inferno Portal</span>
                  <span aria-hidden="true">&#8599;</span>
                </a>
              </div>
              <p className="small fhir-subtle-text mb-2">
                <strong>Inferno</strong> (built by ASTP/ONC &amp; MITRE) is a free automated test
                runner that pretends to be an EHR or patient app, fires real API calls at your
                server, and fails you if anything is missing or insecure:
              </p>
              <Row className="g-2">
                <Col xs={12} sm={6} lg={3}>
                  <div className="p-2 bg-light border rounded-3 h-100 small">
                    <div className="fw-bold fhir-navy-heading mb-1">1. Login &amp; Locks</div>
                    <div className="fhir-subtle-text">
                      Tests SMART on FHIR / OAuth 2.0 tokens so apps only see permitted data.
                    </div>
                  </div>
                </Col>
                <Col xs={12} sm={6} lg={3}>
                  <div className="p-2 bg-light border rounded-3 h-100 small">
                    <div className="fw-bold fhir-navy-heading mb-1">2. JSON Data Shape</div>
                    <div className="fhir-subtle-text">
                      Checks Patient, Condition, Claim &amp; Observation fields against US Core.
                    </div>
                  </div>
                </Col>
                <Col xs={12} sm={6} lg={3}>
                  <div className="p-2 bg-light border rounded-3 h-100 small">
                    <div className="fw-bold fhir-navy-heading mb-1">3. Live Workflows</div>
                    <div className="fhir-subtle-text">
                      Runs end-to-end Prior Auth <code>$submit</code>, CDS Hooks &amp; Bulk{' '}
                      <code>$export</code>.
                    </div>
                  </div>
                </Col>
                <Col xs={12} sm={6} lg={3}>
                  <div className="p-2 bg-light border rounded-3 h-100 small">
                    <div className="fw-bold fhir-navy-heading mb-1">4. Errors &amp; Must-Support</div>
                    <div className="fhir-subtle-text">
                      Sends bad inputs to verify clean FHIR errors and required field coverage.
                    </div>
                  </div>
                </Col>
              </Row>
            </div>

            <details className="fhir-details-toggle mt-3">
              <summary>
                <span>
                  Other Rules Cheat Sheet (HTI-4, HTI-5, Part 2 Privacy, TEFCA, PACIO &amp; US Core)
                </span>
              </summary>
              <div className="fhir-details-body">
                <div className="fhir-tldr-grid">
                  <div className="fhir-tldr-col">
                    <div className="fhir-tldr-col-title">EHR Rules (HTI-4 &amp; HTI-5)</div>
                    <ul className="fhir-tldr-list">
                      <li>
                        <strong>HTI-4:</strong> Show real-time Rx co-pays &amp; electronic Prior Auth
                        inside the EHR.
                      </li>
                      <li>
                        <strong>HTI-5:</strong> Drops 14 legacy checkboxes (Dec 28, 2026); keeps all
                        39 FHIR R4 APIs.
                      </li>
                    </ul>
                    <div className="d-flex flex-wrap gap-1 mt-2">
                      <button
                        type="button"
                        className="fhir-tldr-action-btn"
                        onClick={() => navigate('/projects/fhir-radar/hti-4-epa')}
                      >
                        <span>HTI-4</span>
                        <span aria-hidden="true">&rarr;</span>
                      </button>
                      <button
                        type="button"
                        className="fhir-tldr-action-btn"
                        onClick={() => navigate('/projects/fhir-radar/hti-5-final')}
                      >
                        <span>HTI-5</span>
                        <span aria-hidden="true">&rarr;</span>
                      </button>
                    </div>
                  </div>

                  <div className="fhir-tldr-col">
                    <div className="fhir-tldr-col-title">Privacy &amp; Mental Health</div>
                    <ul className="fhir-tldr-list">
                      <li>
                        <strong>42 CFR Part 2:</strong> One broad SUD consent form + security tags on
                        sensitive notes.
                      </li>
                      <li>
                        <strong>USCDI+ BH:</strong> Standard FHIR fields for depression (PHQ-9) &amp;
                        crisis plans.
                      </li>
                    </ul>
                    <div className="d-flex flex-wrap gap-1 mt-2">
                      <button
                        type="button"
                        className="fhir-tldr-action-btn"
                        onClick={() => navigate('/projects/fhir-radar/part-2-hipaa-2026')}
                      >
                        <span>Part 2</span>
                        <span aria-hidden="true">&rarr;</span>
                      </button>
                      <button
                        type="button"
                        className="fhir-tldr-action-btn"
                        onClick={() => navigate('/projects/fhir-radar/uscdi-plus-bh')}
                      >
                        <span>USCDI+ BH</span>
                        <span aria-hidden="true">&rarr;</span>
                      </button>
                    </div>
                  </div>

                  <div className="fhir-tldr-col">
                    <div className="fhir-tldr-col-title">Networks &amp; Post-Acute</div>
                    <ul className="fhir-tldr-list">
                      <li>
                        <strong>TEFCA:</strong> Moves national exchange from whole-chart dumps to
                        direct FHIR queries.
                      </li>
                      <li>
                        <strong>PACIO / US Core:</strong> Nursing-home handoffs, SDOH &amp; yearly
                        FHIR baseline updates.
                      </li>
                    </ul>
                    <div className="d-flex flex-wrap gap-1 mt-2">
                      <button
                        type="button"
                        className="fhir-tldr-action-btn"
                        onClick={() => navigate('/projects/fhir-radar/tefca-facilitated-fhir')}
                      >
                        <span>TEFCA</span>
                        <span aria-hidden="true">&rarr;</span>
                      </button>
                      <button
                        type="button"
                        className="fhir-tldr-action-btn"
                        onClick={() => navigate('/projects/fhir-radar/pacio-post-acute')}
                      >
                        <span>PACIO</span>
                        <span aria-hidden="true">&rarr;</span>
                      </button>
                      <button
                        type="button"
                        className="fhir-tldr-action-btn"
                        onClick={() => navigate('/projects/fhir-radar/us-core-uscdi')}
                      >
                        <span>US Core</span>
                        <span aria-hidden="true">&rarr;</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </details>
          </div>

          {/* ================================================================= */}
          {/* INTERACTIVE FILTER BAR & CLICKABLE REGULATION MATRIX              */}
          {/* ================================================================= */}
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
                  placeholder="e.g., Prior Auth, BHIN, ASCMI, CDS Hooks, Facilitated FHIR, XDR, Consent..."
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
                const nextMilestone = dueDates[0];

                return (
                  <Link
                    key={req.id}
                    to={`/projects/fhir-radar/${req.id}`}
                    className={`fhir-req-tile urgency-${req.urgency || 'watch'}`}
                  >
                    <div>
                      {/* Layer 1: Kicker + 1 Countdown Pill */}
                      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">
                        <span className="fhir-kicker-label">
                          {req.code} &bull; {req.agency}
                        </span>
                        <Badge bg={meta.bg} data-snapshot-mask>
                          {formatCountdown(req)}
                        </Badge>
                      </div>

                      {/* Layer 2: Title + What/Who + Inferno Suite */}
                      <h3 className="h5 fw-bold fhir-navy-heading mb-1">{req.title}</h3>
                      <p className="fhir-tile-tweet mb-2">
                        {req.dummy_guide?.what || req.tweet_summary || req.executive_summary}
                      </p>
                      {req.dummy_guide?.who && (
                        <div className="small fhir-subtle-text mb-1">
                          <strong>Who:</strong> {req.dummy_guide.who}
                        </div>
                      )}
                      {req.testability?.inferno_suite && (
                        <div className="small mb-3" style={{ color: '#006b5e' }} data-snapshot-mask>
                          <strong>Test Suite:</strong> {req.testability.inferno_suite}
                        </div>
                      )}
                    </div>

                    {/* Layer 3: Next Milestone + Inspect CTA */}
                    <div className="fhir-tile-footer">
                      <div className="fhir-due-item">
                        {nextMilestone ? (
                          <>
                            <span
                              className={`fhir-due-date-pill ${statusClass(nextMilestone.status)}`}
                            >
                              {nextMilestone.date}
                            </span>
                            <span>{nextMilestone.milestone}</span>
                          </>
                        ) : (
                          <span>{req.deadline_label}</span>
                        )}
                      </div>
                      <span className="fhir-tile-cta" aria-hidden="true">
                        Inspect &rarr;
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
      {/* STRATEGIC POSITIONING PILLARS & COLLAPSIBLE UPSTREAM FEEDS        */}
      {/* ================================================================= */}
      <section className="exec-section-alt" aria-label="Strategic Positioning and Live Feeds">
        <div className="exec-container">
          {pillars.length > 0 && (
            <details className="fhir-details-toggle mb-3">
              <summary>
                <span>Strategic Market Positioning Pillars ({pillars.length} Core Themes)</span>
              </summary>
              <div className="fhir-details-body">
                <Row className="g-3">
                  {pillars.map((pillar, idx) => (
                    <Col xs={12} md={6} xl={3} key={pillar.title}>
                      <div className="exec-card h-100">
                        <div className="fhir-kicker-label mb-1">Pillar 0{idx + 1}</div>
                        <h3 className="h6 fw-bold fhir-navy-heading mb-2">{pillar.title}</h3>
                        <p className="small fhir-subtle-text mb-0">{pillar.summary}</p>
                      </div>
                    </Col>
                  ))}
                </Row>
              </div>
            </details>
          )}

          <details className="fhir-details-toggle mb-3">
            <summary>
              <span>
                Live Automated Upstream Feeds ({trackedReleases.length} Inferno/HL7 Releases &bull;{' '}
                {frFeed.length} Federal Register Signals)
              </span>
            </summary>
            <div className="fhir-details-body">
              <Row className="g-4">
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
                    <div className="fhir-exec-panel-header">
                      Recent Federal Register Interop Signals
                    </div>
                    <div className="fhir-exec-panel-body">
                      <div className="d-flex flex-column gap-2" data-snapshot-mask>
                        {frFeed.slice(0, 6).map((doc) => (
                          <div key={doc.id} className="pb-2 border-bottom">
                            <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
                              <Badge bg="secondary">{doc.doc_type}</Badge>
                              <span className="small fhir-subtle-text">{doc.published_date}</span>
                              <span className="small fhir-subtle-text">
                                &bull; {(doc.agencies || []).join(', ')}
                              </span>
                            </div>
                            <div className="fw-semibold small">
                              <a href={doc.url} target="_blank" rel="noopener noreferrer">
                                {doc.title} &#8599;
                              </a>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </Col>
              </Row>
            </div>
          </details>

          <div className="small fhir-subtle-text text-center pt-2">
            {radarData?.market_lens?.disclaimer}
          </div>
        </div>
      </section>
    </div>
  );
};

export default FhirRadar;
