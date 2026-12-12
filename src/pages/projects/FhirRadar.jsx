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
            Automated public intelligence tracking ASTP/ONC, CMS, SAMHSA, HL7 FHIR, and TEFCA
            QHINs.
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
      {/* EXECUTIVE TL;DR: WHAT YOU NEED TO DO BY API                       */}
      {/* ================================================================= */}
      <section className="exec-section" aria-label="Executive TL;DR Summary">
        <div className="exec-container">
          <div className="fhir-tldr-card mb-4">
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
              <div>
                <span className="fhir-kicker-label">API Action TL;DR &bull; Jan 1, 2027</span>
                <h2 className="h5 fw-bold fhir-navy-heading mb-0">
                  What You Need to Do: Payer-to-Payer, Provider Access &amp; Prior Auth
                </h2>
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
                <div className="fhir-tldr-col-title">1. Payer-to-Payer API</div>
                <ul className="fhir-tldr-list">
                  <li>
                    <strong>Build:</strong> Patient-authorized PDex/Bulk FHIR R4 exchange of
                    claims, encounters &amp; USCDI v3 (5-yr lookback) between plans.
                  </li>
                  <li>
                    <strong>Do this:</strong> Stand up SMART v2 + Part 2/ASCMI consent gating &amp;
                    BHIN 26-013 monthly roster sync.
                  </li>
                </ul>
                <div className="d-flex flex-wrap gap-1 mt-2">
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
                <div className="fhir-tldr-col-title">2. Provider Access API</div>
                <ul className="fhir-tldr-list">
                  <li>
                    <strong>Build:</strong> In-network provider FHIR R4 access to attributed
                    patient claims, clinical USCDI v3 &amp; PA status (with opt-out).
                  </li>
                  <li>
                    <strong>Do this:</strong> Expose SMART Backend Services Bulk Export + BHIN
                    26-013 real-time ADT/XDR alerts.
                  </li>
                </ul>
                <div className="d-flex flex-wrap gap-1 mt-2">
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
                <div className="fhir-tldr-col-title">3. Prior Auth API (CRD / DTR / PAS)</div>
                <ul className="fhir-tldr-list">
                  <li>
                    <strong>Build:</strong> In-EHR CDS Hooks coverage check (CRD), adaptive
                    Questionnaire (DTR) &amp; FHIR <code>$submit</code> (PAS).
                  </li>
                  <li>
                    <strong>Do this:</strong> Hit <strong>72h urgent / 7d standard</strong> SLAs,
                    publish PA metrics &amp; retire manual fax/portals.
                  </li>
                </ul>
                <div className="d-flex flex-wrap gap-1 mt-2">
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

            <details className="fhir-details-toggle mt-3">
              <summary>
                <span>
                  Other Core Mandates TL;DR (HTI-4, HTI-5, 42 CFR Part 2, TEFCA, PACIO &amp; USCDI)
                </span>
              </summary>
              <div className="fhir-details-body">
                <div className="fhir-tldr-grid">
                  <div className="fhir-tldr-col">
                    <div className="fhir-tldr-col-title">Certification &amp; eRx (HTI-4 / HTI-5)</div>
                    <ul className="fhir-tldr-list">
                      <li>
                        <strong>HTI-4:</strong> Add in-EHR RTPB co-pay checks, NCPDP SCRIPT
                        v2023011 &amp; electronic Prior Auth.
                      </li>
                      <li>
                        <strong>HTI-5:</strong> Drop 14 legacy criteria (Dec 28, 2026); keep all
                        39 FHIR R4 APIs &amp; Info Blocking.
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
                    <div className="fhir-tldr-col-title">Privacy &amp; BH (Part 2 / USCDI+ BH)</div>
                    <ul className="fhir-tldr-list">
                      <li>
                        <strong>42 CFR Part 2:</strong> Enforce single TPO Consent, DS4P tags
                        &amp; SUD counseling-note separation.
                      </li>
                      <li>
                        <strong>USCDI+ BH:</strong> Map PHQ-9/GAD-7/AUDIT-C &amp; crisis plans to
                        computable FHIR profiles.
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
                    <div className="fhir-tldr-col-title">Network &amp; PAC (TEFCA / PACIO / US Core)</div>
                    <ul className="fhir-tldr-list">
                      <li>
                        <strong>TEFCA:</strong> Shift from C-CDA dumps to UDAP + RCE Facilitated
                        FHIR queries across QHINs.
                      </li>
                      <li>
                        <strong>PACIO / US Core:</strong> Standardize SNF Transitions of Care,
                        PFE/ADI &amp; USCDI v4–v5 SDOH + SMART v2.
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

                      {/* Layer 2: Title + 1-line Summary */}
                      <h3 className="h5 fw-bold fhir-navy-heading mb-1">{req.title}</h3>
                      <p className="fhir-tile-tweet mb-3">
                        {req.tweet_summary || req.executive_summary}
                      </p>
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
