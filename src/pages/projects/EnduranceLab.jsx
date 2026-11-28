import React, { useState } from 'react';
import { Container, Row, Col, Card, Table, Badge, ProgressBar, Tabs, Tab, Button } from 'react-bootstrap';
import fitnessData from '../../data/fitness_stats.json';

const EnduranceLab = () => {
  const [activeTab, setActiveTab] = useState('roadmap');
  const { scorecard, roadmap_2027, shoe_rotation, benchmarks, recent_activities, athlete } = fitnessData;

  return (
    <Container className="py-5">
      {/* Header Banner */}
      <Row className="mb-4 align-items-center">
        <Col md={8}>
          <div className="d-flex align-items-center gap-2 mb-2">
            <Badge bg="success" className="px-2 py-1">Quantified Self</Badge>
            <Badge bg="dark" className="px-2 py-1 border border-secondary">Minimalist Athletics</Badge>
          </div>
          <h1 className="display-4 fw-bold text-primary">Endurance & Telemetry Lab 👟</h1>
          <p className="lead text-muted mb-0">
            {athlete?.philosophy || 'Zero-Drop Minimalist Running & Hybrid Cycling Engine'}
          </p>
        </Col>
        <Col md={4} className="text-md-end mt-3 mt-md-0">
          <Badge bg="info" text="dark" className="p-2 px-3 fs-6 shadow-sm mb-2 d-inline-block">
            {scorecard?.current_status || 'Spring 2027 Half Marathon Base'}
          </Badge>
          <div className="text-muted small">
            Exported: {fitnessData.exported_at ? new Date(fitnessData.exported_at).toLocaleDateString() : 'Active'}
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
              <div className="text-success small fw-medium">ml/kg/min • Aerobic Engine</div>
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
              <div className="text-muted small fw-medium">{scorecard?.total_runs_2026 || 23} runs • ~9.2k mi bike base</div>
            </Card.Body>
          </Card>
        </Col>

        <Col xs={6} lg={3}>
          <Card className="h-100 shadow-sm border-0 border-top border-4 border-danger">
            <Card.Body className="p-3 text-center">
              <div className="text-muted small fw-semibold text-uppercase">Tendon Armor Streak</div>
              <div className="display-6 fw-bold text-danger my-1">{scorecard?.tendon_armor_streak_days || 10}d</div>
              <div className="text-muted small fw-medium">{scorecard?.tendon_armor_reps_per_leg || 15} heel drops/leg daily</div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Tabs Section */}
      <Tabs activeKey={activeTab} onSelect={(k) => setActiveTab(k)} id="endurance-lab-tabs" className="mb-4 nav-pills">
        {/* Tab 1: 2027 Macrocycle Roadmap */}
        <Tab eventKey="roadmap" title="🎯 2027 Race Roadmap">
          <Card className="shadow-sm border-0">
            <Card.Header className="bg-dark text-white d-flex justify-content-between align-items-center">
              <span className="fw-bold">Age-25 Health Reversion: 2027 Macrocycle Milestones</span>
              <Badge bg="success">Next: April 17, 2027</Badge>
            </Card.Header>
            <Card.Body className="p-0">
              <Table responsive hover className="mb-0 align-middle">
                <thead className="bg-light">
                  <tr>
                    <th className="ps-4">Target Date</th>
                    <th>Event</th>
                    <th>Goal Time</th>
                    <th>Target Pace</th>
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
                        {idx === 0 && <Badge bg="primary" className="ms-2">Primary Goal</Badge>}
                      </td>
                      <td><Badge bg="dark" className="fs-6 px-2">{m.goal_time}</Badge></td>
                      <td className="fw-medium text-success">{m.goal_pace}</td>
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
                      <div className="mt-2 text-secondary">{shoe.notes}</div>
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
              <span className="fw-bold">Aerobic Decoupling (Pa:HR) & Treadmill Baseline Tests</span>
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
                      <td className="ps-4 fw-bold">{b.date}</td>
                      <td className="fw-semibold text-primary">{b.title}</td>
                      <td>{b.distance_miles} mi @ {b.pace}</td>
                      <td>{b.avg_hr} bpm</td>
                      <td>
                        <Badge bg={b.decoupling_pct < 5.0 ? 'success' : 'warning'} text={b.decoupling_pct < 5.0 ? 'white' : 'dark'}>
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
