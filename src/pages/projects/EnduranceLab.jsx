import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Container, Row, Col, Card, Table, Badge, Alert, Button } from 'react-bootstrap';
import fitnessData from '../../data/fitness_stats.json';
import { useMetroPreferences, useLiveTileCycle } from '../../context/MetroThemeContext';
import {
  AtRiskTrendChart,
  SpeedTrendChart,
  MonthlyStackedBarChart,
  MiniAcwrSparkline,
  FitnessFormChart,
  MODALITY_COLORS,
} from '../../components/EnduranceLab/EnduranceCharts';
import {
  AcwrWhatIfSimulator,
  ConsistencyHeatmap,
  CompactTileHeatmap,
  TrainingBalancePanel,
  HalfMarathonPlanner,
  PrTrophyShelf,
  WeeklyComplianceStrip,
  TreadmillPaceConverter,
  CeliacFuelingPlanner,
  HybridCyclingGuardrail,
} from '../../components/EnduranceLab/EnduranceTools';
import '../../components/EnduranceLab/MetroTiles.css';

const STATUS_VARIANT = {
  on_track: 'success',
  watch: 'warning',
  at_risk: 'danger',
  success: 'success',
  warning: 'warning',
  danger: 'danger',
};

const STATUS_DOT_COLOR = {
  on_track: '#146c43',
  watch: '#b45309',
  at_risk: '#bb2d3b',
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

const MODALITY_LEGEND = [
  { id: 'outdoor_run', label: 'Outdoor Run', color: MODALITY_COLORS.outdoor_run },
  { id: 'treadmill_run', label: 'Treadmill Run', color: MODALITY_COLORS.treadmill_run },
  { id: 'peloton', label: 'Peloton', color: MODALITY_COLORS.peloton },
  { id: 'outdoor_cycle', label: 'Outdoor Cycle', color: MODALITY_COLORS.outdoor_cycle },
];

const APP_VIEWS = [
  { id: 'mission', label: "Today's Mission", headerBg: '#005a9e', icon: '🎯' },
  { id: 'at_risk', label: 'At-Risk & Simulator', headerBg: '#a4262c', icon: '🛡️' },
  { id: 'trends', label: 'Trends & Tracker', headerBg: '#4b2078', icon: '📈' },
  { id: 'race', label: 'Race & Split Planner', headerBg: '#006b5e', icon: '🏁' },
  { id: 'engine', label: '80/20 & Engine', headerBg: '#005a9e', icon: '🫀' },
  { id: 'armor', label: 'Tendon Armor', headerBg: '#b03200', icon: '🦴' },
  { id: 'shoes', label: 'Shoe Rotation', headerBg: '#252f3f', icon: '👟' },
  { id: 'log', label: 'Heatmap, PRs & Log', headerBg: '#252f3f', icon: '🔥' },
];

const TILE_CYCLE_CONFIG = [
  { id: 'mission', ms: 6000 },
  { id: 'at_risk', ms: 9000 },
  { id: 'race', ms: 11000 },
  { id: 'armor', ms: 6000 },
  { id: 'trends', ms: 9000 },
  { id: 'engine', ms: 11000 },
  { id: 'shoes', ms: 9000 },
  { id: 'log', ms: 11000 },
];

const shortPillarValue = (pillar) => {
  const val = String(pillar.current || '');
  if (pillar.id === 'vo2_max') return val.replace(' ml/kg/min', '');
  if (pillar.id === 'tendon_acwr') return val.replace(' ratio', '');
  if (pillar.id === 'tendon_armor') return val.replace(' streak', '');
  if (pillar.id === 'hard_leg_sep') return val.includes('Clear') ? 'Clear' : 'Alert';
  return val.split(' ')[0];
};

const shortOutdoorHeadline = (text) => {
  const s = String(text || '');
  const m = s.match(/Outdoor:\s*([0-9.]+\s*mi)/i);
  if (m) return `OUTDOOR: ${m[1].toUpperCase()}`;
  return s.length > 34 ? `${s.slice(0, 34)}…` : s;
};

const shortTreadmillHeadline = (text) => {
  const s = String(text || '');
  const m = s.match(/TM:\s*([0-9]+m)/i);
  if (m) return `TM: ${m[1].toUpperCase()}`;
  return s.length > 34 ? `${s.slice(0, 34)}…` : s;
};

const VALID_VIEW_IDS = new Set(APP_VIEWS.map((v) => v.id));

const formatSyncFreshness = (isoTimestamp) => {
  if (!isoTimestamp) return 'Live Sync';
  const parsed = new Date(isoTimestamp);
  if (Number.isNaN(parsed.getTime())) return 'Live Sync';
  const diffMs = Date.now() - parsed.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin >= 0 && diffMin < 2) return 'Synced just now';
  if (diffMin >= 2 && diffMin < 60) return `Synced ${diffMin}m ago`;
  const diffHrs = Math.floor(diffMin / 60);
  if (diffHrs >= 1 && diffHrs < 24) return `Synced ${diffHrs}h ago`;
  return `Synced ${parsed.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;
};

const EnduranceLab = () => {
  const {
    athlete,
    scorecard,
    today_mission,
    goal_tracking,
    at_risk_focus,
    consistency_heatmap,
    training_balance,
    pr_shelf,
    race_projection,
    weekly_compliance,
    fitness_form_curve,
    cycling_guardrail_calendar,
    modality_tracking,
    speed_trends,
    monthly_tracker,
    roadmap_2027,
    shoe_rotation,
    benchmarks,
    recent_activities,
    exported_at,
  } = fitnessData;

  // Hub-and-Spoke navigation synced to URL (?view=...) for native Browser Back + Deep Links
  const [searchParams, setSearchParams] = useSearchParams();
  const rawViewParam = searchParams.get('view');
  const activeView = rawViewParam && VALID_VIEW_IDS.has(rawViewParam) ? rawViewParam : 'start';

  const setActiveView = useCallback(
    (nextView) => {
      if (!nextView || nextView === 'start') {
        const next = new URLSearchParams(searchParams);
        next.delete('view');
        setSearchParams(next);
      } else if (VALID_VIEW_IDS.has(nextView)) {
        const next = new URLSearchParams(searchParams);
        next.set('view', nextView);
        setSearchParams(next);
      }
    },
    [searchParams, setSearchParams]
  );

  // Persisted Metro Canvas & Pause preferences (localStorage across the whole site)
  const { lightCanvas, isPaused, toggleLightCanvas, togglePaused } = useMetroPreferences();
  const {
    flippedTiles,
    anyTileFlipped,
    toggleAllTiles: handleFlipAllTiles,
  } = useLiveTileCycle(TILE_CYCLE_CONFIG, activeView === 'start');

  // Swipe & keyboard navigation between detail views
  const touchStartRef = useRef(null);
  const stepDetailView = useCallback(
    (delta) => {
      const idx = APP_VIEWS.findIndex((v) => v.id === activeView);
      if (idx === -1) return;
      const nextIdx = (idx + delta + APP_VIEWS.length) % APP_VIEWS.length;
      setActiveView(APP_VIEWS[nextIdx].id);
    },
    [activeView, setActiveView]
  );

  useEffect(() => {
    if (activeView === 'start' || typeof window === 'undefined') return undefined;
    const onKeyDown = (e) => {
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepDetailView(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepDetailView(-1);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        setActiveView('start');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeView, stepDetailView, setActiveView]);

  const handleDetailTouchStart = (e) => {
    const t = e.touches && e.touches[0];
    if (t) touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleDetailTouchEnd = (e) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    const t = e.changedTouches && e.changedTouches[0];
    if (!start || !t) return;
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      stepDetailView(dx < 0 ? 1 : -1);
    }
  };

  // Detail-view interactive states
  const [pillarViewMode, setPillarViewMode] = useState('summary'); // 'summary' | 'full'
  const [selectedPillarId, setSelectedPillarId] = useState(null);
  const [expandedRiskId, setExpandedRiskId] = useState(null);
  const [showAllRisks, setShowAllRisks] = useState(false);
  const [showStandards, setShowStandards] = useState(false);
  const [speedMode, setSpeedMode] = useState('monthly_runs');
  const [logModalityFilter, setLogModalityFilter] = useState('all');
  const [logRangeFilter, setLogRangeFilter] = useState('ytd');

  const monthlyList = monthly_tracker?.months || [];
  const defaultMonth = (() => {
    const active = [...monthlyList].reverse().find((m) => Number(m.total_miles || 0) > 0);
    return active?.month || monthlyList[monthlyList.length - 1]?.month || '';
  })();
  const [selectedMonth, setSelectedMonth] = useState(defaultMonth);

  // Derived telemetry values
  const syncFreshnessLabel = formatSyncFreshness(exported_at);

  const pillars = goal_tracking?.pillars || [];
  const risks = goal_tracking?.risks || [];
  const atRiskItems = at_risk_focus?.items || [];
  const acwrItem = atRiskItems.find((i) => i.id === 'tendon_acwr');
  const decItem = atRiskItems.find((i) => i.id === 'decoupling');
  const isAtRiskActive = Number(at_risk_focus?.active_at_risk_count || 0) > 0;

  const modalityList = modality_tracking?.modalities || [];
  const ytdTotals = modality_tracking?.totals_ytd || {};
  const hybridGuardrail = modality_tracking?.hybrid_guardrail || {};
  const speedSummary = speed_trends?.summary || {};
  const selectedMonthData =
    monthlyList.find((m) => m.month === selectedMonth) || monthlyList[monthlyList.length - 1];

  const primaryShoeObj =
    (shoe_rotation || []).find((s) => s.name === scorecard.primary_shoe) ||
    (shoe_rotation || [])[0];

  const selectedPillar = pillars.find((p) => p.id === selectedPillarId) || null;
  const visibleRisks = showAllRisks ? risks : risks.slice(0, 2);

  // Activity Log filtering (modality + 30d/90d/YTD)
  const filteredActivities = (recent_activities || []).filter((act) => {
    if (logModalityFilter !== 'all' && act.modality !== logModalityFilter) {
      return false;
    }
    const daysAgo = act.days_ago;
    if (typeof daysAgo === 'number') {
      if (logRangeFilter === '30d' && daysAgo > 30) return false;
      if (logRangeFilter === '90d' && daysAgo > 90) return false;
    }
    return true;
  });

  const activeAppMeta = APP_VIEWS.find((v) => v.id === activeView) || APP_VIEWS[0];
  const readinessTier = today_mission?.readiness_tier || 'amber';
  const armor7d = consistency_heatmap?.armor_last_7d || [];

  const renderLiveTile = ({ id, sizeClass, colorClass, front, back }) => {
    const isFlipped = Boolean(flippedTiles[id]);
    return (
      <button
        key={id}
        type="button"
        className={`metro-tile ${sizeClass} ${colorClass} ${isFlipped ? 'is-flipped' : ''}`}
        onClick={() => setActiveView(id)}
      >
        <div className="metro-tile-stage">
          <div className="metro-tile-face face-front" aria-hidden={isFlipped ? 'true' : undefined}>
            {front}
          </div>
          <div className="metro-tile-face face-back" aria-hidden={isFlipped ? undefined : 'true'}>
            {back}
          </div>
        </div>
      </button>
    );
  };

  return (
    <Container className="py-4 py-md-5">
      {/* =================================================================== */}
      {/* START SCREEN: Windows 8 / Metro Live Tiles Cockpit                  */}
      {/* =================================================================== */}
      {activeView === 'start' && (
        <section
          className={`metro-shell ${lightCanvas ? 'is-light-canvas' : ''}`}
          aria-label="Endurance Lab Start Screen"
        >
          {/* Metro Top Header & Motion/Theme Controls */}
          <div className="metro-header">
            <div>
              <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
                <span className={`metro-readiness-pill tier-${readinessTier}`} data-snapshot-mask>
                  ● {today_mission?.readiness_label || 'Active Block'}
                </span>
                <span className="metro-freshness-pill" data-snapshot-mask>
                  🕒 {syncFreshnessLabel}
                </span>
              </div>
              <h1 className="metro-title">
                Endurance <strong>Lab</strong>
              </h1>
              <p className="metro-subtitle">{scorecard.current_status}</p>
            </div>

            <div className="metro-toolbar" role="group" aria-label="Start screen controls">
              <button
                type="button"
                className={`metro-ctrl-btn ${isPaused ? 'is-active' : ''}`}
                onClick={togglePaused}
                aria-pressed={isPaused}
              >
                {isPaused ? '▶ Resume Live Tiles' : '⏸ Pause Live Tiles'}
              </button>
              <button
                type="button"
                className={`metro-ctrl-btn ${anyTileFlipped ? 'is-active' : ''}`}
                onClick={handleFlipAllTiles}
                aria-pressed={anyTileFlipped}
              >
                {anyTileFlipped ? '↺ Front Faces' : '↻ Peek Back Faces'}
              </button>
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

          {/* Executive Training TL;DR Strip */}
          <section className="metro-tldr-strip" aria-label="Training TL;DR">
            <div className="metro-tldr-header">
              <span className="metro-tldr-kicker">Training TL;DR</span>
              <span className="metro-tldr-meta" data-snapshot-mask>
                {ytdTotals.run_miles} Run / {ytdTotals.cycle_miles} Bike mi YTD
              </span>
            </div>
            <p className="metro-tldr-lead" data-snapshot-mask>
              {today_mission?.readiness_guidance || scorecard.current_status}
            </p>
            <div className="metro-tldr-grid">
              <div>
                <div className="metro-tldr-label">Today&rsquo;s Mission</div>
                <div className="metro-tldr-value" data-snapshot-mask>
                  {shortOutdoorHeadline(today_mission?.today?.outdoor)}
                </div>
                <div className="metro-tldr-meta" data-snapshot-mask>
                  {today_mission?.today?.focus || 'Controlled base build'}
                </div>
              </div>
              <div>
                <div className="metro-tldr-label">Load &amp; Durability</div>
                <div className="metro-tldr-value" data-snapshot-mask>
                  ACWR{' '}
                  {acwrItem ? Number(acwrItem.current_value).toFixed(2) : scorecard.acwr_weighted} •{' '}
                  {at_risk_focus?.active_at_risk_count || 0} At-Risk
                </div>
                <div className="metro-tldr-meta" data-snapshot-mask>
                  {acwrItem?.delta_label || 'Target 0.80–1.30 corridor'}
                </div>
              </div>
              <div>
                <div className="metro-tldr-label">Sub-2:00 HM Goal</div>
                <div className="metro-tldr-value" data-snapshot-mask>
                  {today_mission?.days_to_race ?? 140} days • Shape{' '}
                  {race_projection?.hm_shape_pct ?? 86}%
                </div>
                <div className="metro-tldr-meta" data-snapshot-mask>
                  Projected {race_projection?.projected_time_str || '2:19:43'}
                </div>
              </div>
            </div>
          </section>

          {/* 8-Tile Asymmetric Windows 8 Live Tile Grid */}
          <div className="metro-grid">
            {/* 1. Wide 2x1 — Today's Mission (Cobalt Blue) */}
            {renderLiveTile({
              id: 'mission',
              sizeClass: 'tile-wide',
              colorClass: 'tile-cobalt',
              ariaLabel: "Open Today's Mission and weekly dual-option training plan",
              front: (
                <>
                  <div className="tile-top-row">
                    <span className="tile-kicker">
                      <span data-snapshot-mask>{today_mission?.today?.day || 'Today'}</span> •
                      Dual-Option
                    </span>
                    <span className="tile-badge-pill" data-snapshot-mask>
                      {today_mission?.primary_shoe || scorecard.primary_shoe}
                    </span>
                  </div>
                  <div className="tile-body">
                    <div className="tile-kpi-sm" data-snapshot-mask>
                      {shortOutdoorHeadline(today_mission?.today?.outdoor)}
                    </div>
                    <div className="tile-detail" data-snapshot-mask>
                      {today_mission?.today?.focus} • {today_mission?.readiness_guidance}
                    </div>
                  </div>
                  <div className="tile-footer">
                    <span className="tile-label">Today&rsquo;s Mission</span>
                    <span className="tile-tap-hint">Plan &amp; Pillars →</span>
                  </div>
                </>
              ),
              back: (
                <>
                  <div className="tile-top-row">
                    <span className="tile-kicker">Indoor Treadmill Option</span>
                    <span className="tile-badge-pill">1.0–1.5% Incline</span>
                  </div>
                  <div className="tile-body">
                    <div className="tile-kpi-sm" data-snapshot-mask>
                      {shortTreadmillHeadline(today_mission?.today?.treadmill)}
                    </div>
                    <div className="tile-detail" data-snapshot-mask>
                      {today_mission?.today?.treadmill} • Stealth Mode (time-tracked)
                    </div>
                  </div>
                  <div className="tile-footer">
                    <span className="tile-label">Today&rsquo;s Mission</span>
                    <span className="tile-tap-hint">
                      Tomorrow: <span data-snapshot-mask>{today_mission?.tomorrow?.day}</span> →
                    </span>
                  </div>
                </>
              ),
            })}

            {/* 2. Large 2x2 — At-Risk Sentinel (Crimson when active, Emerald when safe) */}
            {renderLiveTile({
              id: 'at_risk',
              sizeClass: 'tile-large',
              colorClass: isAtRiskActive ? 'tile-crimson' : 'tile-emerald',
              ariaLabel: 'Open At-Risk Sentinel charts and interactive What-If ACWR load simulator',
              front: (
                <>
                  <div className="tile-top-row">
                    <span className="tile-kicker" data-snapshot-mask>
                      {isAtRiskActive ? 'Active Durability Watch' : 'Safe Zone Clear'}
                    </span>
                    <span className="tile-badge-pill" data-snapshot-mask>
                      {at_risk_focus?.active_at_risk_count || 0} At-Risk
                    </span>
                  </div>
                  <div className="tile-body">
                    <div className="tile-kpi" data-snapshot-mask>
                      <strong>
                        {acwrItem
                          ? Number(acwrItem.current_value).toFixed(2)
                          : scorecard.acwr_weighted}
                      </strong>{' '}
                      <span style={{ fontSize: '1rem', fontWeight: 600 }}>ACWR</span>
                    </div>
                    <div className="tile-detail">
                      Target 0.80–1.30 green corridor •{' '}
                      <span data-snapshot-mask>
                        {acwrItem?.delta_label || 'Zero-drop Achilles protection'}
                      </span>
                    </div>
                    <MiniAcwrSparkline points={acwrItem?.trend || []} />
                  </div>
                  <div className="tile-footer">
                    <span className="tile-label">At-Risk Sentinel</span>
                    <span className="tile-tap-hint">Charts + What-If Sim →</span>
                  </div>
                </>
              ),
              back: (
                <>
                  <div className="tile-top-row">
                    <span className="tile-kicker">Pa:HR Cardiac Coupling</span>
                    <span className="tile-badge-pill">Target &lt; 5.0%</span>
                  </div>
                  <div className="tile-body">
                    <div className="tile-kpi" data-snapshot-mask>
                      <strong>{decItem ? decItem.current_display : '8.46%'}</strong>{' '}
                      <span style={{ fontSize: '1rem', fontWeight: 600 }}>DRIFT</span>
                    </div>
                    <div className="tile-detail" data-snapshot-mask>
                      {decItem?.delta_label || 'Improving aerobic coupling across base builds'}
                    </div>
                    <div
                      className="tile-detail mt-2"
                      style={{
                        borderTop: '1px solid rgba(255,255,255,0.28)',
                        paddingTop: '0.45rem',
                      }}
                    >
                      <strong>Path to Green:</strong>{' '}
                      <span data-snapshot-mask>
                        {decItem?.recovery_plan || 'Keep long runs easy Z2 (<145 bpm)'}
                      </span>
                    </div>
                  </div>
                  <div className="tile-footer">
                    <span className="tile-label">At-Risk Sentinel</span>
                    <span className="tile-tap-hint">Open Simulator →</span>
                  </div>
                </>
              ),
            })}

            {/* 3. Small 1x1 — Race Countdown (Metro Teal) */}
            {renderLiveTile({
              id: 'race',
              sizeClass: 'tile-small',
              colorClass: 'tile-teal',
              ariaLabel: 'Open 2027 Roadmap and Sub-2:00 Half Marathon Split Planner',
              front: (
                <>
                  <div className="tile-top-row">
                    <span className="tile-kicker">Sub-2:00 HM</span>
                    <span className="tile-badge-pill">9:09/mi</span>
                  </div>
                  <div className="tile-body">
                    <div className="tile-kpi" data-snapshot-mask>
                      <strong>{today_mission?.days_to_race ?? 140}</strong>
                    </div>
                    <div className="tile-detail" data-snapshot-mask>
                      DAYS • Shape {race_projection?.hm_shape_pct ?? 86}%
                    </div>
                  </div>
                  <div className="tile-footer">
                    <span className="tile-label">Race Countdown</span>
                  </div>
                </>
              ),
              back: (
                <>
                  <div className="tile-top-row">
                    <span className="tile-kicker" data-snapshot-mask>
                      Week {today_mission?.week_num || 1} / {today_mission?.total_weeks || 20}
                    </span>
                  </div>
                  <div className="tile-body">
                    <div className="tile-kpi-sm" data-snapshot-mask>
                      {today_mission?.weekly_progress?.completed_miles ?? 24.7} /{' '}
                      {today_mission?.weekly_progress?.target_miles ?? 13.5} mi
                    </div>
                    <div className="tile-detail" data-snapshot-mask>
                      Projected: {race_projection?.projected_time_str || '2:19:43'}
                    </div>
                  </div>
                  <div className="tile-footer">
                    <span className="tile-label">Split Planner →</span>
                  </div>
                </>
              ),
            })}

            {/* 4. Small 1x1 — Tendon Armor (Burnt Orange) */}
            {renderLiveTile({
              id: 'armor',
              sizeClass: 'tile-small',
              colorClass: 'tile-orange',
              ariaLabel: 'Open Tendon Armor streak and downhill stress details',
              front: (
                <>
                  <div className="tile-top-row">
                    <span className="tile-kicker">Achilles</span>
                    <span className="tile-badge-pill" data-snapshot-mask>
                      {scorecard.tendon_armor_reps_per_leg || 15}/leg
                    </span>
                  </div>
                  <div className="tile-body">
                    <div className="tile-kpi" data-snapshot-mask>
                      <strong>{scorecard.tendon_armor_streak_days}d</strong>
                    </div>
                    <div className="tile-detail">Eccentric heel drops</div>
                  </div>
                  <div className="tile-footer">
                    <span className="tile-label">Tendon Armor</span>
                  </div>
                </>
              ),
              back: (
                <>
                  <div className="tile-top-row">
                    <span className="tile-kicker">Last 7 Days</span>
                    <span className="tile-badge-pill" data-snapshot-mask>
                      {armor7d.filter((d) => d.done).length}/7
                    </span>
                  </div>
                  <div className="tile-body">
                    <div className="armor-check-strip" aria-hidden="true" data-snapshot-mask>
                      {armor7d.map((d) => (
                        <span key={d.date} className={`armor-check-box ${d.done ? 'is-done' : ''}`}>
                          <span>{d.weekday}</span>
                          <span>{d.done ? '■' : '·'}</span>
                        </span>
                      ))}
                    </div>
                    <div className="tile-detail" data-snapshot-mask>
                      72h Descent: {training_balance?.downhill_72h_m ?? 0} m
                    </div>
                  </div>
                  <div className="tile-footer">
                    <span className="tile-label">Tendon Armor</span>
                  </div>
                </>
              ),
            })}

            {/* 5. Wide 2x1 — Multi-Sport 2026 (Metro Purple) */}
            {renderLiveTile({
              id: 'trends',
              sizeClass: 'tile-wide',
              colorClass: 'tile-purple',
              ariaLabel: 'Open Multi-Sport Trends, Speed Progression, and 2026 Monthly Tracker',
              front: (
                <>
                  <div className="tile-top-row">
                    <span className="tile-kicker">2026 4-Modality Volume</span>
                    <span className="tile-badge-pill" data-snapshot-mask>
                      {ytdTotals.sessions || 96} Sessions
                    </span>
                  </div>
                  <div className="tile-body">
                    <div className="tile-kpi" data-snapshot-mask>
                      <strong>{ytdTotals.miles || scorecard.total_endurance_miles_2026}</strong>{' '}
                      <span style={{ fontSize: '1rem', fontWeight: 600 }}>MI</span>
                    </div>
                    <div className="tile-metro-bar" aria-hidden="true">
                      {modalityList.map((m) =>
                        m.share_pct > 0 ? (
                          <div
                            key={m.id}
                            style={{
                              width: `${Math.max(4, m.share_pct)}%`,
                              backgroundColor: m.color,
                            }}
                          />
                        ) : null
                      )}
                    </div>
                    <div className="tile-detail">Out Run • Treadmill • Peloton • Allez</div>
                  </div>
                  <div className="tile-footer">
                    <span className="tile-label">Multi-Sport 2026</span>
                    <span className="tile-tap-hint">Trends &amp; Tracker →</span>
                  </div>
                </>
              ),
              back: (
                <>
                  <div className="tile-top-row">
                    <span className="tile-kicker">Hybrid 48h Guardrail</span>
                    <span className="tile-badge-pill" data-snapshot-mask>
                      {hybridGuardrail.status === 'on_track' ? 'CLEAR' : 'WATCH'}
                    </span>
                  </div>
                  <div className="tile-body">
                    <div className="tile-kpi-sm" data-snapshot-mask>
                      {ytdTotals.run_miles} Run / {ytdTotals.cycle_miles} Bike mi
                    </div>
                    <div className="tile-detail">
                      48h Hard-Leg Separation:{' '}
                      <span data-snapshot-mask>{hybridGuardrail.label || 'Clear'}</span>
                    </div>
                  </div>
                  <div className="tile-footer">
                    <span className="tile-label">Multi-Sport 2026</span>
                    <span className="tile-tap-hint">Monthly Breakdown →</span>
                  </div>
                </>
              ),
            })}

            {/* 6. Small 1x1 — Aerobic Engine (Cobalt Blue) */}
            {renderLiveTile({
              id: 'engine',
              sizeClass: 'tile-small',
              colorClass: 'tile-cobalt',
              ariaLabel: 'Open Aerobic Engine, 80/20 HR Zone Balance, and Decoupling Benchmarks',
              front: (
                <>
                  <div className="tile-top-row">
                    <span className="tile-kicker">VO2 Max</span>
                    <span className="tile-badge-pill" data-snapshot-mask>
                      {scorecard.ef_trend_4wk}
                    </span>
                  </div>
                  <div className="tile-body">
                    <div className="tile-kpi" data-snapshot-mask>
                      <strong>{scorecard.vo2_max}</strong>
                    </div>
                    <div className="tile-detail" data-snapshot-mask>
                      EF {scorecard.aerobic_efficiency_factor} • 80/20
                    </div>
                  </div>
                  <div className="tile-footer">
                    <span className="tile-label">Aerobic Engine</span>
                  </div>
                </>
              ),
              back: (
                <>
                  <div className="tile-top-row">
                    <span className="tile-kicker">30d Speed</span>
                    <span className="tile-badge-pill" data-snapshot-mask>
                      RHR {scorecard.resting_heart_rate_bpm}
                    </span>
                  </div>
                  <div className="tile-body">
                    <div className="tile-kpi-sm" data-snapshot-mask>
                      {speedSummary?.outdoor_run?.recent_30d_mph || scorecard.avg_run_speed_mph} mph
                    </div>
                    <div className="tile-detail" data-snapshot-mask>
                      Easy Z1/Z2: {training_balance?.windows?.['30d']?.easy_pct ?? 75}%
                    </div>
                  </div>
                  <div className="tile-footer">
                    <span className="tile-label">80/20 Balance →</span>
                  </div>
                </>
              ),
            })}

            {/* 7. Small 1x1 — Active Shoe (Metro Slate) */}
            {renderLiveTile({
              id: 'shoes',
              sizeClass: 'tile-small',
              colorClass: 'tile-slate',
              ariaLabel: 'Open Minimalist Footwear Rotation and Shoe Wear Alerts',
              front: (
                <>
                  <div className="tile-top-row">
                    <span className="tile-kicker">Zero-Drop</span>
                    <span className="tile-badge-pill" data-snapshot-mask>
                      {primaryShoeObj?.wear_pct ?? 0}%
                    </span>
                  </div>
                  <div className="tile-body">
                    <div className="shoe-gauge-layout">
                      <div className="shoe-liquid-tube" aria-hidden="true">
                        <div
                          className="shoe-liquid-fill"
                          style={{
                            height: `${Math.min(100, Math.max(8, primaryShoeObj?.wear_pct || 8))}%`,
                          }}
                        />
                      </div>
                      <div>
                        <div className="tile-kpi-sm">WHITIN</div>
                        <div className="tile-detail" data-snapshot-mask>
                          {primaryShoeObj?.miles ?? 0} / {primaryShoeObj?.max_miles ?? 500} mi
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="tile-footer">
                    <span className="tile-label">Active Shoe</span>
                  </div>
                </>
              ),
              back: (
                <>
                  <div className="tile-top-row">
                    <span className="tile-kicker">Tendon Mult</span>
                    <span className="tile-badge-pill" data-snapshot-mask>
                      {primaryShoeObj?.tendon_multiplier ?? 1.0}x
                    </span>
                  </div>
                  <div className="tile-body">
                    <div className="tile-kpi-sm" data-snapshot-mask>
                      {primaryShoeObj?.remaining_miles ?? 486} mi left
                    </div>
                    <div className="tile-detail" data-snapshot-mask>
                      {(shoe_rotation || []).length} minimalist pairs tracked
                    </div>
                  </div>
                  <div className="tile-footer">
                    <span className="tile-label">Shoe Rotation →</span>
                  </div>
                </>
              ),
            })}

            {/* 8. Wide 2x1 — No Zero Days (Metro Slate) */}
            {renderLiveTile({
              id: 'log',
              sizeClass: 'tile-wide',
              colorClass: 'tile-slate',
              ariaLabel:
                'Open No Zero Days Consistency Heatmap, PR Trophy Shelf, and Filterable Activity Log',
              front: (
                <>
                  <div className="tile-top-row">
                    <span className="tile-kicker">12-Week Consistency Heatmap</span>
                    <span className="tile-badge-pill" data-snapshot-mask>
                      {consistency_heatmap?.current_streak_days ?? 0}d Streak
                    </span>
                  </div>
                  <div className="tile-body">
                    <CompactTileHeatmap days={consistency_heatmap?.days || []} />
                    <div className="tile-detail" data-snapshot-mask>
                      {consistency_heatmap?.active_days ?? 0}/
                      {consistency_heatmap?.window_days ?? 84} active days (
                      {consistency_heatmap?.active_pct ?? 0}%)
                    </div>
                  </div>
                  <div className="tile-footer">
                    <span className="tile-label">No Zero Days</span>
                    <span className="tile-tap-hint">PRs &amp; Log →</span>
                  </div>
                </>
              ),
              back: (
                <>
                  <div className="tile-top-row">
                    <span className="tile-kicker">2026 Milestones</span>
                    <span className="tile-badge-pill" data-snapshot-mask>
                      {(pr_shelf || []).length} Trophies
                    </span>
                  </div>
                  <div className="tile-body">
                    <div className="tile-kpi-sm" data-snapshot-mask>
                      {monthly_tracker?.best_run_month
                        ? `${monthly_tracker.best_run_month.label.split(' ')[0]}: ${monthly_tracker.best_run_month.miles} mi`
                        : 'Peak Run Month'}
                    </div>
                    <div className="tile-detail" data-snapshot-mask>
                      Fastest 5K+: {speedSummary?.outdoor_run?.fastest_recent_pace || '9:13 /mi'} •
                      Best Drift: 1.98%
                    </div>
                  </div>
                  <div className="tile-footer">
                    <span className="tile-label">No Zero Days</span>
                    <span className="tile-tap-hint">Filterable Log →</span>
                  </div>
                </>
              ),
            })}
          </div>

          <div
            className="d-flex flex-wrap justify-content-between align-items-center gap-2 mt-3 pt-2 small"
            style={{
              borderTop: '1px solid var(--metro-canvas-border)',
              color: 'var(--metro-canvas-subtext)',
            }}
          >
            <span>
              🔒 Sanitized public telemetry — zero GPS routes, city names, or raw medical
              biometrics.
            </span>
            <span>{athlete.philosophy}</span>
          </div>
        </section>
      )}

      {/* =================================================================== */}
      {/* HUB-AND-SPOKE DETAIL APP VIEWS                                      */}
      {/* =================================================================== */}
      {activeView !== 'start' && (
        <section
          aria-label={`${activeAppMeta.label} Detail View`}
          onTouchStart={handleDetailTouchStart}
          onTouchEnd={handleDetailTouchEnd}
        >
          {/* Windows 8 App Header Bar */}
          <div className="metro-app-header" style={{ backgroundColor: activeAppMeta.headerBg }}>
            <div className="d-flex flex-wrap align-items-center gap-2">
              <button
                type="button"
                className="metro-back-btn"
                onClick={() => setActiveView('start')}
              >
                ← Start Screen
              </button>
              <h1 className="h4 mb-0 fw-bold text-white">
                {activeAppMeta.icon} {activeAppMeta.label}
              </h1>
            </div>
            <div className="d-flex flex-wrap align-items-center gap-2">
              <span className="small text-white" data-snapshot-mask>
                🕒 {syncFreshnessLabel}
              </span>
              <div
                className="metro-swipe-controls"
                role="group"
                aria-label="Previous or next detail view"
              >
                <button
                  type="button"
                  className="metro-arrow-btn"
                  onClick={() => stepDetailView(-1)}
                  aria-label="Previous Endurance Lab view"
                  title="Previous view (Left Arrow or Swipe)"
                >
                  <span aria-hidden="true">◀</span>
                </button>
                <button
                  type="button"
                  className="metro-arrow-btn"
                  onClick={() => stepDetailView(1)}
                  aria-label="Next Endurance Lab view"
                  title="Next view (Right Arrow or Swipe)"
                >
                  <span aria-hidden="true">▶</span>
                </button>
              </div>
            </div>
          </div>

          {/* Quick-Jump Metro App Strip */}
          <nav className="metro-app-nav" aria-label="Switch Endurance Lab view">
            {APP_VIEWS.map((view) => (
              <button
                key={view.id}
                type="button"
                className={`metro-app-nav-btn ${activeView === view.id ? 'is-active' : ''}`}
                onClick={() => setActiveView(view.id)}
                aria-current={activeView === view.id ? 'page' : undefined}
              >
                {view.icon} {view.label}
              </button>
            ))}
          </nav>

          {/* --------------------------------------------------------------- */}
          {/* VIEW 1: TODAY'S MISSION, WEEK PLAN & READINESS PILLARS          */}
          {/* --------------------------------------------------------------- */}
          {activeView === 'mission' && (
            <>
              <Card className="shadow-sm border-0 mb-3">
                <Card.Header className="bg-dark text-white d-flex flex-wrap justify-content-between align-items-center gap-2 py-2 px-3">
                  <span className="fw-bold small">
                    🎯 {today_mission?.week_label || 'Active Training Week'}
                  </span>
                  <span className={`metro-readiness-pill tier-${readinessTier}`}>
                    ● {today_mission?.readiness_label}
                  </span>
                </Card.Header>
                <Card.Body className="p-3">
                  <Alert
                    variant={
                      readinessTier === 'red'
                        ? 'danger'
                        : readinessTier === 'amber'
                          ? 'warning'
                          : 'success'
                    }
                    className="py-2 px-3 small mb-3"
                  >
                    <strong>Daily Readiness Cue:</strong> {today_mission?.readiness_guidance}
                  </Alert>

                  <Row className="g-3 mb-3">
                    <Col md={6}>
                      <div className="p-3 rounded-3 border border-primary bg-light h-100">
                        <div className="d-flex justify-content-between align-items-center mb-2">
                          <span className="fw-bold text-primary">
                            Today ({today_mission?.today?.day}) — {today_mission?.today?.focus}
                          </span>
                          <Badge bg="primary">Dual-Option</Badge>
                        </div>
                        <div className="small mb-2">
                          <strong>Outdoor (GPS Distance):</strong> {today_mission?.today?.outdoor}
                        </div>
                        <div className="small mb-2">
                          <strong>Treadmill (Time + 1.0–1.5%):</strong>{' '}
                          {today_mission?.today?.treadmill}
                        </div>
                        <div className="small text-muted">
                          <strong>Protocol:</strong> {today_mission?.today?.protocol}
                        </div>
                      </div>
                    </Col>

                    <Col md={6}>
                      <div className="p-3 rounded-3 border bg-light h-100">
                        <div className="d-flex justify-content-between align-items-center mb-2">
                          <span className="fw-bold text-dark">
                            Tomorrow ({today_mission?.tomorrow?.day}) —{' '}
                            {today_mission?.tomorrow?.focus}
                          </span>
                          <Badge bg="secondary">Up Next</Badge>
                        </div>
                        <div className="small mb-2">
                          <strong>Outdoor Option:</strong> {today_mission?.tomorrow?.outdoor}
                        </div>
                        <div className="small mb-2">
                          <strong>Indoor / Cross-Train:</strong>{' '}
                          {today_mission?.tomorrow?.treadmill}
                        </div>
                        <div className="small text-muted">
                          <strong>Protocol:</strong> {today_mission?.tomorrow?.protocol}
                        </div>
                      </div>
                    </Col>
                  </Row>

                  {today_mission?.week_schedule?.length > 0 && (
                    <>
                      <h2 className="h6 fw-bold mb-2">Weekly Dual-Option Schedule</h2>
                      <Table responsive hover size="sm" className="mb-0 align-middle small">
                        <thead className="bg-light">
                          <tr>
                            <th>Day</th>
                            <th>Focus</th>
                            <th>Outdoor Option</th>
                            <th>Treadmill / Bike Option</th>
                          </tr>
                        </thead>
                        <tbody>
                          {today_mission.week_schedule.map((row) => (
                            <tr key={row.day}>
                              <td className="fw-bold text-primary">{row.day}</td>
                              <td className="fw-semibold">{row.focus}</td>
                              <td>{row.outdoor}</td>
                              <td className="text-muted">{row.treadmill}</td>
                            </tr>
                          ))}
                        </tbody>
                      </Table>
                    </>
                  )}
                </Card.Body>
              </Card>

              {/* 7-Day Planned vs. Actual Compliance Strip (Mon-Sun) */}
              <WeeklyComplianceStrip compliance={weekly_compliance} />

              {/* Dual-Option Treadmill <-> Outdoor Pace Converter */}
              <TreadmillPaceConverter idPrefix="mission-tm" />

              {/* Readiness Pillars (At-a-Glance / Full Telemetry toggle) */}
              {goal_tracking && (
                <Card className="shadow-sm border-0 mb-3">
                  <Card.Header className="bg-dark text-white d-flex flex-wrap justify-content-between align-items-center gap-2 py-2 px-3">
                    <span className="fw-bold small">
                      Readiness Pillars ({goal_tracking.pillar_counts?.on_track}/{pillars.length} On
                      Track)
                    </span>
                    <div
                      className="view-mode-toggle"
                      role="group"
                      aria-label="Readiness pillar detail mode"
                    >
                      <button
                        type="button"
                        className={pillarViewMode === 'summary' ? 'active' : ''}
                        onClick={() => setPillarViewMode('summary')}
                        aria-pressed={pillarViewMode === 'summary'}
                      >
                        At-a-Glance
                      </button>
                      <button
                        type="button"
                        className={pillarViewMode === 'full' ? 'active' : ''}
                        onClick={() => setPillarViewMode('full')}
                        aria-pressed={pillarViewMode === 'full'}
                      >
                        Full Telemetry
                      </button>
                    </div>
                  </Card.Header>
                  <Card.Body className="p-3">
                    {pillarViewMode === 'summary' ? (
                      <>
                        <div className="d-flex flex-wrap gap-2">
                          {pillars.map((pillar) => {
                            const isSelected = selectedPillarId === pillar.id;
                            return (
                              <button
                                key={pillar.id}
                                type="button"
                                className={`status-chip-btn ${isSelected ? 'is-selected' : ''}`}
                                onClick={() => setSelectedPillarId(isSelected ? null : pillar.id)}
                                aria-expanded={isSelected}
                              >
                                <span
                                  className="status-dot"
                                  style={{
                                    backgroundColor: STATUS_DOT_COLOR[pillar.status] || '#6c757d',
                                  }}
                                />
                                <span>{PILLAR_SHORT_LABELS[pillar.id] || pillar.label}</span>
                                <span className="text-muted fw-normal">
                                  {shortPillarValue(pillar)}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                        {selectedPillar && (
                          <div className="mt-3 p-3 bg-light rounded-3 border">
                            <div className="d-flex justify-content-between align-items-center mb-1">
                              <strong>{selectedPillar.label}</strong>
                              <Badge
                                bg={STATUS_VARIANT[selectedPillar.status] || 'secondary'}
                                text={selectedPillar.status === 'watch' ? 'dark' : 'white'}
                              >
                                {selectedPillar.status_label}
                              </Badge>
                            </div>
                            <div className="small mb-2">
                              <strong>Current:</strong> {selectedPillar.current} &nbsp;•&nbsp;
                              <strong>Target:</strong> {selectedPillar.target}
                            </div>
                            <div className="progress mb-2" style={{ height: '7px' }}>
                              <div
                                className={`progress-bar bg-${STATUS_VARIANT[selectedPillar.status] || 'primary'}`}
                                role="progressbar"
                                aria-label={`${selectedPillar.label} progress`}
                                aria-valuenow={Math.min(
                                  100,
                                  Math.max(0, selectedPillar.progress_pct || 0)
                                )}
                                aria-valuemin={0}
                                aria-valuemax={100}
                                style={{
                                  width: `${Math.min(100, Math.max(0, selectedPillar.progress_pct || 0))}%`,
                                }}
                              />
                            </div>
                            <p className="small text-muted mb-0">{selectedPillar.detail}</p>
                          </div>
                        )}
                      </>
                    ) : (
                      <Row className="g-3">
                        {pillars.map((pillar) => {
                          const variant = STATUS_VARIANT[pillar.status] || 'secondary';
                          return (
                            <Col md={6} lg={4} key={pillar.id}>
                              <div className="p-3 bg-light rounded-3 h-100 border">
                                <div className="d-flex justify-content-between align-items-start gap-2 mb-1">
                                  <span className="fw-bold small">{pillar.label}</span>
                                  <Badge
                                    bg={variant}
                                    text={variant === 'warning' ? 'dark' : 'white'}
                                  >
                                    {pillar.status_label}
                                  </Badge>
                                </div>
                                <div className="h5 fw-bold text-primary mb-1">{pillar.current}</div>
                                <div className="small text-muted mb-2">Target: {pillar.target}</div>
                                <div className="progress mb-2" style={{ height: '8px' }}>
                                  <div
                                    className={`progress-bar bg-${variant}`}
                                    role="progressbar"
                                    aria-label={`${pillar.label} progress`}
                                    aria-valuenow={Math.min(
                                      100,
                                      Math.max(0, pillar.progress_pct || 0)
                                    )}
                                    aria-valuemin={0}
                                    aria-valuemax={100}
                                    style={{
                                      width: `${Math.min(100, Math.max(0, pillar.progress_pct || 0))}%`,
                                    }}
                                  />
                                </div>
                                <p className="small text-muted mb-0">{pillar.detail}</p>
                              </div>
                            </Col>
                          );
                        })}
                      </Row>
                    )}
                  </Card.Body>
                </Card>
              )}

              {/* Active Risk Radar */}
              {risks.length > 0 && (
                <Card className="shadow-sm border-0 mb-3">
                  <Card.Header className="bg-dark text-white d-flex justify-content-between align-items-center py-2 px-3">
                    <span className="fw-bold small">🛡️ Active Risk Radar ({risks.length})</span>
                    {risks.length > 2 && (
                      <Button
                        variant="outline-light"
                        size="sm"
                        className="py-0 px-2"
                        onClick={() => setShowAllRisks((s) => !s)}
                      >
                        {showAllRisks ? 'Show fewer' : `Show all ${risks.length}`}
                      </Button>
                    )}
                  </Card.Header>
                  <Card.Body className="p-3">
                    <div className="d-flex flex-column gap-2">
                      {visibleRisks.map((risk) => {
                        const meta = SEVERITY_META[risk.severity] || SEVERITY_META.low;
                        const isOpen = expandedRiskId === risk.id;
                        return (
                          <button
                            key={risk.id}
                            type="button"
                            className={`risk-row-btn ${meta.border}`}
                            onClick={() => setExpandedRiskId(isOpen ? null : risk.id)}
                            aria-expanded={isOpen}
                          >
                            <div className="d-flex justify-content-between align-items-center gap-2">
                              <div className="d-flex align-items-center gap-2 flex-wrap">
                                <Badge bg={meta.bg} text={meta.text}>
                                  {meta.label}
                                </Badge>
                                <span className="fw-semibold small text-dark">{risk.title}</span>
                              </div>
                              <span className="small text-muted text-nowrap">
                                {isOpen ? '▲' : '▼'}
                              </span>
                            </div>
                            {isOpen && (
                              <div className="mt-2 pt-2 border-top small">
                                <div className="text-muted mb-1">{risk.trigger}</div>
                                <div>
                                  <strong className="text-success">Mitigation:</strong>{' '}
                                  {risk.mitigation}
                                </div>
                              </div>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </Card.Body>
                </Card>
              )}
            </>
          )}

          {/* --------------------------------------------------------------- */}
          {/* VIEW 2: AT-RISK SENTINEL & WHAT-IF ACWR SIMULATOR               */}
          {/* --------------------------------------------------------------- */}
          {activeView === 'at_risk' && (
            <>
              {atRiskItems.length > 0 && (
                <Card className="shadow-sm border-0 mb-3">
                  <Card.Header className="bg-dark text-white d-flex flex-wrap justify-content-between align-items-center gap-2 py-2 px-3">
                    <span className="fw-bold small">🛡️ At-Risk Stats &amp; Recovery Progress</span>
                    <Badge bg={isAtRiskActive ? 'danger' : 'success'}>
                      {isAtRiskActive
                        ? `${at_risk_focus.active_at_risk_count} Active Watch`
                        : 'All Durability Stats Safe'}
                    </Badge>
                  </Card.Header>
                  <Card.Body className="p-3">
                    <Row className="g-3">
                      {atRiskItems.map((item) => {
                        const badgeBg = STATUS_VARIANT[item.status] || 'secondary';
                        const isWatch = item.status === 'watch';
                        return (
                          <Col lg={6} key={item.id}>
                            <div className="at-risk-focus-card p-3 rounded-3 border h-100 d-flex flex-column">
                              <div className="d-flex justify-content-between align-items-start gap-2 mb-1">
                                <div>
                                  <h2 className="h6 fw-bold mb-0">{item.title}</h2>
                                  <div className="small text-muted">{item.gap_summary}</div>
                                </div>
                                <Badge bg={badgeBg} text={isWatch ? 'dark' : 'white'}>
                                  {item.status_label}
                                </Badge>
                              </div>

                              <div className="d-flex flex-wrap align-items-baseline gap-2 my-1">
                                <span
                                  className="h4 fw-bold mb-0"
                                  style={{
                                    color:
                                      item.status === 'at_risk'
                                        ? '#bb2d3b'
                                        : item.status === 'watch'
                                          ? '#92400e'
                                          : '#146c43',
                                  }}
                                >
                                  {item.current_display}
                                </span>
                                <span className="small text-muted">
                                  Target: {item.target_display}
                                </span>
                              </div>
                              {item.delta_label && (
                                <div className="small fw-semibold text-primary mb-1">
                                  {item.delta_label}
                                </div>
                              )}

                              <AtRiskTrendChart item={item} />

                              <div className="small mt-2">
                                {item.recovery_plan && (
                                  <div className="mb-2">
                                    <div className="fw-bold text-dark mb-1">
                                      Recovery Plan (Path to Green):
                                    </div>
                                    <p className="text-muted mb-0">{item.recovery_plan}</p>
                                  </div>
                                )}
                                {Array.isArray(item.progress_wins) &&
                                  item.progress_wins.length > 0 && (
                                    <div className="p-2 bg-white rounded-2 border">
                                      <div className="fw-bold text-success mb-1">
                                        Early Progress Signals:
                                      </div>
                                      <ul className="ps-3 mb-0 text-dark">
                                        {item.progress_wins.map((sig, i) => (
                                          <li key={i}>{sig}</li>
                                        ))}
                                      </ul>
                                    </div>
                                  )}
                              </div>
                            </div>
                          </Col>
                        );
                      })}
                    </Row>
                  </Card.Body>
                </Card>
              )}

              <AcwrWhatIfSimulator simInputs={today_mission?.acwr_simulator_inputs} />
            </>
          )}

          {/* --------------------------------------------------------------- */}
          {/* VIEW 3: MULTI-SPORT TRENDS & 2026 MONTHLY TRACKER               */}
          {/* --------------------------------------------------------------- */}
          {activeView === 'trends' && (
            <>
              {/* Section A0: Fitness / Fatigue / Form Curve (CTL / ATL / TSB) */}
              {fitness_form_curve && (
                <Card className="shadow-sm border-0 mb-3 metro-flat-card">
                  <Card.Header className="bg-dark text-white d-flex flex-wrap justify-content-between align-items-center gap-2 py-2 px-3">
                    <span className="fw-bold small">
                      📊 Fitness / Fatigue / Form Curve (CTL 42d • ATL 7d • TSB)
                    </span>
                    <Badge
                      bg={STATUS_VARIANT[fitness_form_curve.form_status] || 'primary'}
                      text={fitness_form_curve.form_status === 'watch' ? 'dark' : 'white'}
                    >
                      {fitness_form_curve.form_zone}
                    </Badge>
                  </Card.Header>
                  <Card.Body className="p-3">
                    <div className="small text-muted mb-2">
                      {fitness_form_curve.guidance} Target April 17, 2027 HM race-morning Form:{' '}
                      <strong>{fitness_form_curve.taper_tsb_window} TSB</strong>.
                    </div>
                    <FitnessFormChart curve={fitness_form_curve} />
                  </Card.Body>
                </Card>
              )}

              {/* Section A1: 48-Hour Hybrid Cycling Guardrail (Peloton & Allez) */}
              <HybridCyclingGuardrail calendar={cycling_guardrail_calendar} />

              {/* Section A: Multi-Sport Modality Tracking */}
              {modalityList.length > 0 && (
                <Card className="shadow-sm border-0 mb-3">
                  <Card.Header className="bg-dark text-white d-flex flex-wrap justify-content-between align-items-center gap-2 py-2 px-3">
                    <span className="fw-bold small">
                      🔀 {modality_tracking?.year || 2026} Multi-Sport Tracking (Runs, Treadmill,
                      Peloton &amp; Allez)
                    </span>
                    <div className="d-flex flex-wrap gap-2">
                      <Badge bg="light" text="dark">
                        {ytdTotals.miles} mi YTD ({ytdTotals.sessions} sessions)
                      </Badge>
                      <Badge
                        bg={STATUS_VARIANT[hybridGuardrail.status] || 'success'}
                        text={hybridGuardrail.status === 'watch' ? 'dark' : 'white'}
                      >
                        48h Sep: {hybridGuardrail.label || 'Clear'}
                      </Badge>
                    </div>
                  </Card.Header>
                  <Card.Body className="p-3">
                    <div className="mb-3">
                      <div className="d-flex justify-content-between small text-muted mb-1">
                        <span>
                          YTD Distance Share ({ytdTotals.run_miles} mi Run / {ytdTotals.cycle_miles}{' '}
                          mi Cycle)
                        </span>
                        <span>{ytdTotals.hours} total hrs</span>
                      </div>
                      <div
                        className="modality-mix-bar"
                        role="img"
                        aria-label="2026 distance distribution across all four modalities"
                      >
                        {modalityList.map((m) =>
                          m.share_pct > 0 ? (
                            <div
                              key={m.id}
                              style={{
                                width: `${Math.max(2, m.share_pct)}%`,
                                backgroundColor: m.color,
                              }}
                              title={`${m.label}: ${m.ytd_miles} mi (${m.share_pct}%)`}
                            />
                          ) : null
                        )}
                      </div>
                    </div>

                    <Row className="g-2">
                      {modalityList.map((m) => (
                        <Col xs={6} lg={3} key={m.id}>
                          <div
                            className="p-3 bg-light rounded-3 border h-100"
                            style={{ borderTop: `4px solid ${m.color}` }}
                          >
                            <div className="d-flex justify-content-between align-items-center mb-1">
                              <span className="fw-bold small">{m.label}</span>
                              <Badge bg="secondary">{m.share_pct}%</Badge>
                            </div>
                            <div className="h4 fw-bold mb-0" style={{ color: m.color }}>
                              {m.ytd_miles} mi
                            </div>
                            <div className="small text-muted mb-2">
                              {m.ytd_sessions} sessions • {m.ytd_hours} hrs
                            </div>
                            <div className="small">
                              <div>
                                <strong>Avg:</strong>{' '}
                                {m.is_running
                                  ? `${m.avg_pace} (${m.avg_speed_mph || '—'} mph)`
                                  : m.avg_speed_mph
                                    ? `${m.avg_speed_mph} mph`
                                    : '—'}
                              </div>
                              <div className="text-muted">
                                Last 30d: <strong>{m.recent_30d_miles} mi</strong> (
                                {m.recent_30d_sessions}x)
                              </div>
                              <div className="text-muted">
                                Last: {m.last_session_date || 'No 2026 log'}
                              </div>
                            </div>
                          </div>
                        </Col>
                      ))}
                    </Row>
                  </Card.Body>
                </Card>
              )}

              {/* Section B: Speed Trends */}
              {speed_trends && (
                <Card className="shadow-sm border-0 mb-3">
                  <Card.Header className="bg-dark text-white d-flex flex-wrap justify-content-between align-items-center gap-2 py-2 px-3">
                    <span className="fw-bold small">
                      ⚡ Speed &amp; Pace Trends (Tap Points to Inspect)
                    </span>
                    <div
                      className="view-mode-toggle"
                      role="group"
                      aria-label="Speed trend chart mode"
                    >
                      <button
                        type="button"
                        className={speedMode === 'monthly_runs' ? 'active' : ''}
                        onClick={() => setSpeedMode('monthly_runs')}
                        aria-pressed={speedMode === 'monthly_runs'}
                      >
                        Monthly Avg
                      </button>
                      <button
                        type="button"
                        className={speedMode === 'recent_runs' ? 'active' : ''}
                        onClick={() => setSpeedMode('recent_runs')}
                        aria-pressed={speedMode === 'recent_runs'}
                      >
                        Recent 12 Runs
                      </button>
                      <button
                        type="button"
                        className={speedMode === 'cycling' ? 'active' : ''}
                        onClick={() => setSpeedMode('cycling')}
                        aria-pressed={speedMode === 'cycling'}
                      >
                        Cycling (mph)
                      </button>
                    </div>
                  </Card.Header>
                  <Card.Body className="p-3">
                    <Row className="g-2 mb-3">
                      <Col xs={6} md={3}>
                        <div className="p-2 bg-light rounded-2 border h-100">
                          <div className="small text-muted">Outdoor Run (30d)</div>
                          <div className="fw-bold text-primary">
                            {speedSummary.outdoor_run?.recent_30d_mph
                              ? `${speedSummary.outdoor_run.recent_30d_mph} mph`
                              : '—'}
                          </div>
                          <div className="small text-muted">
                            {speedSummary.outdoor_run?.recent_30d_pace || '—'}
                          </div>
                        </div>
                      </Col>
                      <Col xs={6} md={3}>
                        <div className="p-2 bg-light rounded-2 border h-100">
                          <div className="small text-muted">Outdoor Trend vs 60d</div>
                          <div
                            className="fw-bold"
                            style={{
                              color:
                                (speedSummary.outdoor_run?.delta_mph ?? 0) >= 0
                                  ? '#146c43'
                                  : '#bb2d3b',
                            }}
                          >
                            {speedSummary.outdoor_run?.delta_pct !== null &&
                            speedSummary.outdoor_run?.delta_pct !== undefined
                              ? `${speedSummary.outdoor_run.delta_pct >= 0 ? '+' : ''}${speedSummary.outdoor_run.delta_pct}%`
                              : 'Steady'}
                          </div>
                          <div className="small text-muted">
                            {speedSummary.outdoor_run?.delta_mph !== null &&
                            speedSummary.outdoor_run?.delta_mph !== undefined
                              ? `${speedSummary.outdoor_run.delta_mph >= 0 ? '+' : ''}${speedSummary.outdoor_run.delta_mph} mph`
                              : 'Baseline'}
                          </div>
                        </div>
                      </Col>
                      <Col xs={6} md={3}>
                        <div className="p-2 bg-light rounded-2 border h-100">
                          <div className="small text-muted">Treadmill Base (30d)</div>
                          <div className="fw-bold" style={{ color: MODALITY_COLORS.treadmill_run }}>
                            {speedSummary.treadmill_run?.recent_30d_mph
                              ? `${speedSummary.treadmill_run.recent_30d_mph} mph`
                              : '—'}
                          </div>
                          <div className="small text-muted">
                            {speedSummary.treadmill_run?.recent_30d_pace || '—'}
                          </div>
                        </div>
                      </Col>
                      <Col xs={6} md={3}>
                        <div className="p-2 bg-light rounded-2 border h-100">
                          <div className="small text-muted">Cycling Speed (YTD)</div>
                          <div className="fw-bold" style={{ color: MODALITY_COLORS.peloton }}>
                            {speedSummary.peloton?.ytd_avg_mph
                              ? `${speedSummary.peloton.ytd_avg_mph} mph`
                              : '—'}
                          </div>
                          <div className="small text-muted">
                            Peloton • Allez{' '}
                            {speedSummary.outdoor_cycle?.ytd_avg_mph
                              ? `${speedSummary.outdoor_cycle.ytd_avg_mph} mph`
                              : '—'}
                          </div>
                        </div>
                      </Col>
                    </Row>

                    <SpeedTrendChart speedTrends={speed_trends} mode={speedMode} />
                  </Card.Body>
                </Card>
              )}

              {/* Section C: 2026 Monthly Endurance Tracker */}
              {monthlyList.length > 0 && (
                <Card className="shadow-sm border-0 mb-3">
                  <Card.Header className="bg-dark text-white d-flex flex-wrap justify-content-between align-items-center gap-2 py-2 px-3">
                    <span className="fw-bold small">
                      📅 {monthly_tracker?.year || 2026} Monthly Endurance Tracker
                    </span>
                    {monthly_tracker?.best_run_month && (
                      <Badge bg="success">
                        Top Run Mo: {monthly_tracker.best_run_month.label.split(' ')[0]} (
                        {monthly_tracker.best_run_month.miles} mi)
                      </Badge>
                    )}
                  </Card.Header>
                  <Card.Body className="p-3">
                    <MonthlyStackedBarChart
                      months={monthlyList}
                      selectedMonth={selectedMonth}
                      onSelectMonth={setSelectedMonth}
                    />

                    <div className="d-flex flex-wrap justify-content-center gap-3 small text-muted my-2">
                      {MODALITY_LEGEND.map((item) => (
                        <span key={item.id} className="d-inline-flex align-items-center gap-1">
                          <span className="status-dot" style={{ backgroundColor: item.color }} />
                          {item.label}
                        </span>
                      ))}
                    </div>

                    <div
                      className="d-flex flex-wrap gap-2 justify-content-center my-2"
                      role="group"
                      aria-label="Select month to inspect"
                    >
                      {monthlyList.map((m) => (
                        <button
                          key={m.month}
                          type="button"
                          className={`month-pill-btn ${m.month === selectedMonth ? 'is-selected' : ''}`}
                          onClick={() => setSelectedMonth(m.month)}
                          aria-pressed={m.month === selectedMonth}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>

                    {selectedMonthData && (
                      <div className="p-3 bg-light rounded-3 border my-3">
                        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
                          <strong className="text-primary">
                            {selectedMonthData.full_label} Breakdown
                          </strong>
                          <span className="small text-muted">
                            <strong>{selectedMonthData.total_miles} mi</strong> total •{' '}
                            {selectedMonthData.total_sessions} sessions •{' '}
                            {selectedMonthData.total_hours} hrs
                          </span>
                        </div>
                        <Row className="g-2 small">
                          {MODALITY_LEGEND.map((mod) => {
                            const mData = selectedMonthData[mod.id] || {};
                            return (
                              <Col xs={6} md={3} key={mod.id}>
                                <div className="bg-white p-2 rounded-2 border">
                                  <div className="fw-semibold" style={{ color: mod.color }}>
                                    {mod.label}
                                  </div>
                                  <div className="fw-bold">
                                    {mData.miles || 0} mi ({mData.sessions || 0}x)
                                  </div>
                                  <div className="text-muted">
                                    {mod.id.includes('run')
                                      ? mData.avg_pace && mData.avg_pace !== '—'
                                        ? mData.avg_pace
                                        : '—'
                                      : mData.avg_speed_mph
                                        ? `${mData.avg_speed_mph} mph`
                                        : '—'}
                                  </div>
                                </div>
                              </Col>
                            );
                          })}
                        </Row>
                      </div>
                    )}

                    <div className="d-none d-md-block">
                      <Table hover responsive size="sm" className="mb-0 align-middle small">
                        <thead className="bg-light">
                          <tr>
                            <th>Month</th>
                            <th>Total</th>
                            <th>Outdoor Run</th>
                            <th>Treadmill</th>
                            <th>Peloton</th>
                            <th>Outdoor Cycle</th>
                            <th>Avg Run Speed</th>
                          </tr>
                        </thead>
                        <tbody>
                          {[...monthlyList].reverse().map((m) => (
                            <tr
                              key={m.month}
                              className={m.month === selectedMonth ? 'table-primary' : ''}
                              onClick={() => setSelectedMonth(m.month)}
                              style={{ cursor: 'pointer' }}
                            >
                              <td className="fw-semibold">{m.full_label}</td>
                              <td className="fw-bold">{m.total_miles} mi</td>
                              <td>
                                {m.outdoor_run.miles} mi ({m.outdoor_run.sessions}x)
                              </td>
                              <td>
                                {m.treadmill_run.miles} mi ({m.treadmill_run.sessions}x)
                              </td>
                              <td>
                                {m.peloton.miles} mi ({m.peloton.sessions}x)
                              </td>
                              <td>
                                {m.outdoor_cycle.miles} mi ({m.outdoor_cycle.sessions}x)
                              </td>
                              <td>
                                {m.avg_run_speed_mph
                                  ? `${m.avg_run_speed_mph} mph (${m.avg_run_pace})`
                                  : '—'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </Table>
                    </div>
                  </Card.Body>
                </Card>
              )}
            </>
          )}

          {/* --------------------------------------------------------------- */}
          {/* VIEW 4: RACE COUNTDOWN, HM SPLIT PLANNER & 2027 ROADMAP         */}
          {/* --------------------------------------------------------------- */}
          {activeView === 'race' && (
            <>
              <HalfMarathonPlanner raceProjection={race_projection} />

              <CeliacFuelingPlanner />

              <TreadmillPaceConverter idPrefix="race-tm" />

              <Card className="shadow-sm border-0 mb-3">
                <Card.Header className="bg-dark text-white fw-bold small py-2 px-3">
                  🗺️ 2027 Multi-Milestone Endurance Roadmap
                </Card.Header>
                <Card.Body className="p-3">
                  <Row className="g-3">
                    {roadmap_2027?.map((milestone, idx) => (
                      <Col md={4} key={idx}>
                        <Card className="h-100 border">
                          <Card.Body className="d-flex flex-column p-3">
                            <div className="d-flex justify-content-between align-items-center mb-2">
                              <Badge bg={idx === 0 ? 'primary' : 'secondary'}>
                                {milestone.target_date}
                              </Badge>
                              <span className="fw-bold text-success small">
                                {milestone.goal_pace}
                              </span>
                            </div>
                            <h2 className="h6 fw-bold mb-1">{milestone.milestone}</h2>
                            <div className="h5 text-primary fw-bold mb-2">
                              {milestone.goal_time}
                            </div>
                            <div className="small mb-2">
                              <Badge bg="light" text="dark" className="border">
                                {milestone.status}
                              </Badge>
                            </div>
                            <p className="text-muted small flex-grow-1 mb-0">
                              {milestone.strategy}
                            </p>
                          </Card.Body>
                        </Card>
                      </Col>
                    ))}
                  </Row>
                </Card.Body>
              </Card>
            </>
          )}

          {/* --------------------------------------------------------------- */}
          {/* VIEW 5: AEROBIC ENGINE, 80/20 BALANCE & BENCHMARKS              */}
          {/* --------------------------------------------------------------- */}
          {activeView === 'engine' && (
            <>
              <TrainingBalancePanel trainingBalance={training_balance} />

              <Card className="shadow-sm border-0 mb-3">
                <Card.Header className="bg-dark text-white d-flex justify-content-between align-items-center py-2 px-3">
                  <span className="fw-bold small">
                    📈 Aerobic Decoupling Benchmarks (&lt; 5% Coupled Standard)
                  </span>
                  <Badge bg="success">Best: 1.98% Drift</Badge>
                </Card.Header>
                <Card.Body className="p-3">
                  <Row className="g-3">
                    {benchmarks?.map((b, idx) => (
                      <Col md={6} key={idx}>
                        <div className="p-3 border rounded-3 h-100">
                          <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                            <div>
                              <h2 className="h6 fw-bold mb-0">{b.title}</h2>
                              <small className="text-muted">
                                {b.date} • {b.footwear}
                              </small>
                            </div>
                            <Badge bg={b.decoupling_pct <= 5.0 ? 'success' : 'secondary'}>
                              {b.grade}
                            </Badge>
                          </div>
                          <Row className="g-2 text-center my-2">
                            <Col xs={4}>
                              <div className="bg-light rounded p-2">
                                <div className="small text-muted">Distance</div>
                                <div className="fw-bold small">{b.distance_miles} mi</div>
                              </div>
                            </Col>
                            <Col xs={4}>
                              <div className="bg-light rounded p-2">
                                <div className="small text-muted">EF Score</div>
                                <div className="fw-bold small text-primary">
                                  {b.efficiency_factor}
                                </div>
                              </div>
                            </Col>
                            <Col xs={4}>
                              <div className="bg-light rounded p-2">
                                <div className="small text-muted">Drift</div>
                                <div className="fw-bold small text-success">
                                  {b.decoupling_pct}%
                                </div>
                              </div>
                            </Col>
                          </Row>
                          <div className="small text-muted mb-1">
                            <strong>Duration:</strong> {b.duration} • <strong>Pace:</strong>{' '}
                            {b.pace} • <strong>Avg HR:</strong> {b.avg_hr} bpm
                          </div>
                          <p className="small mb-0">{b.notes}</p>
                        </div>
                      </Col>
                    ))}
                  </Row>
                </Card.Body>
              </Card>

              <Card className="shadow-sm border-0 mb-3">
                <Card.Body className="p-3">
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <h2 className="h6 fw-bold mb-0">
                        📚 Protocol Standards &amp; Metric Definitions
                      </h2>
                      <small className="text-muted">
                        Efficiency Factor, Pa:HR Decoupling, ACWR &amp; 48-Hour Rule
                      </small>
                    </div>
                    <Button
                      variant="outline-primary"
                      size="sm"
                      onClick={() => setShowStandards((s) => !s)}
                      aria-expanded={showStandards}
                    >
                      {showStandards ? 'Hide reference' : 'Show reference'}
                    </Button>
                  </div>
                  {showStandards && (
                    <Row className="g-3 mt-2 pt-2 border-top small text-muted">
                      <Col md={6}>
                        <ul className="mb-0">
                          <li className="mb-1">
                            <strong>Efficiency Factor (EF):</strong> Speed (m/min) ÷ Avg HR. Rising
                            EF at identical HR proves aerobic adaptation.
                          </li>
                          <li>
                            <strong>Aerobic Decoupling (Pa:HR):</strong> Drift between 1st-half and
                            2nd-half EF on 45+ minute sessions. &lt; 5% confirms aerobic durability.
                          </li>
                        </ul>
                      </Col>
                      <Col md={6}>
                        <ul className="mb-0">
                          <li className="mb-1">
                            <strong>Tendon ACWR:</strong> Acute 7d ÷ Chronic 28d weighted minimalist
                            running load. Safe remodeling band: 0.80–1.30.
                          </li>
                          <li>
                            <strong>48-Hour Hard-Leg Separation:</strong> Zero high-intensity
                            Peloton/Allez sessions within 48h of key Tempo or Long Runs.
                          </li>
                        </ul>
                      </Col>
                    </Row>
                  )}
                </Card.Body>
              </Card>
            </>
          )}

          {/* --------------------------------------------------------------- */}
          {/* VIEW 6: TENDON ARMOR & DOWNHILL STRESS                          */}
          {/* --------------------------------------------------------------- */}
          {activeView === 'armor' && (
            <>
              <Card className="shadow-sm border-0 mb-3">
                <Card.Header className="bg-dark text-white d-flex justify-content-between align-items-center py-2 px-3">
                  <span className="fw-bold small">🦴 Zero-Drop Achilles Tendon Armor Protocol</span>
                  <Badge bg="success">{scorecard.tendon_armor_streak_days}-Day Streak</Badge>
                </Card.Header>
                <Card.Body className="p-3">
                  <Row className="g-3 mb-3">
                    <Col md={4}>
                      <div
                        className="p-3 rounded-3 text-white h-100"
                        style={{ backgroundColor: '#b03200' }}
                      >
                        <div className="tile-kicker">Daily Eccentrics</div>
                        <div className="display-5 fw-bold my-1">
                          {scorecard.tendon_armor_streak_days}d
                        </div>
                        <div className="small">
                          {scorecard.tendon_armor_reps_per_leg || 15} slow eccentric heel drops/leg
                          every day
                        </div>
                      </div>
                    </Col>
                    <Col md={4}>
                      <div className="p-3 bg-light rounded-3 border h-100">
                        <div className="small fw-bold text-uppercase text-muted mb-2">
                          Last 7 Days Completion
                        </div>
                        <div className="d-flex gap-1 mb-2">
                          {armor7d.map((d) => (
                            <div
                              key={d.date}
                              className="flex-fill text-center p-2 rounded-2 fw-bold small"
                              style={{
                                backgroundColor: d.done ? '#146c43' : '#e2e8f0',
                                color: d.done ? '#ffffff' : '#334155',
                              }}
                              title={`${d.date}: ${d.done ? 'Completed' : 'Pending'}`}
                            >
                              <div>{d.weekday}</div>
                              <div>{d.done ? '✓' : '·'}</div>
                            </div>
                          ))}
                        </div>
                        <div className="small text-muted">
                          Zero-drop Achilles collagen remodeling stays strongest with daily
                          mechanical loading.
                        </div>
                      </div>
                    </Col>
                    <Col md={4}>
                      <div className="p-3 bg-light rounded-3 border h-100">
                        <div className="small fw-bold text-uppercase text-muted mb-1">
                          Downhill Eccentric Stress
                        </div>
                        <div className="h4 fw-bold text-primary mb-1">
                          {training_balance?.downhill_72h_m ?? 0} m (72h)
                        </div>
                        <div className="small text-muted mb-2">
                          7-Day Descent: <strong>{training_balance?.downhill_7d_m ?? 0} m</strong> •{' '}
                          {training_balance?.downhill_label}
                        </div>
                        <Button
                          variant="outline-primary"
                          size="sm"
                          onClick={() => setActiveView('at_risk')}
                        >
                          Open What-If ACWR Simulator →
                        </Button>
                      </div>
                    </Col>
                  </Row>
                </Card.Body>
              </Card>

              <TrainingBalancePanel trainingBalance={training_balance} />
            </>
          )}

          {/* --------------------------------------------------------------- */}
          {/* VIEW 7: MINIMALIST FOOTWEAR ROTATION                            */}
          {/* --------------------------------------------------------------- */}
          {activeView === 'shoes' && (
            <Card className="shadow-sm border-0 mb-3">
              <Card.Header className="bg-dark text-white d-flex justify-content-between align-items-center py-2 px-3">
                <span className="fw-bold small">👟 Minimalist Zero-Drop Footwear Rotation</span>
                <Badge bg="light" text="dark">
                  Primary: {scorecard.primary_shoe}
                </Badge>
              </Card.Header>
              <Card.Body className="p-3">
                <Row className="g-3 mb-3">
                  {shoe_rotation?.map((shoe, idx) => (
                    <Col md={4} key={idx}>
                      <div className="p-3 bg-light rounded-3 border h-100">
                        <div className="d-flex justify-content-between align-items-center mb-2">
                          <Badge bg={shoe.role.includes('Primary') ? 'primary' : 'secondary'}>
                            {shoe.role}
                          </Badge>
                          <Badge
                            bg={shoe.status === 'Healthy' ? 'success' : 'warning'}
                            text={shoe.status === 'Healthy' ? 'white' : 'dark'}
                          >
                            {shoe.status}
                          </Badge>
                        </div>
                        <h2 className="h6 fw-bold mb-0">{shoe.name}</h2>
                        <div className="small text-muted mb-3">{shoe.model}</div>
                        <div className="d-flex justify-content-between small fw-semibold mb-1">
                          <span>
                            {shoe.miles} / {shoe.max_miles} mi
                          </span>
                          <span>{shoe.wear_pct}%</span>
                        </div>
                        <div className="progress mb-3" style={{ height: '9px' }}>
                          <div
                            className={`progress-bar bg-${shoe.wear_pct > 80 ? 'danger' : shoe.wear_pct > 60 ? 'warning' : 'success'}`}
                            role="progressbar"
                            aria-label={`${shoe.name} wear percentage`}
                            aria-valuenow={Math.min(100, Math.round(shoe.wear_pct || 0))}
                            aria-valuemin={0}
                            aria-valuemax={100}
                            style={{ width: `${Math.min(100, shoe.wear_pct || 0)}%` }}
                          />
                        </div>
                        <div className="small text-muted">
                          <div>
                            <strong>Remaining:</strong> {shoe.remaining_miles} mi
                          </div>
                          <div>
                            <strong>Tendon Multiplier:</strong> {shoe.tendon_multiplier}x
                          </div>
                          {shoe.notes && <div className="mt-1">{shoe.notes}</div>}
                        </div>
                      </div>
                    </Col>
                  ))}
                </Row>
                <Alert variant="light" className="border small mb-0">
                  <strong>Footwear Philosophy:</strong> {athlete.footwear_philosophy} •{' '}
                  <strong>Recovery Standard:</strong> {athlete.recovery_standard}
                </Alert>
              </Card.Body>
            </Card>
          )}

          {/* --------------------------------------------------------------- */}
          {/* VIEW 8: NO ZERO DAYS HEATMAP, PR TROPHY SHELF & FILTERABLE LOG  */}
          {/* --------------------------------------------------------------- */}
          {activeView === 'log' && (
            <>
              <ConsistencyHeatmap heatmap={consistency_heatmap} />
              <PrTrophyShelf trophies={pr_shelf} />

              <Card className="shadow-sm border-0 mb-3">
                <Card.Header className="bg-dark text-white d-flex flex-wrap justify-content-between align-items-center gap-2 py-2 px-3">
                  <span className="fw-bold small">
                    📝 Sanitized Activity Log ({filteredActivities.length} sessions)
                  </span>
                  <div
                    className="d-flex flex-wrap gap-2"
                    role="group"
                    aria-label="Filter activity log date range"
                  >
                    {['30d', '90d', 'ytd'].map((rng) => (
                      <button
                        key={rng}
                        type="button"
                        className={`month-pill-btn ${logRangeFilter === rng ? 'is-selected' : ''}`}
                        onClick={() => setLogRangeFilter(rng)}
                        aria-pressed={logRangeFilter === rng}
                      >
                        {rng.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </Card.Header>
                <Card.Body className="p-3">
                  {/* 1-Tap Modality Filter Chips */}
                  <div
                    className="d-flex flex-wrap gap-2 mb-3"
                    role="group"
                    aria-label="Filter activities by modality"
                  >
                    {[
                      { id: 'all', label: 'All' },
                      { id: 'outdoor_run', label: 'Outdoor Run' },
                      { id: 'treadmill_run', label: 'Treadmill' },
                      { id: 'peloton', label: 'Peloton' },
                      { id: 'outdoor_cycle', label: 'Allez' },
                      { id: 'strength', label: 'Armor' },
                    ].map((chip) => (
                      <button
                        key={chip.id}
                        type="button"
                        className={`month-pill-btn ${logModalityFilter === chip.id ? 'is-selected' : ''}`}
                        onClick={() => setLogModalityFilter(chip.id)}
                        aria-pressed={logModalityFilter === chip.id}
                      >
                        {chip.label}
                      </button>
                    ))}
                  </div>

                  {filteredActivities.length === 0 ? (
                    <div className="text-muted small py-3 text-center">
                      No sessions match this modality and time window.
                    </div>
                  ) : (
                    <Table responsive hover size="sm" className="mb-0 align-middle small">
                      <thead className="bg-light">
                        <tr>
                          <th>Date</th>
                          <th>Activity</th>
                          <th>Modality</th>
                          <th>Distance</th>
                          <th>Pace / Speed</th>
                          <th>Duration</th>
                          <th>Avg HR</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredActivities.map((act, idx) => (
                          <tr key={`${act.date}-${act.title}-${idx}`}>
                            <td className="text-nowrap fw-medium">{act.date}</td>
                            <td className="fw-semibold text-primary">{act.title}</td>
                            <td>
                              <span
                                className="badge text-white"
                                style={{
                                  backgroundColor: MODALITY_COLORS[act.modality] || '#565e64',
                                }}
                              >
                                {act.sport}
                              </span>
                            </td>
                            <td>{act.distance_miles ? `${act.distance_miles} mi` : '—'}</td>
                            <td className="text-nowrap">
                              {act.pace ? act.pace : act.speed_mph ? `${act.speed_mph} mph` : '—'}
                            </td>
                            <td>{act.duration}</td>
                            <td>{act.avg_hr ? `${act.avg_hr} bpm` : '—'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  )}
                </Card.Body>
              </Card>
            </>
          )}
        </section>
      )}
    </Container>
  );
};

export default EnduranceLab;
