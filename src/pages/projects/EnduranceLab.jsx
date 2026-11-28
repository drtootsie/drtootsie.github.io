import React, { useState } from 'react';
import { Container, Row, Col, Card, Table, Badge, ProgressBar, Tabs, Tab, Alert, Button } from 'react-bootstrap';
import fitnessData from '../../data/fitness_stats.json';

const STATUS_VARIANT = {
  on_track: 'success',
  watch: 'warning',
  at_risk: 'danger',
  success: 'success',
  warning: 'warning',
  danger: 'danger',
};

const STATUS_DOT_COLOR = {
  on_track: '#198754',
  watch: '#f59e0b',
  at_risk: '#dc3545',
};

const SEVERITY_META = {
  high: { bg: 'danger', border: 'border-danger', label: 'HIGH', text: 'white' },
  medium: { bg: 'warning', border: 'border-warning', label: 'WATCH', text: 'dark' },
  low: { bg: 'info', border: 'border-info', label: 'INFO', text: 'dark' },
};

const PILLAR_SHORT_LABELS = {
  vo2_max: 'VO2',
  aerobic_ef: 'EF',
  decoupling: 'Drift',
  tendon_acwr: 'ACWR',
  weekly_volume: 'Vol',
  tendon_armor: 'Armor',
  hard_leg_sep: '48h Sep',
};

const shortPillarValue = (pillar) => {
  const val = String(pillar.current || '');
  if (pillar.id === 'vo2_max') return val.replace(' ml/kg/min', '');
  if (pillar.id === 'tendon_acwr') return val.replace(' ratio', '');
  if (pillar.id === 'weekly_volume') return val.replace(' (7d)', '');
  if (pillar.id === 'tendon_armor') return val.split(' ')[0];
  if (pillar.id === 'hard_leg_sep') return pillar.status === 'on_track' ? 'Clear' : 'Conflict';
  return val;
};

const EnduranceLab = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [viewMode, setViewMode] = useState('simple'); // 'simple' (default) | 'deep'
  const [selectedPillarId, setSelectedPillarId] = useState(null);
  const [expandedRisks, setExpandedRisks] = useState({});
  const [showProtocols, setShowProtocols] = useState(false);

  const { scorecard, goal_tracking, roadmap_2027, shoe_rotation, benchmarks, recent_activities } = fitnessData;

  const activeGoal = goal_tracking?.active_goal || {};
  const pillars = goal_tracking?.pillars || [];
  const risks = goal_tracking?.risks || [];
  const verdictVariant = STATUS_VARIANT[goal_tracking?.status_level] || 'info';
  const highRiskCount = goal_tracking?.risk_counts?.high || 0;
  const totalRiskCount = goal_tracking?.risk_counts?.total ?? risks.length;
  const onTrackCount = goal_tracking?.pillar_counts?.on_track ?? 0;
  const totalPillars = goal_tracking?.pillar_counts?.total ?? pillars.length;

  const selectedPillar = pillars.find((p) => p.id === selectedPillarId) || null;
  const isSimple = viewMode === 'simple';

  const toggleRisk = (id) => {
    setExpandedRisks((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <Container className="py-3 py-md-4 px-0 px-md-2">
      {/* Compact Header + Simple/Deep Toggle */}
      <Row className="mb-3 align-items-center g-2">
        <Col xs={12} md={7}>
          <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
            {goal_tracking?.overall_status && (
              <Badge
                bg={verdictVariant}
                text={verdictVariant === 'warning' || verdictVariant === 'info' ? 'dark' : 'white'}
                className="px-2 py-1"
              >
                {goal_tracking.overall_status}
              </Badge>
            )}
            <span className="text-muted small">
              Synced {fitnessData.exported_at ? new Date(fitnessData.exported_at).toLocaleDateString() : 'Active'}
            </span>
          </div>
          <h1 className="display-5 fw-bold text-primary mb-0">Endurance Lab 👟</h1>
        </Col>
        <Col xs={12} md={5} className="d-flex flex-wrap align-items-center justify-content-md-end gap-2">
          <div className="view-mode-toggle" role="group" aria-label="View density toggle">
            <button
              type="button"
              className={isSimple ? 'active' : ''}
              onClick={() => setViewMode('simple')}
            >
              At-a-Glance
            </button>
            <button
              type="button"
              className={!isSimple ? 'active' : ''}
              onClick={() => setViewMode('deep')}
            >
              Full Telemetry
            </button>
          </div>
        </Col>
      </Row>

      {/* Primary Telemetry Scorecard (2x2 on mobile) */}
      <Row className="g-2 g-md-3 mb-3">
        <Col xs={6} lg={3}>
          <Card className="h-100 shadow-sm border-0 border-top border-4 border-primary">
            <Card.Body className="p-2 p-md-3 text-center">
              <div className="text-muted fw-semibold text-uppercase" style={{ fontSize: '0.7rem' }}>VO2 Max</div>
              <div className="display-6 fw-bold text-primary my-1">{scorecard?.vo2_max || 45.1}</div>
              <div className="text-success fw-medium" style={{ fontSize: '0.75rem' }}>
                RHR {scorecard?.resting_heart_rate_bpm || 63} bpm
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col xs={6} lg={3}>
          <Card className="h-100 shadow-sm border-0 border-top border-4 border-success">
            <Card.Body className="p-2 p-md-3 text-center">
              <div className="text-muted fw-semibold text-uppercase" style={{ fontSize: '0.7rem' }}>Aerobic EF</div>
              <div className="display-6 fw-bold text-success my-1">{scorecard?.aerobic_efficiency_factor || 1.01}</div>
              <div className="text-muted fw-medium" style={{ fontSize: '0.75rem' }}>
                {scorecard?.ef_trend_4wk || '+2.4%'} (4 wk)
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col xs={6} lg={3}>
          <Card className="h-100 shadow-sm border-0 border-top border-4 border-warning">
            <Card.Body className="p-2 p-md-3 text-center">
              <div className="text-muted fw-semibold text-uppercase" style={{ fontSize: '0.7rem' }}>2026 Miles</div>
              <div className="display-6 fw-bold text-dark my-1">{scorecard?.logged_run_miles_2026 || 95.7}</div>
              <div className="text-muted fw-medium" style={{ fontSize: '0.75rem' }}>
                {scorecard?.total_runs_2026 || 23} runs
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col xs={6} lg={3}>
          <Card className="h-100 shadow-sm border-0 border-top border-4 border-danger">
            <Card.Body className="p-2 p-md-3 text-center">
              <div className="text-muted fw-semibold text-uppercase" style={{ fontSize: '0.7rem' }}>Tendon Armor</div>
              <div className="display-6 fw-bold text-danger my-1">{scorecard?.tendon_armor_streak_days || 9}d</div>
              <div className="text-muted fw-medium" style={{ fontSize: '0.75rem' }}>
                {scorecard?.tendon_armor_reps_per_leg || 15}/leg daily
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Swipeable Mobile Tabs */}
      <Tabs
        activeKey={activeTab}
        onSelect={(k) => setActiveTab(k)}
        id="endurance-lab-tabs"
        className="mb-3 nav-pills"
      >
        {/* Tab 1: Overview (Simple Default vs Deep Toggle) */}
        <Tab eventKey="overview" title="🎯 Overview">
          {goal_tracking && (
            <Card className="shadow-sm border-0 mb-3">
              <Card.Header className="bg-dark text-white d-flex flex-wrap justify-content-between align-items-center gap-2 py-2 px-3">
                <span className="fw-bold small">
                  {activeGoal.goal_time || 'Sub-2:00:00'} Half Marathon ({activeGoal.goal_pace || '9:09 /mi'})
                </span>
                <Badge bg="success">{activeGoal.days_remaining ?? 140}d to Race</Badge>
              </Card.Header>
              <Card.Body className="p-3">
                {/* Block Progress Row */}
                <div className="d-flex justify-content-between align-items-baseline flex-wrap gap-1 mb-1">
                  <div className="fw-semibold small text-dark">
                    Week {activeGoal.current_week} of {activeGoal.total_weeks} • {activeGoal.target_date}
                  </div>
                  <div className="small text-muted">
                    7d: <strong>{activeGoal.actual_7d_miles} mi</strong> / {activeGoal.weekly_target_miles} mi plan
                  </div>
                </div>
                <ProgressBar style={{ height: '8px' }} className="mb-3">
                  <ProgressBar
                    now={activeGoal.block_progress_pct}
                    variant="primary"
                    aria-label={`Training block progress: week ${activeGoal.current_week} of ${activeGoal.total_weeks}`}
                  />
                </ProgressBar>

                {/* Pillars: Compact Chips in Simple Mode, Full Cards in Deep Mode */}
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <span className="fw-bold text-uppercase text-muted" style={{ fontSize: '0.72rem' }}>
                    Readiness ({onTrackCount}/{totalPillars} On Track)
                  </span>
                  {isSimple && (
                    <span className="text-muted" style={{ fontSize: '0.72rem' }}>Tap chip for details</span>
                  )}
                </div>

                {isSimple ? (
                  <>
                    <div className="d-flex flex-wrap gap-2">
                      {pillars.map((p) => {
                        const dotColor = STATUS_DOT_COLOR[p.status] || '#6c757d';
                        const isSelected = selectedPillarId === p.id;
                        return (
                          <button
                            key={p.id}
                            type="button"
                            className={`status-chip-btn ${isSelected ? 'is-selected' : ''}`}
                            onClick={() => setSelectedPillarId(isSelected ? null : p.id)}
                          >
                            <span className="status-dot" style={{ backgroundColor: dotColor }} />
                            <span className="text-muted fw-normal">{PILLAR_SHORT_LABELS[p.id] || p.label}</span>
                            <span>{shortPillarValue(p)}</span>
                          </button>
                        );
                      })}
                    </div>
                    {selectedPillar && (
                      <div className="mt-3 p-2 px-3 bg-light rounded-3 border small">
                        <div className="d-flex justify-content-between align-items-center gap-2 mb-1">
                          <strong className="text-dark">{selectedPillar.label}</strong>
                          <Badge
                            bg={STATUS_VARIANT[selectedPillar.status] || 'secondary'}
                            text={selectedPillar.status === 'watch' ? 'dark' : 'white'}
                          >
                            {selectedPillar.status_label}
                          </Badge>
                        </div>
                        <div className="text-muted">
                          <strong>{selectedPillar.current}</strong> vs Target {selectedPillar.target} — {selectedPillar.detail}
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <Row className="g-2 g-md-3">
                    {pillars.map((p) => {
                      const variant = STATUS_VARIANT[p.status] || 'secondary';
                      return (
                        <Col md={6} key={p.id}>
                          <div className="p-3 bg-light rounded-3 h-100 border">
                            <div className="d-flex justify-content-between align-items-start gap-2 mb-1">
                              <span className="fw-bold text-dark small">{p.label}</span>
                              <Badge bg={variant} text={variant === 'warning' ? 'dark' : 'white'}>
                                {p.status_label}
                              </Badge>
                            </div>
                            <div className="d-flex justify-content-between small mb-1">
                              <span className="fw-semibold text-primary">{p.current}</span>
                              <span className="text-muted">Target: {p.target}</span>
                            </div>
                            <ProgressBar style={{ height: '6px' }} className="mb-2">
                              <ProgressBar
                                now={p.progress_pct}
                                variant={variant}
                                aria-label={`${p.label} readiness progress`}
                              />
                            </ProgressBar>
                            <div className="text-muted" style={{ fontSize: '0.8rem' }}>{p.detail}</div>
                          </div>
                        </Col>
                      );
                    })}
                  </Row>
                )}
              </Card.Body>
            </Card>
          )}

          {/* Risk Guardrails: 1-Line Expandable Headlines in Simple Mode, Full Cards in Deep Mode */}
          {goal_tracking && (
            <Card className="shadow-sm border-0 mb-3">
              <Card.Header className="bg-dark text-white d-flex justify-content-between align-items-center py-2 px-3">
                <span className="fw-bold small">🛡️ Guardrails &amp; Risks</span>
                <Badge
                  bg={highRiskCount > 0 ? 'danger' : (totalRiskCount > 0 ? 'warning' : 'success')}
                  text={highRiskCount === 0 && totalRiskCount > 0 ? 'dark' : 'white'}
                >
                  {totalRiskCount === 0 ? 'All Clear' : `${totalRiskCount} Active`}
                </Badge>
              </Card.Header>
              <Card.Body className="p-3">
                {risks.length === 0 ? (
                  <Alert variant="success" className="mb-0 py-2 small">
                    <strong>All Green:</strong> Zero active load or durability flags.
                  </Alert>
                ) : isSimple ? (
                  <div className="d-flex flex-column gap-2">
                    {risks.map((risk) => {
                      const meta = SEVERITY_META[risk.severity] || SEVERITY_META.low;
                      const isOpen = Boolean(expandedRisks[risk.id]);
                      return (
                        <button
                          key={risk.id}
                          type="button"
                          className={`risk-row-btn ${meta.border}`}
                          onClick={() => toggleRisk(risk.id)}
                          aria-expanded={isOpen}
                        >
                          <div className="d-flex justify-content-between align-items-center gap-2">
                            <div className="d-flex align-items-center gap-2 min-w-0">
                              <Badge bg={meta.bg} text={meta.text} className="flex-shrink-0">
                                {meta.label}
                              </Badge>
                              <span className="fw-semibold text-dark small">{risk.title}</span>
                            </div>
                            <span className="text-muted small flex-shrink-0">{isOpen ? '▴' : '▾'}</span>
                          </div>
                          {isOpen && (
                            <div className="mt-2 pt-2 border-top small">
                              <div className="text-secondary mb-1">
                                <strong>Signal:</strong> {risk.metric}
                              </div>
                              <div className="text-dark">
                                <strong>Action:</strong> {risk.mitigation}
                              </div>
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <Row className="g-3">
                    {risks.map((risk) => {
                      const meta = SEVERITY_META[risk.severity] || SEVERITY_META.low;
                      return (
                        <Col md={6} key={risk.id}>
                          <Card className={`h-100 border-0 border-start border-4 ${meta.border} bg-light`}>
                            <Card.Body className="p-3">
                              <div className="d-flex justify-content-between align-items-center gap-2 mb-1">
                                <Badge bg={meta.bg} text={meta.text}>{meta.label}</Badge>
                                <span className="text-muted small fw-semibold">{risk.category}</span>
                              </div>
                              <div className="fw-bold text-dark mb-1">{risk.title}</div>
                              <div className="small text-secondary mb-2">
                                <strong>Signal:</strong> {risk.metric}
                              </div>
                              <div className="small text-dark">
                                <strong>Action:</strong> {risk.mitigation}
                              </div>
                            </Card.Body>
                          </Card>
                        </Col>
                      );
                    })}
                  </Row>
                )}
              </Card.Body>
            </Card>
          )}
        </Tab>

        {/* Tab 2: 2027 Race Roadmap (Mobile Cards + Desktop Table) */}
        <Tab eventKey="roadmap" title="🗺️ Roadmap">
          {/* Mobile Cards */}
          <div className="d-md-none d-flex flex-column gap-2">
            {roadmap_2027?.map((m, idx) => (
              <Card key={idx} className={`shadow-sm border-0 ${idx === 0 ? 'border-start border-4 border-success' : ''}`}>
                <Card.Body className="p-3">
                  <div className="d-flex justify-content-between align-items-start gap-2 mb-1">
                    <div>
                      <div className="fw-bold text-primary">{m.event}</div>
                      <div className="small text-muted">{m.target_date}</div>
                    </div>
                    <Badge bg="dark" className="px-2 py-1">{m.goal_time}</Badge>
                  </div>
                  <div className="d-flex flex-wrap gap-2 small mt-2">
                    <span className="text-success fw-semibold">{m.goal_pace}</span>
                    {m.target_vo2 && <span className="text-muted">• VO2 {m.target_vo2}+</span>}
                    <span className="badge bg-light text-dark border">{m.footwear}</span>
                  </div>
                  {!isSimple && m.strategy && (
                    <div className="small text-muted mt-2 pt-2 border-top">{m.strategy}</div>
                  )}
                </Card.Body>
              </Card>
            ))}
          </div>

          {/* Desktop Table */}
          <Card className="d-none d-md-block shadow-sm border-0">
            <Card.Header className="bg-dark text-white d-flex justify-content-between align-items-center">
              <span className="fw-bold">2027 Macrocycle Race Roadmap</span>
              <Badge bg="success">Next: {roadmap_2027?.[0]?.target_date || 'April 17, 2027'}</Badge>
            </Card.Header>
            <Card.Body className="p-0">
              <Table responsive hover className="mb-0 align-middle">
                <thead className="bg-light">
                  <tr>
                    <th className="ps-4">Target Date</th>
                    <th>Event</th>
                    <th>Goal Time</th>
                    <th>Pace</th>
                    <th>VO2</th>
                    <th>Footwear</th>
                    <th className="pe-4">Execution</th>
                  </tr>
                </thead>
                <tbody>
                  {roadmap_2027?.map((m, idx) => (
                    <tr key={idx} className={idx === 0 ? 'table-success bg-opacity-25' : ''}>
                      <td className="ps-4 fw-bold text-nowrap">{m.target_date}</td>
                      <td>
                        <span className="fw-semibold text-primary">{m.event}</span>
                        {m.status && (
                          <Badge bg={idx === 0 ? 'primary' : 'secondary'} className="ms-2">
                            {m.status}
                          </Badge>
                        )}
                      </td>
                      <td><Badge bg="dark" className="px-2">{m.goal_time}</Badge></td>
                      <td className="fw-medium text-success text-nowrap">{m.goal_pace}</td>
                      <td className="fw-medium">{m.target_vo2 ? `${m.target_vo2}+` : '—'}</td>
                      <td><span className="badge bg-light text-dark border">{m.footwear}</span></td>
                      <td className="pe-4 text-muted small">{m.strategy}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        </Tab>

        {/* Tab 3: Minimalist Shoe Rotation */}
        <Tab eventKey="shoes" title="👟 Shoes">
          <Row className="g-2 g-md-3">
            {shoe_rotation?.map((shoe, idx) => (
              <Col xs={12} md={4} key={idx}>
                <Card className="h-100 shadow-sm border-0">
                  <Card.Header className="bg-light d-flex justify-content-between align-items-center py-2 px-3">
                    <span className="fw-bold small">{shoe.name}</span>
                    <Badge bg={shoe.role.includes('Primary') ? 'primary' : 'secondary'}>{shoe.role}</Badge>
                  </Card.Header>
                  <Card.Body className="p-3">
                    <div className="d-flex justify-content-between small text-muted mb-1">
                      <span>{shoe.miles} / {shoe.max_miles} mi</span>
                      <strong>{shoe.wear_pct}%</strong>
                    </div>
                    <ProgressBar style={{ height: '8px' }}>
                      <ProgressBar
                        now={shoe.wear_pct}
                        variant={shoe.wear_pct > 80 ? 'danger' : (shoe.wear_pct > 50 ? 'warning' : 'success')}
                        aria-label={`${shoe.name} wear progress (${shoe.wear_pct}%)`}
                      />
                    </ProgressBar>
                    <div className="d-flex justify-content-between small text-muted mt-2">
                      <span>Tendon: <strong>{shoe.tendon_multiplier}x</strong></span>
                      <span className="text-success fw-bold">{shoe.status}</span>
                    </div>
                    {!isSimple && shoe.notes && (
                      <div className="small text-secondary mt-2 pt-2 border-top">{shoe.notes}</div>
                    )}
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        </Tab>

        {/* Tab 4: Decoupling Benchmarks (Mobile Cards + Collapsible Protocol) */}
        <Tab eventKey="benchmarks" title="🔬 Benchmarks">
          {/* Mobile Cards */}
          <div className="d-md-none d-flex flex-column gap-2 mb-3">
            {benchmarks?.map((b, idx) => (
              <Card key={idx} className="shadow-sm border-0">
                <Card.Body className="p-3">
                  <div className="d-flex justify-content-between align-items-start gap-2 mb-1">
                    <div>
                      <div className="fw-bold text-primary small">{b.title}</div>
                      <div className="text-muted" style={{ fontSize: '0.78rem' }}>{b.date}</div>
                    </div>
                    <Badge
                      bg={b.decoupling_pct < 5.0 ? 'success' : (b.decoupling_pct <= 8.0 ? 'warning' : 'danger')}
                      text={b.decoupling_pct >= 5.0 && b.decoupling_pct <= 8.0 ? 'dark' : 'white'}
                    >
                      {b.decoupling_pct}% drift
                    </Badge>
                  </div>
                  <div className="d-flex flex-wrap gap-2 small mt-1">
                    <span>{b.distance_miles} mi @ {b.pace}</span>
                    {b.avg_hr && <span className="text-muted">• {b.avg_hr} bpm</span>}
                    <span className="fw-bold">• {b.grade}</span>
                  </div>
                  {!isSimple && b.notes && (
                    <div className="text-muted small mt-2 pt-2 border-top">{b.notes}</div>
                  )}
                </Card.Body>
              </Card>
            ))}
          </div>

          {/* Desktop Table */}
          <Card className="d-none d-md-block shadow-sm border-0 mb-3">
            <Card.Header className="bg-dark text-white">
              <span className="fw-bold">Aerobic Decoupling (Pa:HR) &amp; Baseline Tests</span>
            </Card.Header>
            <Card.Body className="p-0">
              <Table responsive hover className="mb-0 align-middle">
                <thead className="bg-light">
                  <tr>
                    <th className="ps-4">Date</th>
                    <th>Test Name</th>
                    <th>Volume / Pace</th>
                    <th>Avg HR</th>
                    <th>Decoupling</th>
                    <th>Grade</th>
                    <th className="pe-4">Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {benchmarks?.map((b, idx) => (
                    <tr key={idx}>
                      <td className="ps-4 fw-bold text-nowrap">{b.date}</td>
                      <td className="fw-semibold text-primary">{b.title}</td>
                      <td className="text-nowrap">{b.distance_miles} mi @ {b.pace}</td>
                      <td>{b.avg_hr ? `${b.avg_hr} bpm` : '—'}</td>
                      <td>
                        <Badge
                          bg={b.decoupling_pct < 5.0 ? 'success' : (b.decoupling_pct <= 8.0 ? 'warning' : 'danger')}
                          text={b.decoupling_pct >= 5.0 && b.decoupling_pct <= 8.0 ? 'dark' : 'white'}
                        >
                          {b.decoupling_pct}%
                        </Badge>
                      </td>
                      <td><span className="fw-bold">{b.grade}</span></td>
                      <td className="pe-4 text-muted small">{b.notes}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Card.Body>
          </Card>

          {/* Collapsible Protocol Reference */}
          <Card className="bg-light border-0 shadow-sm">
            <Card.Body className="p-3">
              <div className="d-flex justify-content-between align-items-center">
                <span className="fw-bold text-primary small">Physiological Protocol Standards</span>
                <Button
                  variant="link"
                  size="sm"
                  className="p-0 text-decoration-none fw-semibold"
                  onClick={() => setShowProtocols((prev) => !prev)}
                >
                  {showProtocols ? 'Hide ▴' : 'Show reference ▾'}
                </Button>
              </div>
              {showProtocols && (
                <Row className="g-2 text-muted small mt-2 pt-2 border-top">
                  <Col md={6}>
                    <p className="mb-1"><strong>Efficiency Factor (EF):</strong> <code>Speed / Avg HR</code>. Tracks aerobic output per heartbeat.</p>
                    <p className="mb-0"><strong>Decoupling:</strong> Target &lt; 5.0% over 45–60 min steady runs.</p>
                  </Col>
                  <Col md={6}>
                    <p className="mb-1"><strong>48h Hard-Leg Separation:</strong> Keeps hard Peloton rides off the day before key runs.</p>
                    <p className="mb-0"><strong>Dual-Option Runs:</strong> Outdoor GPS distance paired with indoor time @ 1.0–1.5% incline.</p>
                  </Col>
                </Row>
              )}
            </Card.Body>
          </Card>
        </Tab>

        {/* Tab 5: Recent Activities (Mobile Cards + Desktop Table) */}
        <Tab eventKey="activities" title="📋 Log">
          {/* Mobile Cards */}
          <div className="d-md-none d-flex flex-column gap-2">
            {recent_activities?.map((act, idx) => (
              <Card key={idx} className="shadow-sm border-0">
                <Card.Body className="p-3">
                  <div className="d-flex justify-content-between align-items-start gap-2 mb-1">
                    <div className="fw-semibold text-primary small">{act.title}</div>
                    <Badge bg="secondary" className="flex-shrink-0">{act.sport}</Badge>
                  </div>
                  <div className="d-flex flex-wrap gap-2 small text-muted">
                    <span>{act.date}</span>
                    {act.distance_miles && <span>• <strong>{act.distance_miles} mi</strong></span>}
                    <span>• {act.duration}</span>
                    {act.avg_hr && <span>• {act.avg_hr} bpm</span>}
                  </div>
                </Card.Body>
              </Card>
            ))}
          </div>

          {/* Desktop Table */}
          <Card className="d-none d-md-block shadow-sm border-0">
            <Card.Header className="bg-dark text-white d-flex justify-content-between align-items-center">
              <span className="fw-bold">Recent Training Sessions</span>
              <Badge bg="secondary">{recent_activities?.length || 0} Logged</Badge>
            </Card.Header>
            <Card.Body className="p-0">
              <Table responsive hover className="mb-0 align-middle">
                <thead className="bg-light">
                  <tr>
                    <th className="ps-4">Date</th>
                    <th>Activity</th>
                    <th>Sport</th>
                    <th>Distance</th>
                    <th>Duration</th>
                    <th>Avg HR</th>
                    <th className="pe-4">Focus</th>
                  </tr>
                </thead>
                <tbody>
                  {recent_activities?.map((act, idx) => (
                    <tr key={idx}>
                      <td className="ps-4 text-nowrap fw-medium">{act.date}</td>
                      <td className="fw-semibold text-primary">{act.title}</td>
                      <td><Badge bg="secondary">{act.sport}</Badge></td>
                      <td>{act.distance_miles ? `${act.distance_miles} mi` : '—'}</td>
                      <td>{act.duration}</td>
                      <td>{act.avg_hr ? `${act.avg_hr} bpm` : '—'}</td>
                      <td className="pe-4 text-muted small">{act.notes}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        </Tab>
      </Tabs>
    </Container>
  );
};

export default EnduranceLab;
