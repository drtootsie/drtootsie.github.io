import React, { useMemo, useState } from 'react';
import { Badge, Button, Col, Form, Row } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import radarData from '../../data/fhir_radar.json';
import {
  buildGapReportMarkdown,
  countRuleGaps,
  loadCheckedTests,
  loadCustomGaps,
} from '../../components/FhirRadar/gapStorage';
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

const PM_PLAYBOOKS = [
  {
    id: 'bh',
    label: 'Behavioral Health PM (myAvatar / myEvolv)',
    friction:
      'County BH plans & SUD clinics juggle faxed Prior Auths, separate Part 2 consent forms, and blind spots when patients hit an ER.',
    change:
      '42 CFR Part 2 allows one broad consent + DS4P stickers; CA BHIN 26-008/013 mandate FHIR APIs, real-time ADT alerts & ASCMI consent by Jan 1, 2027.',
    roadmap:
      'Ship TPO Consent + DS4P tagging, real-time ADT/roster syncs, PAS electronic Prior Auth, and PHQ-9/crisis-plan USCDI+ BH profiles.',
  },
  {
    id: 'pac',
    label: 'Post-Acute PM (myUnity / TheraOffice)',
    friction:
      'SNF and home health intake nurses re-type 50-page hospital discharge faxes and wait days for manual Prior Auth approvals.',
    change:
      'CMS-0057-F brings in-EHR Prior Auth (72h/7d SLAs); HL7 PACIO standardizes Transitions of Care, functional status & advance directives.',
    roadmap:
      'Wire in-EHR CRD/DTR/PAS Prior Auth, map hospital-to-SNF PACIO Bundles, and upgrade e-prescribing to RTPB + SCRIPT v2023011.',
  },
  {
    id: 'platform',
    label: 'Platform & Exchange PM (CareConnect / QHIN)',
    friction:
      'External lookups still rely on bulky C-CDA XML document dumps and fragmented point-to-point payer connections.',
    change:
      'TEFCA shifts to direct Facilitated FHIR queries; HTI-5 drops 14 legacy checkboxes while keeping all 39 FHIR R4 APIs & US Core/SMART v2 mandatory.',
    roadmap:
      'Upgrade CareConnect to US Core v7/v8 + SMART v2, support UDAP Facilitated FHIR across QHINs, and pass Inferno (g)(10), US Core & PAS kits.',
  },
];

const ACRONYM_DECODER = [
  {
    term: 'FHIR R4',
    meaning: 'Universal JSON format so EHRs and insurance plans swap data without faxes.',
  },
  {
    term: 'PAS / CRD / DTR',
    meaning:
      '3-step Electronic Prior Auth: pop-up check (CRD) -> auto-filled form (DTR) -> instant submit (PAS).',
  },
  {
    term: '$member-match',
    meaning:
      'API call that asks another insurance plan: "Do you have records for this exact patient?"',
  },
  {
    term: 'US Core / USCDI',
    meaning:
      'The minimum required patient data fields (allergies, meds, SDOH, notes) every US API must support.',
  },
  {
    term: 'DS4P / Part 2',
    meaning:
      'Privacy "security stickers" on addiction (SUD) records so they only share when consent is on file.',
  },
  {
    term: 'ASCMI',
    meaning:
      'California’s standardized consent form for sharing sensitive behavioral health & Medi-Cal data.',
  },
  {
    term: 'QHIN / TEFCA',
    meaning:
      'Trusted national health data highways (Netsmart is an official QHIN) connecting hospitals & clinics.',
  },
  {
    term: 'UDAP',
    meaning:
      'Automated security handshake so trusted FHIR apps can connect across TEFCA without manual setup.',
  },
  {
    term: 'Inferno',
    meaning:
      'The government’s free robot tester that grades your FHIR API before you can certify or go live.',
  },
];

const FhirRadar = () => {
  const [selectedPersona, setSelectedPersona] = useState('All');
  const [selectedProduct, setSelectedProduct] = useState('All Products');
  const [selectedUrgency, setSelectedUrgency] = useState('all');
  const [selectedPlaybook, setSelectedPlaybook] = useState('bh');
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyOpenGaps, setOnlyOpenGaps] = useState(false);
  const [gapReportCopied, setGapReportCopied] = useState(false);
  const [checkedTests] = useState(() => loadCheckedTests());
  const [customGaps] = useState(() => loadCustomGaps());

  const requirements = radarData?.requirements || [];
  const personas = radarData?.personas || ['All'];
  const products = radarData?.netsmart_products || [
    'All Products',
    'myAvatar',
    'myEvolv',
    'myUnity',
    'CareConnect',
    'TheraOffice',
  ];
  const pillars = radarData?.market_lens?.strategic_pillars || [];
  const trackedReleases = radarData?.tracked_releases || [];
  const frFeed = radarData?.federal_register_feed || [];

  const activePlaybook = PM_PLAYBOOKS.find((p) => p.id === selectedPlaybook) || PM_PLAYBOOKS[0];

  const imminentRules = useMemo(
    () => requirements.filter((req) => req.urgency === 'critical').slice(0, 4),
    [requirements]
  );

  const filteredRequirements = useMemo(() => {
    const tokens = searchQuery.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return requirements.filter((req) => {
      const personaMatch =
        selectedPersona === 'All' || (req.personas || []).includes(selectedPersona);
      const productMatch =
        selectedProduct === 'All Products' ||
        (req.netsmart_products || []).includes(selectedProduct);
      const urgencyMatch = selectedUrgency === 'all' || req.urgency === selectedUrgency;
      if (!personaMatch || !productMatch || !urgencyMatch) return false;
      if (onlyOpenGaps && countRuleGaps(req, checkedTests, customGaps).gaps === 0) {
        return false;
      }
      if (tokens.length === 0) return true;
      const haystack = JSON.stringify(req).toLowerCase();
      return tokens.every((token) => haystack.includes(token));
    });
  }, [
    requirements,
    selectedPersona,
    selectedProduct,
    selectedUrgency,
    onlyOpenGaps,
    searchQuery,
    checkedTests,
    customGaps,
  ]);

  const hasActiveFilters =
    selectedPersona !== 'All' ||
    selectedProduct !== 'All Products' ||
    selectedUrgency !== 'all' ||
    onlyOpenGaps ||
    searchQuery.trim().length > 0;

  const totalGapStats = useMemo(() => {
    return requirements.reduce(
      (acc, req) => {
        const s = countRuleGaps(req, checkedTests, customGaps);
        return { total: acc.total + s.total, done: acc.done + s.done, gaps: acc.gaps + s.gaps };
      },
      { total: 0, done: 0, gaps: 0 }
    );
  }, [requirements, checkedTests, customGaps]);

  const rulesWithOpenGaps = useMemo(
    () =>
      filteredRequirements
        .map((req) => ({ req, stats: countRuleGaps(req, checkedTests, customGaps) }))
        .filter((entry) => entry.stats.gaps > 0),
    [filteredRequirements, checkedTests, customGaps]
  );

  const handleCopyGapReport = async () => {
    const markdown = buildGapReportMarkdown(filteredRequirements, checkedTests, customGaps);
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(markdown);
        setGapReportCopied(true);
        window.setTimeout(() => setGapReportCopied(false), 2500);
      }
    } catch {
      // Ignore clipboard permission errors
    }
  };

  return (
    <div className="fhir-radar-page">
      {/* ================================================================= */}
      {/* ARTICLE HERO: WHAT'S COMING & WHY IT MATTERS                      */}
      {/* ================================================================= */}
      <section className="exec-page-hero" aria-label="Healthcare Interop Tracker Overview">
        <div className="exec-container">
          <span className="exec-eyebrow">
            Healthcare Interoperability &amp; Compliance Field Guide
          </span>
          <h1 className="exec-page-title">Healthcare Interop Tracker</h1>
          <p className="exec-page-lead mb-0">
            A plain-English roadmap of what&apos;s coming in US healthcare APIs, what{' '}
            <strong>Netsmart</strong> has today vs. what compliance requires, and what{' '}
            <strong>Inferno testing</strong> actually checks.
          </p>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 1. HORIZON ROADMAP (NOW / NEXT / LATER)                           */}
      {/* ================================================================= */}
      <section
        className="exec-section"
        aria-label="Regulatory Horizon Roadmap and Netsmart Readiness"
      >
        <div className="exec-container">
          <div className="fhir-tldr-card mb-4">
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
              <div>
                <span className="fhir-kicker-label">
                  1. What&apos;s Coming &bull; Horizon Roadmap
                </span>
                <h2 className="h5 fw-bold fhir-navy-heading mb-0">
                  Deadlines at a Glance (Now &rarr; Jan 2027 &rarr; 2027+)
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
                <div className="fhir-tldr-col-title">Now (Active / Dec 2026)</div>
                <ul className="fhir-tldr-list mb-0">
                  <li>
                    <strong>42 CFR Part 2:</strong> Active OCR enforcement for single SUD consent
                    &amp; security tagging.
                  </li>
                  <li>
                    <strong>HTI-5 (Dec 28, 2026):</strong> Drops 14 legacy checkboxes; keeps all 39
                    FHIR R4 APIs.
                  </li>
                </ul>
              </div>

              <div className="fhir-tldr-col">
                <div className="fhir-tldr-col-title">Next (Jan 1, 2027 Go-Live)</div>
                <ul className="fhir-tldr-list mb-0">
                  <li>
                    <strong>CMS-0057-F &amp; BHIN 26-008:</strong> Payer-to-Payer, Provider Access
                    &amp; Electronic Prior Auth (72h/7d SLAs).
                  </li>
                  <li>
                    <strong>BHIN 26-013:</strong> Real-time ADT alerts, monthly rosters &amp; ASCMI
                    consent.
                  </li>
                </ul>
              </div>

              <div className="fhir-tldr-col">
                <div className="fhir-tldr-col-title">Later (2027+ Evolution)</div>
                <ul className="fhir-tldr-list mb-0">
                  <li>
                    <strong>TEFCA Facilitated FHIR:</strong> Shifts from C-CDA dumps to direct UDAP
                    FHIR queries.
                  </li>
                  <li>
                    <strong>PACIO &amp; USCDI v4–v5:</strong> Post-acute SNF handoffs, SDOH &amp;
                    behavioral health profiles.
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* ================================================================= */}
          {/* 2. NETSMART READINESS: AVAILABLE TODAY VS. COMPLIANCE GAPS        */}
          {/* ================================================================= */}
          <div
            className="fhir-exec-panel mb-4"
            role="region"
            aria-label="Netsmart Compliance Readiness"
          >
            <div className="fhir-exec-panel-header">
              2. Netsmart Readiness: What&apos;s Available Today vs. What Compliance Needs
            </div>
            <div className="fhir-exec-panel-body">
              <p className="small fhir-subtle-text mb-3">
                Based on public ONC CHPL certifications and Netsmart CareFabric / CareConnect
                documentation—comparing live platform capabilities against 2026–2027 mandates.
              </p>
              <div
                className="table-responsive"
                tabIndex={0}
                role="region"
                aria-label="Netsmart available capabilities versus compliance requirements"
              >
                <table className="table table-bordered table-hover table-sm mb-0 fhir-comparison-table">
                  <thead className="table-light">
                    <tr>
                      <th scope="col" style={{ width: '22%' }}>
                        Compliance Area
                      </th>
                      <th scope="col" style={{ width: '38%' }}>
                        Available Today (Public Baseline)
                      </th>
                      <th scope="col" style={{ width: '40%' }}>
                        Needed for Compliance &amp; Testing
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <th scope="row" className="bg-light text-dark">
                        Base FHIR &amp; ONC Cert
                        <div className="small fw-normal fhir-subtle-text">HTI-5, US Core</div>
                      </th>
                      <td>
                        ONC-certified <strong>myAvatar, myEvolv, myUnity &amp; TheraOffice</strong>{' '}
                        with CareConnect FHIR R4 APIs (Patient, Practitioner, Bulk{' '}
                        <code>$export</code>, US Core v6.1.0+, SMART on FHIR).
                      </td>
                      <td className="fhir-comparison-highlight">
                        Upgrade to <strong>US Core v7/v8</strong> (USCDI v4/v5 SDOH &amp; goals),
                        tighten to <strong>SMART v2</strong> granular scopes, and re-verify in{' '}
                        <strong>Inferno Core</strong>.
                      </td>
                    </tr>
                    <tr>
                      <th scope="row" className="bg-light text-dark">
                        Electronic Prior Auth
                        <div className="small fw-normal fhir-subtle-text">
                          CMS-0057-F, BHIN 26-008, HTI-4
                        </div>
                      </th>
                      <td>
                        Closed-loop referral workflows (<strong>360X</strong>, CareConnect
                        Inbox/Referral Manager) and NCPDP e-prescribing.
                      </td>
                      <td className="fhir-comparison-highlight">
                        In-EHR <strong>CDS Hooks (CRD)</strong>, adaptive <strong>DTR</strong>{' '}
                        questionnaires, <strong>Da Vinci PAS</strong> <code>$submit</code> (72h/7d
                        SLAs), RTPB + SCRIPT v2023011, and pass{' '}
                        <strong>Inferno PAS Test Kit</strong>.
                      </td>
                    </tr>
                    <tr>
                      <th scope="row" className="bg-light text-dark">
                        CA Behavioral Health &amp; Payer APIs
                        <div className="small fw-normal fhir-subtle-text">
                          BHIN 26-008, BHIN 26-013
                        </div>
                      </th>
                      <td>
                        CareConnect Payer/Directory (<strong>PDex Plan-Net</strong>) endpoints and
                        real-time ADT / HIE event routing.
                      </td>
                      <td className="fhir-comparison-highlight">
                        5-year Payer-to-Payer Bulk FHIR, <strong>CARIN Blue Button</strong> claims
                        APIs, automated monthly BHP attribution rosters, and <strong>ASCMI</strong>{' '}
                        consent gating by Jan 1, 2027.
                      </td>
                    </tr>
                    <tr>
                      <th scope="row" className="bg-light text-dark">
                        SUD Privacy &amp; BH Data
                        <div className="small fw-normal fhir-subtle-text">
                          42 CFR Part 2, USCDI+ BH
                        </div>
                      </th>
                      <td>
                        Specialty behavioral health &amp; SUD workflows in myAvatar/myEvolv with
                        role-based access controls.
                      </td>
                      <td className="fhir-comparison-highlight">
                        Single broad TPO <code>Consent</code> enforcement, <strong>DS4P</strong>{' '}
                        security tags (<code>ETH</code>, <code>42CFRPart2</code>), SUD counseling
                        note isolation, and structured PHQ-9/GAD-7/crisis-plan profiles.
                      </td>
                    </tr>
                    <tr>
                      <th scope="row" className="bg-light text-dark">
                        National Exchange &amp; Post-Acute
                        <div className="small fw-normal fhir-subtle-text">TEFCA, PACIO</div>
                      </th>
                      <td>
                        Official <strong>TEFCA QHIN</strong> designation, founding{' '}
                        <strong>Carequality</strong> member, and <strong>myUnity</strong> post-acute
                        footprint.
                      </td>
                      <td className="fhir-comparison-highlight">
                        Shift from C-CDA dumps to <strong>TEFCA Facilitated FHIR</strong> (UDAP
                        dynamic registration + PurposeOfUse) and <strong>HL7 PACIO</strong>{' '}
                        Transitions of Care / PFE / ADI bundles.
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* ================================================================= */}
          {/* 3. WHAT INFERNO TESTING ENTAILS                                   */}
          {/* ================================================================= */}
          <div className="fhir-tldr-card mb-4">
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-2">
              <div>
                <span className="fhir-kicker-label" style={{ color: '#006b5e' }}>
                  3. What Inferno Testing Entails
                </span>
                <h2 className="h5 fw-bold fhir-navy-heading mb-0">
                  How the Government&apos;s Robot Tester Grades Your API
                </h2>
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
            <p className="small fhir-subtle-text mb-3">
              <strong>Inferno</strong> (built by ASTP/ONC &amp; MITRE) organizes compliance into
              official open-source test kits with hierarchical <strong>Test Suites</strong> and{' '}
              <strong>Test Groups</strong>:
            </p>
            <Row className="g-2">
              <Col xs={12} sm={6} lg={4}>
                <div className="p-3 bg-light border rounded-3 h-100 small">
                  <div className="fw-bold fhir-navy-heading mb-1">1. ONC (g)(10) API Test Kit</div>
                  <div className="fhir-subtle-text mb-1">
                    <code>onc-certification-g10-test-kit</code>
                  </div>
                  <ul className="fhir-tldr-list mb-0">
                    <li>Standalone &amp; EHR SMART App Launch (OAuth 2.0)</li>
                    <li>Single Patient API (US Core profiles &amp; search)</li>
                    <li>
                      Multi-Patient Bulk Data (<code>$export</code> NDJSON)
                    </li>
                  </ul>
                </div>
              </Col>
              <Col xs={12} sm={6} lg={4}>
                <div className="p-3 bg-light border rounded-3 h-100 small">
                  <div className="fw-bold fhir-navy-heading mb-1">
                    2. US Core Test Kit (v3.1.1–v8.0.0)
                  </div>
                  <div className="fhir-subtle-text mb-1">
                    <code>inferno-framework/us-core-test-kit</code>
                  </div>
                  <ul className="fhir-tldr-list mb-0">
                    <li>CapabilityStatement &amp; Profile Validation</li>
                    <li>Granular Search &amp; Reference Resolution</li>
                    <li>Must Support Elements &amp; Data Absent Reason</li>
                  </ul>
                </div>
              </Col>
              <Col xs={12} sm={6} lg={4}>
                <div className="p-3 bg-light border rounded-3 h-100 small">
                  <div className="fw-bold fhir-navy-heading mb-1">
                    3. Da Vinci PAS Test Kit (v2.0.1 / v2.2.1)
                  </div>
                  <div className="fhir-subtle-text mb-1">
                    <code>inferno-framework/davinci-pas-test-kit</code>
                  </div>
                  <ul className="fhir-tldr-list mb-0">
                    <li>
                      Approval &amp; Inquiry Workflows (<code>$submit</code>)
                    </li>
                    <li>Denial, Claim Update &amp; Cancellation Groups</li>
                    <li>Must Support &amp; X12 / Bundle Constraints</li>
                  </ul>
                </div>
              </Col>
            </Row>
          </div>

          {/* ================================================================= */}
          {/* 4. PM ROLE PLAYBOOKS & ACRONYM DECODER                            */}
          {/* ================================================================= */}
          <div className="fhir-tldr-card mb-4" role="region" aria-label="PM Role Playbooks">
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
              <div>
                <span className="fhir-kicker-label">4. For Product Managers (Zero-Jargon)</span>
                <h2 className="h5 fw-bold fhir-navy-heading mb-0">
                  Day-in-the-Life Playbook: Pick Your Product Area
                </h2>
              </div>
              <div
                className="d-flex flex-wrap gap-1"
                role="group"
                aria-label="Select PM role playbook"
              >
                {PM_PLAYBOOKS.map((pb) => (
                  <Button
                    key={pb.id}
                    type="button"
                    size="sm"
                    variant={selectedPlaybook === pb.id ? 'primary' : 'outline-secondary'}
                    aria-pressed={selectedPlaybook === pb.id}
                    onClick={() => setSelectedPlaybook(pb.id)}
                  >
                    {pb.label}
                  </Button>
                ))}
              </div>
            </div>

            <div className="fhir-tldr-grid mb-3">
              <div className="fhir-tldr-col">
                <div className="fhir-tldr-col-title">Today&apos;s User Friction</div>
                <p className="small text-dark mb-0">{activePlaybook.friction}</p>
              </div>
              <div className="fhir-tldr-col">
                <div className="fhir-tldr-col-title">What the Rules Change</div>
                <p className="small text-dark mb-0">{activePlaybook.change}</p>
              </div>
              <div className="fhir-tldr-col">
                <div className="fhir-tldr-col-title">Roadmap Must-Haves</div>
                <p className="small text-dark mb-0">{activePlaybook.roadmap}</p>
              </div>
            </div>

            <details className="fhir-details-toggle">
              <summary>
                <span>Jargon-to-English Acronym Decoder ({ACRONYM_DECODER.length} Terms)</span>
              </summary>
              <div className="fhir-details-body">
                <Row className="g-2">
                  {ACRONYM_DECODER.map((item) => (
                    <Col xs={12} md={6} lg={4} key={item.term}>
                      <div className="p-2 bg-light border rounded-3 h-100 small">
                        <div className="fw-bold fhir-navy-heading">{item.term}</div>
                        <div className="fhir-subtle-text">{item.meaning}</div>
                      </div>
                    </Col>
                  ))}
                </Row>
              </div>
            </details>
          </div>

          {/* ================================================================= */}
          {/* INTERACTIVE FILTER BAR & CLICKABLE REGULATION MATRIX              */}
          {/* ================================================================= */}
          <div
            className="fhir-filter-panel mb-4"
            role="region"
            aria-label="Filter Regulatory Requirements"
          >
            <Row className="g-3 align-items-end">
              <Col xs={12} md={7}>
                <Form.Label
                  htmlFor="fhir-radar-search"
                  className="fw-semibold small mb-1 text-dark"
                >
                  Search Across All Rules, Testing, Netsmart Readiness &amp; FHIR Operations
                </Form.Label>
                <Form.Control
                  id="fhir-radar-search"
                  type="search"
                  size="sm"
                  placeholder="e.g., member match, Inferno, Netsmart, Prior Auth, ASCMI, $submit, 360X..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </Col>
              <Col xs={12} md={3}>
                <Form.Label
                  htmlFor="fhir-urgency-select"
                  className="fw-semibold small mb-1 text-dark"
                >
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
                    setSelectedProduct('All Products');
                    setSelectedUrgency('all');
                    setOnlyOpenGaps(false);
                    setSearchQuery('');
                  }}
                >
                  Reset Filters
                </Button>
              </Col>
            </Row>

            <div className="mt-3" role="group" aria-label="Filter by Netsmart product">
              <div className="small fw-semibold fhir-subtle-text mb-2">Netsmart Product Line:</div>
              <div className="d-flex flex-wrap gap-2">
                {products.map((product) => {
                  const active = selectedProduct === product;
                  return (
                    <Button
                      key={product}
                      type="button"
                      size="sm"
                      variant={active ? 'dark' : 'outline-secondary'}
                      aria-pressed={active}
                      onClick={() => setSelectedProduct(product)}
                    >
                      {product}
                    </Button>
                  );
                })}
              </div>
            </div>

            <div className="mt-3" role="group" aria-label="Filter by market vertical">
              <div className="small fw-semibold fhir-subtle-text mb-2">
                Market Vertical / Persona:
              </div>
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
            <div className="d-flex align-items-center flex-wrap gap-2">
              <Button
                type="button"
                size="sm"
                variant={onlyOpenGaps ? 'dark' : 'outline-secondary'}
                aria-pressed={onlyOpenGaps}
                onClick={() => setOnlyOpenGaps((prev) => !prev)}
              >
                Open Gaps Only
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline-primary"
                onClick={handleCopyGapReport}
              >
                {gapReportCopied ? '✓ Gap Report Copied' : 'Copy Gap Report'}
              </Button>
              <Badge
                bg={totalGapStats.gaps === 0 ? 'success' : 'warning'}
                text={totalGapStats.gaps === 0 ? undefined : 'dark'}
                data-snapshot-mask
              >
                {totalGapStats.gaps} Open Test Gaps ({totalGapStats.done}/{totalGapStats.total}{' '}
                verified)
              </Badge>
            </div>
          </div>

          {rulesWithOpenGaps.length > 0 && (
            <details className="mb-3 p-3 bg-light border rounded-3">
              <summary className="fw-bold small fhir-navy-heading" style={{ cursor: 'pointer' }}>
                What Gaps Do We Have Left? ({rulesWithOpenGaps.length} rules with open checks —
                expand summary)
              </summary>
              <div className="mt-2 d-flex flex-column gap-2" data-snapshot-mask>
                {rulesWithOpenGaps.map(({ req, stats }) => (
                  <div key={req.id} className="small border-top pt-2">
                    <div className="d-flex justify-content-between align-items-center flex-wrap gap-1 mb-1">
                      <Link
                        to={`/projects/fhir-radar/${req.id}`}
                        className="fw-bold text-decoration-none"
                      >
                        {req.short_name} ({req.deadline_label})
                      </Link>
                      <Badge bg="warning" text="dark">
                        {stats.gaps} open
                      </Badge>
                    </div>
                    <ul className="mb-0 ps-3 fhir-subtle-text">
                      {stats.openItems.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </details>
          )}

          {filteredRequirements.length === 0 ? (
            <div className="fhir-filter-panel text-center py-4">
              <p className="mb-2 fw-semibold text-dark">
                No regulations match your active filters.
              </p>
              <Button
                size="sm"
                variant="primary"
                onClick={() => {
                  setSelectedPersona('All');
                  setSelectedProduct('All Products');
                  setSelectedUrgency('all');
                  setOnlyOpenGaps(false);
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
                      {req.netsmart_products?.length > 0 && (
                        <div className="d-flex flex-wrap gap-1 mb-2">
                          {req.netsmart_products.map((prod) => (
                            <span key={prod} className="fhir-code-chip">
                              {prod}
                            </span>
                          ))}
                        </div>
                      )}
                      {req.testability?.inferno_suite && (
                        <div className="small mb-2" style={{ color: '#006b5e' }} data-snapshot-mask>
                          <strong>Test Suite:</strong> {req.testability.inferno_suite}
                        </div>
                      )}
                      {(() => {
                        const stats = countRuleGaps(req, checkedTests, customGaps);
                        if (stats.total === 0) return null;
                        return (
                          <div className="mb-3" data-snapshot-mask>
                            <Badge
                              bg={stats.gaps === 0 ? 'success' : 'light'}
                              text="dark"
                              className="border"
                            >
                              {stats.gaps === 0
                                ? `✓ 0/${stats.total} test gaps`
                                : `${stats.gaps}/${stats.total} test gaps open`}
                            </Badge>
                          </div>
                        );
                      })()}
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
                                <div className="small fhir-subtle-text mt-1">
                                  {rel.published_at}
                                </div>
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
