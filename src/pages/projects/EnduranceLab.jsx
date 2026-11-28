import React, { useState } from 'react';
import { Container, Row, Col, Card, Table, Badge, ProgressBar, Tabs, Tab, Alert } from 'react-bootstrap';
import fitnessData from '../../data/fitness_stats.json';

const STATUS_VARIANT = {
  on_track: 'success',
  watch: 'warning',
  at_risk: 'danger',
  success: 'success',
  warning: 'warning',
  danger: 'danger',
};

const SEVERITY_META = {
  high: { bg: 'danger', border: 'border-danger', label: 'HIGH RISK' },
  medium: { bg: 'warning', border: 'border-warning', label: 'WATCH', text: 'dark' },
  low: { bg: 'info', border: 'border-info', label: 'INFO', text: 'dark' },
};

const EnduranceLab = () => {
  const [activeTab, setActiveTab] = useState('roadmap');
  const { scorecard, goal_tracking, roadmap_2027, shoe_rotation, benchmarks, recent_activities, athlete } = fitnessData;

  const activeGoal = goal_tracking?.active_goal || {};
  const pillars = goal_tracking?.pillars || [];
  const risks = goal_tracking?.risks || [];
  const verdictVariant = STATUS_VARIANT[goal_tracking?.status_level] || 'info';
  const highRiskCount = goal_tracking?.risk_counts?.high || 0;
  const totalRiskCount = goal_tracking?.risk_counts?.total ?? risks.length;
  const onTrackCount = goal_tracking?.pillar_counts?.on_track ?? 0;
  const totalPillars = goal_tracking?.pillar_counts?.total ?? pillars.length;

  return (
    <Container className="py-5">
      {/* Header Banner */}
      <Row className="mb-4 align-items-center">
        <Col md={8}>
          <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
            <Badge bg="success" className="px-2 py-1">Quantified Self</Badge>
            <Badge bg="dark" className="px-2 py-1 border border-secondary">Minimalist Athletics</Badge>
            {goal_tracking?.overall_status && (
              <Badge
                bg={verdictVariant}
                text={verdictVariant === 'warning' ? 'dark' : 'white'}
                className="px-2 py-1"
              >
                {goal_tracking.overall_status}
              </Badge>
            )}
          </div>
          <h1 className="display-4 fw-bold text-primary">Endurance & Telemetry Lab 👟</h1>
          <p className="lead text-muted mb-0">
            {athlete?.philosophy || 'Zero-Drop Minimalist Running & Hybrid Cycling Engine'}
          </p>
        </Col>
        <Col md={4} className="text-md-end mt-3 mt-md-0">
          <Badge bg="info" text="dark" className="p-2 px-3 fs-6 shadow-sm mb-2 d-inline-block text-wrap">
            {scorecard?.current_status || 'Spring 2027 Half Marathon Base'}
          </Badge>
          <div className="text-muted small">
            Last Synced: {fitnessData.exported_at ? new Date(fitnessData.exported_at).toLocaleDateString() : 'Active'}
          </div>
        </Col>
      </Row>

      {/* Primary Telemetry Scorecard */}
      <Row className="g-3 mb-4">
        <Col xs={6} lg={3}>
          <Card className="h-100 shadow-sm border-0 border-top border-4 border-primary">
            <Card.Body className="p-3 text-center">
              <div className="text-muted small fw-semibold text-uppercase">Current VO2 Max</div>
              <div className="display-6 fw-bold text-primary my-1">{scorecard?.vo2_max || 45.1}</div>
              <div className="text-success small fw-medium">ml/kg/min • RHR {scorecard?.resting_heart_rate_bpm || 63} bpm</div>
            </Card.Body>
          </Card>
        </Col>

        <Col xs={6} lg={3}>
          <Card className="h-100 shadow-sm border-0 border-top border-4 border-success">
            <Card.Body className="p-3 text-center">
              <div className="text-muted small fw-semibold text-uppercase">Aerobic Efficiency (EF)</div>
              <div className="display-6 fw-bold text-success my-1">{scorecard?.aerobic_efficiency_factor || 1.01}</div>
              <div className="text-muted small fw-medium">{scorecard?.ef_trend_4wk || '+2.4%'} 4-wk trend</div>
            </Card.Body>
          </Card>
        </Col>

        <Col xs={6} lg={3}>
          <Card className="h-100 shadow-sm border-0 border-top border-4 border-warning">
            <Card.Body className="p-3 text-center">
              <div className="text-muted small fw-semibold text-uppercase">2026 Run Mileage</div>
              <div className="display-6 fw-bold text-dark my-1">{scorecard?.logged_run_miles_2026 || 95.7}</div>
              <div className="text-muted small fw-medium">
                {scorecard?.total_runs_2026 || 23} runs • {scorecard?.outdoor_cycling_base_miles || '~9,200 mi'} bike
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col xs={6} lg={3}>
          <Card className="h-100 shadow-sm border-0 border-top border-4 border-danger">
            <Card.Body className="p-3 text-center">
              <div className="text-muted small fw-semibold text-uppercase">Tendon Armor Streak</div>
              <div className="display-6 fw-bold text-danger my-1">{scorecard?.tendon_armor_streak_days || 9}d</div>
              <div className="text-muted small fw-medium">{scorecard?.tendon_armor_reps_per_leg || 15} heel drops/leg daily</div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* At-a-Glance On-Track & Risk Strip */}
      {goal_tracking && (
        <Alert variant={verdictVariant} className="shadow-sm border-0 mb-4 d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2">
          <div>
            <div className="fw-bold fs-6">
              🎯 Training Goal Status: {goal_tracking.overall_status}
            </div>
            <div className="small mb-0">{goal_tracking.summary}</div>
          </div>
          <div className="d-flex flex-wrap gap-2 flex-shrink-0">
            <Badge bg="dark" className="px-2 py-2">
              {onTrackCount}/{totalPillars} Pillars On Track
            </Badge>
            <Badge bg={highRiskCount > 0 ? 'danger' : (totalRiskCount > 0 ? 'warning' : 'success')} text={highRiskCount === 0 && totalRiskCount > 0 ? 'dark' : 'white'} className="px-2 py-2">
              {totalRiskCount === 0 ? '0 Active Risks' : `${totalRiskCount} Risk${totalRiskCount === 1 ? '' : 's'} (${highRiskCount} High)`}
            </Badge>
          </div>
        </Alert>
      )}

      {/* Tabs Section */}
      <Tabs activeKey={activeTab} onSelect={(k) => setActiveTab(k)} id="endurance-lab-tabs" className="mb-4 nav-pills">
        {/* Tab 1: Training Goals, On-Track Check & Risk Radar */}
        <Tab eventKey="roadmap" title="🎯 Goals, Track & Risks">
          {/* Active Goal Hero Card */}
          {goal_tracking && (
            <Card className="shadow-sm border-0 mb-4">
              <Card.Header className="bg-dark text-white d-flex flex-wrap justify-content-between align-items-center gap-2">
                <span className="fw-bold">Active Block: {activeGoal.name || 'Spring 2027 Half Marathon'}</span>
                <div className="d-flex gap-2">
                  <Badge bg="primary">{activeGoal.goal_time || 'Sub-2:00:00'} ({activeGoal.goal_pace || '9:09 /mi'})</Badge>
                  <Badge bg="success">{activeGoal.days_remaining ?? 140}d to Race</Badge>
                </div>
              </Card.Header>
              <Card.Body>
                <Row className="g-3 align-items-center mb-3">
                  <Col md={7}>
                    <div className="small text-muted text-uppercase fw-semibold">Current Phase</div>
                    <div className="fw-bold text-dark">{activeGoal.week_label}</div>
                    <div className="small text-muted mt-1">
                      Target Race: <strong>{activeGoal.target_date}</strong> • Primary Shoe: <strong>{activeGoal.primary_shoe}</strong>
                    </div>
                  </Col>
                  <Col md={5}>
                    <div className="d-flex justify-content-between small text-muted mb-1">
                      <span>Block Progress (Week {activeGoal.current_week} of {activeGoal.total_weeks})</span>
                      <strong>{activeGoal.block_progress_pct}%</strong>
                    </div>
                    <ProgressBar now={activeGoal.block_progress_pct} variant="primary" style={{ height: '10px' }} />
                    <div className="d-flex justify-content-between small text-muted mt-2">
                      <span>7-Day Volume: <strong>{activeGoal.actual_7d_miles} mi</strong></span>
                      <span>Wk {activeGoal.current_week} Plan: <strong>{activeGoal.weekly_target_miles} mi</strong></span>
                    </div>
                  </Col>
                </Row>

                {/* Pillar Readiness Grid */}
                <h6 className="fw-bold text-uppercase text-muted small mb-3 border-top pt-3">
                  On-Track Readiness Pillars ({onTrackCount}/{totalPillars} On Track)
                </h6>
                <Row className="g-3">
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
                          <ProgressBar now={p.progress_pct} variant={variant} style={{ height: '6px' }} className="mb-2" />
                          <div className="text-muted" style={{ fontSize: '0.8rem' }}>{p.detail}</div>
                        </div>
                      </Col>
                    );
                  })}
                </Row>
              </Card.Body>
            </Card>
          )}

          {/* Active Risk Radar */}
          {goal_tracking && (
            <Card className="shadow-sm border-0 mb-4">
              <Card.Header className="bg-dark text-white d-flex justify-content-between align-items-center">
                <span className="fw-bold">🛡️ Training Risk Radar & Guardrails</span>
                <Badge bg={highRiskCount > 0 ? 'danger' : (totalRiskCount > 0 ? 'warning' : 'success')} text={highRiskCount === 0 && totalRiskCount > 0 ? 'dark' : 'white'}>
                  {totalRiskCount === 0 ? 'All Clear' : `${totalRiskCount} Active`}
                </Badge>
              </Card.Header>
              <Card.Body>
                {risks.length === 0 ? (
                  <Alert variant="success" className="mb-0">
                    <strong>All Green:</strong> Zero active injury, load, or aerobic durability risks detected.
                  </Alert>
                ) : (
                  <Row className="g-3">
                    {risks.map((risk) => {
                      const meta = SEVERITY_META[risk.severity] || SEVERITY_META.low;
                      return (
                        <Col md={6} key={risk.id}>
                          <Card className={`h-100 border-0 border-start border-4 ${meta.border} bg-light`}>
                            <Card.Body className="p-3">
                              <div className="d-flex justify-content-between align-items-center gap-2 mb-1">
                                <Badge bg={meta.bg} text={meta.text || 'white'}>{meta.label}</Badge>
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

          {/* 2027 Macrocycle Roadmap */}
          <Card className="shadow-sm border-0">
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
                    <th>Target Pace</th>
                    <th>Target VO2</th>
                    <th>Footwear</th>
                    <th className="pe-4">Strategic Execution</th>
                  </tr>
                </thead>
                <tbody>
                  {roadmap_2027?.map((m, idx) => (
                    <tr key={idx} className={idx === 0 ? 'table-success bg-opacity-25' : ''}>
                      <td className="ps-4 fw-bold">{m.target_date}</td>
                      <td>
                        <span className="fw-semibold text-primary">{m.event}</span>
                        {m.status && (
                          <Badge bg={idx === 0 ? 'primary' : 'secondary'} className="ms-2">
                            {m.status}
                          </Badge>
                        )}
                      </td>
                      <td><Badge bg="dark" className="fs-6 px-2">{m.goal_time}</Badge></td>
                      <td className="fw-medium text-success">{m.goal_pace}</td>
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

        {/* Tab 2: Minimalist Shoe Rotation */}
        <Tab eventKey="shoes" title="👟 Minimalist Shoe Rotation">
          <Row className="g-3">
            {shoe_rotation?.map((shoe, idx) => (
              <Col md={4} key={idx}>
                <Card className="h-100 shadow-sm border-0">
                  <Card.Header className="bg-light d-flex justify-content-between align-items-center">
                    <span className="fw-bold">{shoe.name}</span>
                    <Badge bg={shoe.role.includes('Primary') ? 'primary' : 'secondary'}>{shoe.role}</Badge>
                  </Card.Header>
                  <Card.Body>
                    <div className="mb-2">
                      <div className="d-flex justify-content-between small text-muted mb-1">
                        <span>Odometer</span>
                        <span><strong>{shoe.miles}</strong> / {shoe.max_miles} mi ({shoe.wear_pct}%)</span>
                      </div>
                      <ProgressBar
                        now={shoe.wear_pct}
                        variant={shoe.wear_pct > 80 ? 'danger' : (shoe.wear_pct > 50 ? 'warning' : 'success')}
                        style={{ height: '8px' }}
                      />
                    </div>
                    <div className="small text-muted mt-3">
                      <div><strong>Model:</strong> {shoe.model}</div>
                      <div><strong>Tendon Multiplier:</strong> {shoe.tendon_multiplier}x load</div>
                      <div><strong>Status:</strong> <span className="text-success fw-bold">{shoe.status}</span></div>
                      {shoe.notes && <div className="mt-2 text-secondary">{shoe.notes}</div>}
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        </Tab>

        {/* Tab 3: Decoupling Benchmarks */}
        <Tab eventKey="benchmarks" title="🔬 Cardiac Decoupling & Benchmarks">
          <Card className="shadow-sm border-0 mb-4">
            <Card.Header className="bg-dark text-white">
              <span className="fw-bold">Aerobic Decoupling (Pa:HR) & Baseline Tests</span>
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
                    <th className="pe-4">Telemetry Notes</th>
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

          <Card className="bg-light border-0 shadow-sm">
            <Card.Body className="p-4">
              <h5 className="fw-bold text-primary mb-2">Physiological Protocol Standards</h5>
              <Row className="g-3 text-muted small">
                <Col md={6}>
                  <p className="mb-1"><strong>• Efficiency Factor (EF):</strong> <code>Speed (m/min) / Average Heart Rate (bpm)</code>. Tracks cardiac output efficiency per heartbeat without pace distortion.</p>
                  <p className="mb-0"><strong>• Aerobic Decoupling:</strong> Target is &lt; 5.0% over 45–60 min steady running to confirm robust capillary density before advancing race volume.</p>
                </Col>
                <Col md={6}>
                  <p className="mb-1"><strong>• 48-Hour Hard-Leg Separation:</strong> Strict rule separating high-intensity Peloton rides from running quality sessions.</p>
                  <p className="mb-0"><strong>• Dual-Option Training:</strong> Paired outdoor GPS distance with indoor treadmill duration at 1.0–1.5% incline to avoid accelerometer drift.</p>
                </Col>
              </Row>
            </Card.Body>
          </Card>
        </Tab>

        {/* Tab 4: Recent Activities */}
        <Tab eventKey="activities" title="📋 Recent Training Ledger">
          <Card className="shadow-sm border-0">
            <Card.Header className="bg-dark text-white d-flex justify-content-between align-items-center">
              <span className="fw-bold">Sanitized Quantified-Self Activities (Zero GPS / Private Exclusions)</span>
              <Badge bg="secondary">{recent_activities?.length || 0} Sessions Logged</Badge>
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
