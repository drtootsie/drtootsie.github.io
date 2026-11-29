import React, { useMemo, useState } from 'react';
import { Badge, Button, Card, Col, Form, Row } from 'react-bootstrap';
import radarData from '../../data/fhir_radar.json';
import { useMetroPreferences } from '../../context/MetroThemeContext';
import LiveTile from '../../components/Metro/LiveTile';

const URGENCY_META = {
  critical: { label: 'Critical / Imminent', bg: 'danger', accent: 'crimson' },
  high: { label: 'High Priority', bg: 'primary', accent: 'cobalt' },
  watch: { label: 'Active Baseline', bg: 'secondary', accent: 'teal' },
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

function buildJiraBrief(req) {
  const impact = req.engineering_impact || {};
  const testability = req.testability || {};
  const resources = (impact.fhir_resources || []).join(', ');
  return [
    `## [${req.code}] ${req.title}`,
    `- **Agency / Authority:** ${req.agency}`,
    `- **Status & Deadline:** ${req.status} (${req.deadline_label})`,
    `- **Market Verticals:** ${(req.personas || []).join(', ')}`,
    '',
    '### Executive Summary',
    req.executive_summary,
    '',
    '### Strategic Market Positioning',
    req.market_positioning,
    '',
    '### Engineering Acceptance Criteria',
    `- **Impacted FHIR R4 Resources:** ${resources || 'TBD'}`,
    `- **Auth & Security Requirements:** ${impact.auth_security || 'SMART on FHIR v2'}`,
    `- **USCDI / Payload Deltas:** ${impact.uscdi_delta || 'Aligned with US Core'}`,
    `- **Change Classification:** ${testability.change_type || 'Additive'}`,
    `- **Verification / Inferno Suite:** ${testability.inferno_suite || 'ASTP/ONC Inferno'}`,
    `- **Authoritative Source:** ${req.source_url}`,
  ].join('\n');
}

const FhirRadar = () => {
  const { lightCanvas, toggleLightCanvas } = useMetroPreferences();
  const [selectedPersona, setSelectedPersona] = useState('All');
  const [selectedUrgency, setSelectedUrgency] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedIds, setExpandedIds] = useState({ 'cms-0057-f': true, 'part-2-hipaa-2026': true });
  const [copiedId, setCopiedId] = useState(null);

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
      const urgencyMatch =
        selectedUrgency === 'all' || req.urgency === selectedUrgency;
      if (!personaMatch || !urgencyMatch) return false;
      if (!q) return true;
      const haystack = [
        req.code,
        req.title,
        req.agency,
        req.executive_summary,
        req.market_positioning,
        ...(req.engineering_impact?.fhir_resources || []),
        ...(req.personas || []),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [requirements, selectedPersona, selectedUrgency, searchQuery]);

  const toggleExpand = (id) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const expandAllVisible = () => {
    const allOpen =
      filteredRequirements.length > 0 &&
      filteredRequirements.every((r) => Boolean(expandedIds[r.id]));
    if (allOpen) {
      setExpandedIds({});
    } else {
      const next = {};
      filteredRequirements.forEach((r) => {
        next[r.id] = true;
      });
      setExpandedIds(next);
    }
  };

  const handleCopyBrief = async (req) => {
    const brief = buildJiraBrief(req);
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(brief);
      }
      setCopiedId(req.id);
      setTimeout(() => {
        setCopiedId((prev) => (prev === req.id ? null : prev));
      }, 2500);
    } catch {
      setCopiedId(req.id);
    }
  };

  const allVisibleExpanded =
    filteredRequirements.length > 0 &&
    filteredRequirements.every((r) => Boolean(expandedIds[r.id]));

  return (
    <div className="fhir-radar-page">
      {/* ================================================================= */}
      {/* MINIMALIST METRO HEADER & KPI SUMMARY TILES                       */}
      {/* ================================================================= */}
      <section
        className={`metro-shell mb-4 ${lightCanvas ? 'is-light-canvas' : ''}`}
        aria-label="FHIR Regulatory Radar Overview"
      >
        <div className="metro-header">
          <div>
            <h1 className="metro-title">
              FHIR &amp; Interop <strong>Regulatory Radar</strong>
            </h1>
            <p className="metro-subtitle">
              Automated public intelligence across ASTP/ONC, CMS, SAMHSA, OCR, HL7 FHIR IGs &amp; TEFCA QHINs
            </p>
          </div>

          <div className="metro-toolbar" role="group" aria-label="Canvas theme toggle">
            <button
              type="button"
              className="metro-ctrl-btn"
              onClick={toggleLightCanvas}
              aria-pressed={lightCanvas}
            >
              {lightCanvas ? '🌙 Dark Canvas' : '☀️ Light Canvas'}
            </button>
          </div>
        </div>

        <div className="metro-grid is-minimal">
          <LiveTile as="div" size="wide" color="cobalt">
            <div className="tile-top-row">
              <span className="tile-kicker">Market Focus Lens</span>
              <span className="tile-badge-pill" data-snapshot-mask>
                Synced {radarData.sync_date}
              </span>
            </div>
            <div className="tile-body">
              <div className="tile-kpi-sm">Behavioral Health, Post-Acute &amp; QHIN</div>
              <div className="tile-detail">
                {radarData?.market_lens?.focus}
              </div>
            </div>
            <div className="tile-footer">
              <span className="tile-label">100% Public Authoritative Sources</span>
            </div>
          </LiveTile>

          <LiveTile as="div" size="small" color="crimson">
            <div className="tile-top-row">
              <span className="tile-kicker">Imminent &le;45d</span>
            </div>
            <div className="tile-body">
              <div className="tile-kpi" data-snapshot-mask>
                <strong>{summary.imminent_45d ?? 0}</strong>
              </div>
              <div className="tile-detail">HTI-5 (Dec 28) &amp; CMS-0057-F (Jan 1)</div>
            </div>
          </LiveTile>

          <LiveTile as="div" size="small" color="teal">
            <div className="tile-top-row">
              <span className="tile-kicker">Live Signals</span>
            </div>
            <div className="tile-body">
              <div className="tile-kpi" data-snapshot-mask>
                <strong>
                  {(summary.federal_register_signals ?? 0) + (summary.tracked_repos ?? 0)}
                </strong>
              </div>
              <div className="tile-detail" data-snapshot-mask>
                {summary.federal_register_signals ?? 0} Federal Register • {summary.tracked_repos ?? 0} Inferno/HL7
              </div>
            </div>
          </LiveTile>
        </div>

        {/* Strategic Positioning Pillars */}
        <div className="metro-group-heading">
          <span>Strategic Market Positioning Pillars</span>
        </div>
        <div className="metro-grid is-minimal">
          {pillars.map((pillar, idx) => {
            const accents = ['cobalt', 'crimson', 'teal', 'purple'];
            return (
              <LiveTile
                key={pillar.title}
                as="div"
                size="wide"
                color="surface"
                accent={accents[idx % accents.length]}
              >
                <div className="tile-top-row">
                  <span className="tile-kicker">Positioning Pillar {idx + 1}</span>
                </div>
                <div className="tile-body">
                  <div className="tile-kpi-sm" style={{ fontSize: '1.08rem' }}>
                    {pillar.title}
                  </div>
                  <div className="tile-detail">{pillar.summary}</div>
                </div>
              </LiveTile>
            );
          })}
        </div>
      </section>

      {/* ================================================================= */}
      {/* INTERACTIVE FILTER BAR & REQUIREMENT MATRIX                       */}
      {/* ================================================================= */}
      <section className="mb-4" aria-label="Filter Regulatory Requirements">
        <Card className="shadow-sm border-0 bg-light">
          <Card.Body className="p-3">
            <Row className="g-3 align-items-end">
              <Col xs={12} md={6}>
                <Form.Label htmlFor="fhir-radar-search" className="fw-semibold small mb-1">
                  Search Rules, FHIR Resources, or Agencies
                </Form.Label>
                <Form.Control
                  id="fhir-radar-search"
                  type="search"
                  size="sm"
                  placeholder="e.g., Consent, DS4P, Claim, PACIO, HTI-5, UDAP..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </Col>
              <Col xs={12} md={4}>
                <Form.Label htmlFor="fhir-urgency-select" className="fw-semibold small mb-1">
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
                <Button variant="outline-primary" size="sm" onClick={expandAllVisible}>
                  {allVisibleExpanded ? 'Collapse All' : 'Expand All'}
                </Button>
              </Col>
            </Row>

            <div className="mt-3" role="group" aria-label="Filter by market vertical">
              <div className="small fw-semibold text-muted mb-2">Market Vertical / Persona:</div>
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
          </Card.Body>
        </Card>
      </section>

      {/* ================================================================= */}
      {/* FUNCTIONAL REQUIREMENT CARDS                                      */}
      {/* ================================================================= */}
      <section className="mb-4" aria-label="Tracked FHIR Requirements">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
          <h2 className="h4 fw-bold mb-0">
            Functional Regulatory Breakdown ({filteredRequirements.length})
          </h2>
          <span className="small text-muted">
            Tap any requirement for FHIR resource deltas, Inferno suites &amp; Jira AC export
          </span>
        </div>

        {filteredRequirements.length === 0 ? (
          <Card className="p-4 text-center bg-light border">
            <p className="mb-2 fw-semibold">No regulations match your active filters.</p>
            <div>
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
          </Card>
        ) : (
          <div className="d-flex flex-column gap-3">
            {filteredRequirements.map((req) => {
              const isOpen = Boolean(expandedIds[req.id]);
              const meta = URGENCY_META[req.urgency] || URGENCY_META.watch;
              const borderHex =
                req.urgency === 'critical'
                  ? '#a4262c'
                  : req.urgency === 'high'
                    ? '#005a9e'
                    : '#006b5e';
              return (
                <Card
                  key={req.id}
                  className="shadow-sm bg-white"
                  style={{ borderLeft: `5px solid ${borderHex}`, borderRadius: '4px' }}
                >
                  <Card.Body className="p-3 p-md-4">
                    <div className="d-flex justify-content-between align-items-start flex-wrap gap-2">
                      <div>
                        <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
                          <Badge bg={meta.bg}>{req.code}</Badge>
                          <Badge bg="dark">{req.agency}</Badge>
                          <Badge bg="light" text="dark" className="border" data-snapshot-mask>
                            {formatCountdown(req)}
                          </Badge>
                        </div>
                        <h3 className="h5 fw-bold mb-1 text-dark">{req.title}</h3>
                        <div className="small text-muted">{req.deadline_label}</div>
                      </div>

                      <div className="d-flex flex-wrap gap-2">
                        <Button
                          type="button"
                          size="sm"
                          variant={copiedId === req.id ? 'success' : 'outline-primary'}
                          onClick={() => handleCopyBrief(req)}
                        >
                          {copiedId === req.id ? 'Copied Brief ✓' : 'Copy Jira Brief'}
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant={isOpen ? 'secondary' : 'outline-secondary'}
                          aria-expanded={isOpen}
                          onClick={() => toggleExpand(req.id)}
                        >
                          {isOpen ? 'Hide Details ▴' : 'Functional Details ▾'}
                        </Button>
                      </div>
                    </div>

                    <p className="mt-2 mb-2 text-dark">{req.executive_summary}</p>

                    <div className="d-flex flex-wrap gap-1 mb-1">
                      {(req.personas || []).map((p) => (
                        <Badge key={p} bg="light" text="dark" className="border fw-normal">
                          {p}
                        </Badge>
                      ))}
                    </div>

                    {isOpen && (
                      <div className="mt-3 pt-3 border-top">
                        <Row className="g-3">
                          <Col xs={12} lg={6}>
                            <div className="p-3 bg-light rounded border h-100">
                              <div className="fw-bold small text-uppercase text-primary mb-1">
                                Strategic Market Positioning
                              </div>
                              <p className="small mb-0 text-dark">{req.market_positioning}</p>
                            </div>
                          </Col>
                          <Col xs={12} lg={6}>
                            <div className="p-3 bg-light rounded border h-100">
                              <div className="fw-bold small text-uppercase text-primary mb-2">
                                Functional Engineering Impact
                              </div>
                              <div className="small mb-2">
                                <strong>FHIR Resources:</strong>{' '}
                                {(req.engineering_impact?.fhir_resources || []).map((res) => (
                                  <code key={res} className="me-1 px-1 bg-white text-dark border rounded">
                                    {res}
                                  </code>
                                ))}
                              </div>
                              <div className="small mb-2">
                                <strong>Auth &amp; Security:</strong>{' '}
                                {req.engineering_impact?.auth_security}
                              </div>
                              <div className="small mb-0">
                                <strong>USCDI / Payload Delta:</strong>{' '}
                                {req.engineering_impact?.uscdi_delta}
                              </div>
                            </div>
                          </Col>
                        </Row>

                        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mt-3 pt-2 border-top small">
                          <div>
                            <strong>Change Type:</strong> {req.testability?.change_type} &bull;{' '}
                            <strong>Testability:</strong>{' '}
                            <a
                              href={req.testability?.inferno_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              data-snapshot-mask
                            >
                              {req.testability?.inferno_suite} ↗
                            </a>
                          </div>
                          <a
                            href={req.source_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="fw-semibold"
                          >
                            {req.source_label} ↗
                          </a>
                        </div>
                      </div>
                    )}
                  </Card.Body>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      {/* ================================================================= */}
      {/* LIVE AUTOMATED UPSTREAM FEEDS (INFERNO / HL7 + FEDERAL REGISTER)  */}
      {/* ================================================================= */}
      <Row className="g-4 mb-4">
        <Col xs={12} lg={5}>
          <Card className="h-100 shadow-sm">
            <Card.Header className="bg-dark text-white fw-bold">
              Live Inferno &amp; HL7 IG Releases
            </Card.Header>
            <Card.Body className="p-3">
              <div className="d-flex flex-column gap-2" data-snapshot-mask>
                {trackedReleases.map((rel) => (
                  <div
                    key={rel.repo}
                    className="d-flex justify-content-between align-items-start gap-2 pb-2 border-bottom"
                  >
                    <div>
                      <div className="fw-semibold small text-dark">{rel.label}</div>
                      <div className="small text-muted">{rel.category}</div>
                    </div>
                    <div className="text-end flex-shrink-0">
                      <a
                        href={rel.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="badge bg-primary text-decoration-none"
                      >
                        {rel.tag} ↗
                      </a>
                      {rel.published_at && (
                        <div className="small text-muted mt-1">{rel.published_at}</div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col xs={12} lg={7}>
          <Card className="h-100 shadow-sm">
            <Card.Header className="bg-dark text-white fw-bold">
              Recent Federal Register Interop Signals
            </Card.Header>
            <Card.Body className="p-3">
              <div className="d-flex flex-column gap-3" data-snapshot-mask>
                {frFeed.slice(0, 6).map((doc) => (
                  <div key={doc.id} className="pb-2 border-bottom">
                    <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
                      <Badge bg="secondary">{doc.doc_type}</Badge>
                      <span className="small text-muted">{doc.published_date}</span>
                      <span className="small text-muted">
                        • {(doc.agencies || []).join(', ')}
                      </span>
                    </div>
                    <div className="fw-semibold small mb-1">
                      <a href={doc.url} target="_blank" rel="noopener noreferrer">
                        {doc.title} ↗
                      </a>
                    </div>
                    <p className="small text-muted mb-0">{doc.summary}</p>
                  </div>
                ))}
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <div className="small text-muted text-center mb-4">
        {radarData?.market_lens?.disclaimer}
      </div>
    </div>
  );
};

export default FhirRadar;
