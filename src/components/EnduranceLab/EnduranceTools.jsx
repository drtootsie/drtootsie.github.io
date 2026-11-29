import React, { useState } from 'react';
import { Card, Row, Col, Badge, Table, Form } from 'react-bootstrap';

function formatClock(totalSeconds) {
  const s = Math.max(0, Math.round(totalSeconds));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

/**
 * Interactive "What-If" ACWR Load Simulator
 * Lets Paul test tomorrow's run distance and zero-drop shoe choice against the 0.80–1.30 safe corridor.
 */
export const AcwrWhatIfSimulator = ({ simInputs }) => {
  const shoes = simInputs?.shoes?.length
    ? simInputs.shoes
    : [
        { name: 'Whitin Barefoot', multiplier: 1.0, role: 'Primary' },
        { name: 'Vibram V-Run', multiplier: 1.15, role: 'Secondary' },
        { name: 'Vibram Thin', multiplier: 1.25, role: 'Rotation' },
      ];

  const [plannedMiles, setPlannedMiles] = useState(3.0);
  const [selectedShoe, setSelectedShoe] = useState(simInputs?.primary_shoe || shoes[0].name);
  const [horizon, setHorizon] = useState('tomorrow'); // 'tomorrow' | 'deload_3d'

  const activeShoeObj = shoes.find((s) => s.name === selectedShoe) || shoes[0];
  const baseAcute = Number(simInputs?.acute_stress_7d || 30.5);
  const chronic = Math.max(8, Number(simInputs?.chronic_weekly_stress || 19.7));
  const currentAcwr = Number(simInputs?.acwr_weighted || (baseAcute / chronic));

  // Rolling 7d window simulation:
  // Tomorrow drops ~1/7 of current acute load before adding the planned run;
  // After 3 easy deload days drops ~3/7 of current spike load before adding the planned run.
  const decayFactor = horizon === 'deload_3d' ? 4 / 7 : 6 / 7;
  const addedStress = Number(plannedMiles) * Number(activeShoeObj.multiplier || 1.0);
  const projectedAcute = Math.max(0, baseAcute * decayFactor + addedStress);
  const projectedChronic = Math.max(8, (chronic * 3 + projectedAcute) / 4);
  const projectedAcwr = Number((projectedAcute / projectedChronic).toFixed(2));
  const delta = Number((projectedAcwr - currentAcwr).toFixed(2));

  let statusMeta = {
    label: 'Safe Zone (0.80–1.30)',
    badgeBg: 'success',
    textColor: '#146c43',
    advice: 'Green corridor — safe aerobic remodeling for zero-drop Achilles tendons.',
  };
  if (projectedAcwr > 1.5) {
    statusMeta = {
      label: 'High Spike (> 1.50)',
      badgeBg: 'danger',
      textColor: '#bb2d3b',
      advice: 'Overload zone — shorten run, shift to Whitin Barefoot, or swap to easy Peloton Z1/Z2.',
    };
  } else if (projectedAcwr > 1.3) {
    statusMeta = {
      label: 'Watch Band (1.31–1.50)',
      badgeBg: 'warning',
      textColor: '#92400e',
      advice: 'Elevated tendon stress — keep strictly easy <140 bpm and complete 15/leg heel drops.',
    };
  } else if (projectedAcwr < 0.8) {
    statusMeta = {
      label: 'Underloaded (< 0.80)',
      badgeBg: 'secondary',
      textColor: '#495057',
      advice: 'Light tissue stimulus — safe during post-race deload, then gradually rebuild volume.',
    };
  }

  // Exact max miles to hit 1.30 ceiling under current horizon & shoe
  const maxStressFor130 = Math.max(0, 1.3 * chronic - baseAcute * decayFactor);
  const maxSafeMiles = Number((maxStressFor130 / Math.max(0.5, activeShoeObj.multiplier)).toFixed(1));

  return (
    <Card className="shadow-sm border-0 mb-3">
      <Card.Header className="bg-dark text-white d-flex flex-wrap justify-content-between align-items-center gap-2 py-2 px-3">
        <span className="fw-bold small">🎛️ Interactive &ldquo;What-If&rdquo; ACWR Load Simulator</span>
        <Badge bg="light" text="dark">Target: 0.80–1.30</Badge>
      </Card.Header>
      <Card.Body className="p-3">
        <Row className="g-3 align-items-center">
          <Col md={7}>
            <div className="mb-3">
              <div className="d-flex justify-content-between align-items-center mb-1">
                <Form.Label htmlFor="acwr-miles-slider" className="fw-semibold small mb-0">
                  Planned Run Distance: <strong className="text-primary">{plannedMiles.toFixed(1)} mi</strong>
                </Form.Label>
                <div className="d-flex gap-1">
                  {[0, 3, 5, 8].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      className={`month-pill-btn ${plannedMiles === preset ? 'is-selected' : ''}`}
                      onClick={() => setPlannedMiles(preset)}
                    >
                      {preset === 0 ? 'Rest' : `${preset} mi`}
                    </button>
                  ))}
                </div>
              </div>
              <Form.Range
                id="acwr-miles-slider"
                min={0}
                max={12}
                step={0.5}
                value={plannedMiles}
                onChange={(e) => setPlannedMiles(parseFloat(e.target.value))}
              />
            </div>

            <div className="mb-3">
              <div className="small fw-semibold mb-1">Zero-Drop Shoe Selection (Tendon Multiplier)</div>
              <div className="d-flex flex-wrap gap-2" role="group" aria-label="Choose footwear for simulation">
                {shoes.map((shoe) => (
                  <button
                    key={shoe.name}
                    type="button"
                    className={`month-pill-btn ${selectedShoe === shoe.name ? 'is-selected' : ''}`}
                    onClick={() => setSelectedShoe(shoe.name)}
                    aria-pressed={selectedShoe === shoe.name}
                  >
                    {shoe.name} ({Number(shoe.multiplier).toFixed(2)}x)
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="small fw-semibold mb-1">Simulation Horizon</div>
              <div className="d-flex flex-wrap gap-2" role="group" aria-label="Simulation horizon">
                <button
                  type="button"
                  className={`month-pill-btn ${horizon === 'tomorrow' ? 'is-selected' : ''}`}
                  onClick={() => setHorizon('tomorrow')}
                  aria-pressed={horizon === 'tomorrow'}
                >
                  Tomorrow (1-Day Roll)
                </button>
                <button
                  type="button"
                  className={`month-pill-btn ${horizon === 'deload_3d' ? 'is-selected' : ''}`}
                  onClick={() => setHorizon('deload_3d')}
                  aria-pressed={horizon === 'deload_3d'}
                >
                  After 3 Easy Deload Days
                </button>
              </div>
            </div>
          </Col>

          <Col md={5}>
            <div className="p-3 bg-light rounded-3 border h-100">
              <div className="d-flex justify-content-between align-items-center mb-1">
                <span className="text-muted small fw-semibold text-uppercase">Projected ACWR</span>
                <Badge bg={statusMeta.badgeBg} text={statusMeta.badgeBg === 'warning' ? 'dark' : 'white'}>
                  {statusMeta.label}
                </Badge>
              </div>
              <div className="display-5 fw-bold my-1" style={{ color: statusMeta.textColor }}>
                {projectedAcwr.toFixed(2)}
              </div>
              <div className="small text-muted mb-2">
                vs Current <strong>{currentAcwr.toFixed(2)}</strong> ({delta <= 0 ? `${delta.toFixed(2)}` : `+${delta.toFixed(2)}`})
                {' '}• +{addedStress.toFixed(1)} weighted stress
              </div>
              <div className="small mb-2">{statusMeta.advice}</div>
              <div className="small bg-white border rounded-2 p-2">
                <strong>Safe Cap ({activeShoeObj.name}):</strong>{' '}
                {maxSafeMiles > 0
                  ? `Up to ${maxSafeMiles} mi stays ≤ 1.30 ACWR`
                  : 'Rest or easy Z1/Z2 Peloton spin keeps recovery on track'}
              </div>
            </div>
          </Col>
        </Row>
      </Card.Body>
    </Card>
  );
};

/**
 * Compact 12-week heatmap for embedding inside the Wide 2x1 "No Zero Days" Metro Live Tile.
 */
export const CompactTileHeatmap = ({ days = [] }) => {
  if (!days || days.length === 0) return null;
  return (
    <div className="tile-mini-heatmap" aria-hidden="true">
      {days.map((d) => (
        <span key={d.date} className={`tile-mini-heatmap-cell lvl-${d.level || 0}`} />
      ))}
    </div>
  );
};

/**
 * Interactive 12-Week "No Zero Days" Consistency Heatmap with Tap-to-Inspect Day Readout.
 */
export const ConsistencyHeatmap = ({ heatmap }) => {
  const days = heatmap?.days || [];
  const defaultIdx = (() => {
    for (let i = days.length - 1; i >= 0; i -= 1) {
      if (days[i].level > 0) return i;
    }
    return Math.max(0, days.length - 1);
  })();
  const [selectedIdx, setSelectedIdx] = useState(defaultIdx);

  if (days.length === 0) return null;
  const activeDay = days[Math.min(selectedIdx, days.length - 1)];

  return (
    <Card className="shadow-sm border-0 mb-3">
      <Card.Header className="bg-dark text-white d-flex flex-wrap justify-content-between align-items-center gap-2 py-2 px-3">
        <span className="fw-bold small">🔥 &ldquo;No Zero Days&rdquo; 12-Week Consistency Heatmap</span>
        <div className="d-flex flex-wrap gap-2">
          <Badge bg="success">{heatmap.current_streak_days}d Active Streak</Badge>
          <Badge bg="light" text="dark">{heatmap.active_days}/{heatmap.window_days} Days ({heatmap.active_pct}%)</Badge>
        </div>
      </Card.Header>
      <Card.Body className="p-3">
        <div className="d-flex flex-column flex-md-row gap-3 align-items-start justify-content-between">
          <div className="w-100">
            <div className="full-heatmap-grid" role="group" aria-label="12-week daily training consistency grid">
              {days.map((d, idx) => (
                <button
                  key={d.date}
                  type="button"
                  className={`full-heatmap-btn lvl-${d.level} ${idx === selectedIdx ? 'is-selected' : ''}`}
                  onClick={() => setSelectedIdx(idx)}
                  aria-label={`${d.date}: ${d.miles > 0 ? `${d.miles} miles` : d.armor_done ? 'Tendon Armor' : 'Rest day'}`}
                  aria-pressed={idx === selectedIdx}
                  title={`${d.short_date} (${d.weekday}): ${d.miles > 0 ? `${d.miles} mi` : d.armor_done ? 'Tendon Armor' : 'Rest'}`}
                />
              ))}
            </div>
            <div className="d-flex flex-wrap align-items-center gap-2 small text-muted mt-2">
              <span>Rest</span>
              <span className="d-inline-block rounded-1 border" style={{ width: 12, height: 12, background: '#e2e8f0' }} />
              <span className="d-inline-block rounded-1" style={{ width: 12, height: 12, background: '#93c5fd' }} />
              <span className="d-inline-block rounded-1" style={{ width: 12, height: 12, background: '#3b82f6' }} />
              <span className="d-inline-block rounded-1" style={{ width: 12, height: 12, background: '#16a34a' }} />
              <span className="d-inline-block rounded-1" style={{ width: 12, height: 12, background: '#14532d' }} />
              <span>Big / Dual Session</span>
            </div>
          </div>

          {activeDay && (
            <div className="p-3 bg-light rounded-3 border w-100" style={{ maxWidth: '300px' }} data-snapshot-mask>
              <div className="fw-bold text-primary small text-uppercase mb-1">
                {activeDay.weekday} • {activeDay.date}
              </div>
              <div className="small mb-1">
                <strong>Run:</strong> {activeDay.run_miles} mi • <strong>Bike:</strong> {activeDay.cycle_miles} mi
              </div>
              <div className="small mb-2">
                <strong>Sessions:</strong> {activeDay.sessions} •{' '}
                <strong>Tendon Armor:</strong> {activeDay.armor_done ? 'Completed ✅' : 'Not logged'}
              </div>
              <div className="small text-muted">
                Longest 12-week streak: <strong>{heatmap.longest_streak_days} days</strong>
              </div>
            </div>
          )}
        </div>
      </Card.Body>
    </Card>
  );
};

/**
 * 80/20 Aerobic vs. Anaerobic Load & HR Zone Balance + Downhill Tendon Stress Panel
 */
export const TrainingBalancePanel = ({ trainingBalance }) => {
  const [rangeKey, setRangeKey] = useState('30d');
  if (!trainingBalance || !trainingBalance.windows) return null;

  const win = trainingBalance.windows[rangeKey] || trainingBalance.windows['30d'];
  const dhColor =
    trainingBalance.downhill_risk === 'high'
      ? 'danger'
      : trainingBalance.downhill_risk === 'moderate'
        ? 'warning'
        : 'success';

  return (
    <Card className="shadow-sm border-0 mb-3">
      <Card.Header className="bg-dark text-white d-flex flex-wrap justify-content-between align-items-center gap-2 py-2 px-3">
        <span className="fw-bold small">⚖️ 80/20 Aerobic vs. Anaerobic Balance &amp; Downhill Stress</span>
        <div className="d-flex gap-1" role="group" aria-label="Select training balance time range">
          {['30d', '90d', 'ytd'].map((key) => (
            <button
              key={key}
              type="button"
              className={`month-pill-btn ${rangeKey === key ? 'is-selected' : ''}`}
              onClick={() => setRangeKey(key)}
              aria-pressed={rangeKey === key}
            >
              {key.toUpperCase()}
            </button>
          ))}
        </div>
      </Card.Header>
      <Card.Body className="p-3">
        <Row className="g-3">
          <Col md={7}>
            <div className="d-flex justify-content-between align-items-center mb-1">
              <span className="fw-semibold small">HR Intensity Polarization ({rangeKey.toUpperCase()})</span>
              <Badge
                bg={win.status_level === 'on_track' ? 'success' : win.status_level === 'watch' ? 'warning' : 'danger'}
                text={win.status_level === 'watch' ? 'dark' : 'white'}
              >
                {win.polarized_status}
              </Badge>
            </div>
            <div className="modality-mix-bar mb-2" style={{ height: '16px' }} role="img" aria-label={`Easy ${win.easy_pct} percent, Moderate ${win.moderate_pct} percent, Hard ${win.hard_pct} percent`}>
              {win.easy_pct > 0 && <div style={{ width: `${win.easy_pct}%`, backgroundColor: '#146c43' }} title={`Easy Z1/Z2: ${win.easy_pct}%`} />}
              {win.moderate_pct > 0 && <div style={{ width: `${win.moderate_pct}%`, backgroundColor: '#b45309' }} title={`Moderate Grey Zone: ${win.moderate_pct}%`} />}
              {win.hard_pct > 0 && <div style={{ width: `${win.hard_pct}%`, backgroundColor: '#bb2d3b' }} title={`Hard Z4+: ${win.hard_pct}%`} />}
            </div>
            <div className="d-flex flex-wrap gap-3 small mb-3">
              <span><strong style={{ color: '#146c43' }}>Easy Z1/Z2 (&le;145):</strong> {win.easy_pct}% ({win.easy_sessions})</span>
              <span><strong style={{ color: '#92400e' }}>Moderate (146–157):</strong> {win.moderate_pct}% ({win.moderate_sessions})</span>
              <span><strong style={{ color: '#bb2d3b' }}>Hard (&ge;158 / High TE):</strong> {win.hard_pct}% ({win.hard_sessions})</span>
            </div>

            <div className="p-2 bg-light rounded-2 border small">
              <div className="d-flex justify-content-between mb-1">
                <span className="fw-semibold">Garmin Training Effect Split (Aerobic vs Anaerobic)</span>
                <strong>{win.aerobic_share_pct}% Aerobic</strong>
              </div>
              <div className="progress" style={{ height: '10px' }}>
                <div
                  className="progress-bar bg-primary"
                  role="progressbar"
                  aria-label="Aerobic Training Effect share"
                  aria-valuenow={Math.round(win.aerobic_share_pct)}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  style={{ width: `${win.aerobic_share_pct}%` }}
                />
                <div
                  className="progress-bar bg-danger"
                  role="progressbar"
                  aria-label="Anaerobic Training Effect share"
                  aria-valuenow={Math.round(Math.max(0, 100 - win.aerobic_share_pct))}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  style={{ width: `${Math.max(0, 100 - win.aerobic_share_pct)}%` }}
                />
              </div>
              <div className="d-flex justify-content-between text-muted mt-1">
                <span>Aerobic TE: <strong>{win.aerobic_te_total}</strong></span>
                <span>Anaerobic TE: <strong>{win.anaerobic_te_total}</strong></span>
                <span>Avg HR: <strong>{win.avg_hr ? `${win.avg_hr} bpm` : '—'}</strong></span>
              </div>
            </div>
          </Col>

          <Col md={5}>
            <div className="p-3 bg-light rounded-3 border h-100">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <span className="fw-bold small text-uppercase text-muted">Downhill Tendon Stress</span>
                <Badge bg={dhColor} text={dhColor === 'warning' ? 'dark' : 'white'}>
                  {trainingBalance.downhill_label}
                </Badge>
              </div>
              <div className="h4 fw-bold text-primary mb-1">{trainingBalance.downhill_72h_m} m</div>
              <div className="small text-muted mb-2">Elevation loss over last 72h (eccentric Achilles load)</div>
              <div className="small">
                <div><strong>Last 7 Days:</strong> {trainingBalance.downhill_7d_m} m descent</div>
                <div><strong>{rangeKey.toUpperCase()} Window:</strong> {win.downhill_m} m across {win.sessions} sessions</div>
              </div>
            </div>
          </Col>
        </Row>
      </Card.Body>
    </Card>
  );
};

/**
 * Interactive Sub-2:00 Half Marathon Pace & Split Planner + Race Readiness Projection
 */
export const HalfMarathonPlanner = ({ raceProjection }) => {
  const [targetSec, setTargetSec] = useState(7199); // 1:59:59
  const [strategy, setStrategy] = useState('negative'); // 'even' | 'negative'

  const distance = 13.1094;
  const avgPaceSec = targetSec / distance;

  // Build mile-by-mile pacing curve
  const checkpoints = [1, 3, 5, 6.55, 8, 10, 12, 13.11];
  const splits = [];
  let elapsed = 0;
  let prevMile = 0;

  for (const mile of checkpoints) {
    const segDist = mile - prevMile;
    let paceSec = avgPaceSec;
    if (strategy === 'negative') {
      if (mile <= 3) paceSec = avgPaceSec + 11;
      else if (mile <= 6.55) paceSec = avgPaceSec + 5;
      else if (mile <= 10) paceSec = avgPaceSec - 4;
      else paceSec = avgPaceSec - 12;
    }
    elapsed += segDist * paceSec;
    splits.push({
      mile: mile === 6.55 ? '6.55 (Half)' : mile === 13.11 ? '13.1 (Finish)' : `Mile ${mile}`,
      pace: `${formatClock(paceSec)} /mi`,
      elapsed: formatClock(mile === 13.11 ? targetSec : elapsed),
      cue:
        mile <= 3
          ? 'Controlled Z2 start — bank tendon freshness'
          : mile <= 6.55
            ? 'Settle into rhythmic minimalist cadence'
            : mile <= 10
              ? 'Hold goal rhythm; take Celiac-safe gel/hydration'
              : 'Strong aerobic finish; open stride last 5K',
    });
    prevMile = mile;
  }

  return (
    <Card className="shadow-sm border-0 mb-3">
      <Card.Header className="bg-dark text-white d-flex flex-wrap justify-content-between align-items-center gap-2 py-2 px-3">
        <span className="fw-bold small">🏁 Sub-2:00 Half Marathon Pace &amp; Split Planner</span>
        {raceProjection && (
          <Badge bg="success">HM Shape: {raceProjection.hm_shape_pct}%</Badge>
        )}
      </Card.Header>
      <Card.Body className="p-3">
        {raceProjection && (
          <Row className="g-2 mb-3">
            <Col xs={6} md={3}>
              <div className="p-2 bg-light rounded-2 border h-100">
                <div className="small text-muted">Current Projection</div>
                <div className="h5 fw-bold text-primary mb-0">{raceProjection.projected_time_str}</div>
                <div className="small text-muted">{raceProjection.projected_pace_str}</div>
              </div>
            </Col>
            <Col xs={6} md={3}>
              <div className="p-2 bg-light rounded-2 border h-100">
                <div className="small text-muted">Spring 2027 Goal</div>
                <div className="h5 fw-bold text-success mb-0">{raceProjection.goal_time_str}</div>
                <div className="small text-muted">{raceProjection.goal_pace_str}</div>
              </div>
            </Col>
            <Col xs={6} md={3}>
              <div className="p-2 bg-light rounded-2 border h-100">
                <div className="small text-muted">5K Speed Ceiling</div>
                <div className="h5 fw-bold text-dark mb-0">{raceProjection.fastest_5k_pace_str}</div>
                <div className="small text-muted">VO2 {raceProjection.vo2_max} • EF {raceProjection.ef_current}</div>
              </div>
            </Col>
            <Col xs={6} md={3}>
              <div className="p-2 bg-light rounded-2 border h-100">
                <div className="small text-muted">HM Shape Readiness</div>
                <div className="h5 fw-bold text-primary mb-1">{raceProjection.hm_shape_pct}%</div>
                <div className="progress" style={{ height: '7px' }}>
                  <div
                    className="progress-bar bg-success"
                    role="progressbar"
                    aria-label="Half Marathon shape readiness"
                    aria-valuenow={Math.min(100, Math.round(raceProjection.hm_shape_pct || 0))}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    style={{ width: `${Math.min(100, raceProjection.hm_shape_pct || 0)}%` }}
                  />
                </div>
              </div>
            </Col>
          </Row>
        )}

        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <div className="d-flex flex-wrap gap-1" role="group" aria-label="Select Half Marathon target finish time">
            {[
              { label: '1:55:00', sec: 6900 },
              { label: '1:59:59 (Goal)', sec: 7199 },
              { label: '2:05:00', sec: 7500 },
              { label: '2:10:00', sec: 7800 },
            ].map((opt) => (
              <button
                key={opt.sec}
                type="button"
                className={`month-pill-btn ${targetSec === opt.sec ? 'is-selected' : ''}`}
                onClick={() => setTargetSec(opt.sec)}
                aria-pressed={targetSec === opt.sec}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="d-flex gap-1" role="group" aria-label="Select race pacing strategy">
            <button
              type="button"
              className={`month-pill-btn ${strategy === 'negative' ? 'is-selected' : ''}`}
              onClick={() => setStrategy('negative')}
              aria-pressed={strategy === 'negative'}
            >
              Negative Split
            </button>
            <button
              type="button"
              className={`month-pill-btn ${strategy === 'even' ? 'is-selected' : ''}`}
              onClick={() => setStrategy('even')}
              aria-pressed={strategy === 'even'}
            >
              Even Splits
            </button>
          </div>
        </div>

        <Table responsive hover size="sm" className="mb-0 align-middle small">
          <thead className="bg-light">
            <tr>
              <th>Checkpoint</th>
              <th>Target Pace</th>
              <th>Elapsed Clock</th>
              <th className="d-none d-sm-table-cell">Execution Cue</th>
            </tr>
          </thead>
          <tbody>
            {splits.map((s) => (
              <tr key={s.mile}>
                <td className="fw-semibold text-primary">{s.mile}</td>
                <td className="fw-bold">{s.pace}</td>
                <td>{s.elapsed}</td>
                <td className="d-none d-sm-table-cell text-muted">{s.cue}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Card.Body>
    </Card>
  );
};

/**
 * Auto-Extracted PR & Milestone Trophy Shelf (Metro Tile Grid)
 */
export const PrTrophyShelf = ({ trophies = [] }) => {
  if (!trophies || trophies.length === 0) return null;
  return (
    <Card className="shadow-sm border-0 mb-3">
      <Card.Header className="bg-dark text-white d-flex justify-content-between align-items-center py-2 px-3">
        <span className="fw-bold small">🏆 2026 PR &amp; Milestone Trophy Shelf</span>
        <Badge bg="light" text="dark">{trophies.length} Highlights</Badge>
      </Card.Header>
      <Card.Body className="p-3">
        <Row className="g-2">
          {trophies.map((t) => (
            <Col xs={6} md={4} key={t.id}>
              <div className={`trophy-tile accent-${t.accent || 'cobalt'}`}>
                <div className="tile-kicker">{t.category}</div>
                <div className="tile-kpi-sm my-1">{t.value}</div>
                <div className="fw-bold small">{t.title}</div>
                <div className="small" style={{ color: 'rgba(255,255,255,0.92)' }}>{t.subvalue}</div>
                <div className="mt-1" style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.9)' }}>{t.detail}</div>
              </div>
            </Col>
          ))}
        </Row>
      </Card.Body>
    </Card>
  );
};
