import React, { useState } from 'react';

const STATUS_COLORS = {
  on_track: '#146c43',
  watch: '#b45309',
  at_risk: '#bb2d3b',
};

export const MODALITY_COLORS = {
  outdoor_run: '#0a58ca',
  treadmill_run: '#0f766e',
  peloton: '#6f42c1',
  outdoor_cycle: '#b45309',
};

const MODALITY_NAMES = {
  outdoor_run: 'Outdoor Run',
  treadmill_run: 'Treadmill Run',
  peloton: 'Peloton',
  outdoor_cycle: 'Outdoor Cycle',
};

/**
 * Compact high-contrast white/emerald sparkline for embedding inside the 2x2 At-Risk Sentinel Live Tile.
 * Decorative (aria-hidden) because the parent Live Tile button announces the live KPI text.
 */
export const MiniAcwrSparkline = ({ points = [], targetMin = 0.8, targetMax = 1.3 }) => {
  if (!points || points.length === 0) return null;
  const width = 220;
  const height = 64;
  const pad = { top: 8, right: 8, bottom: 8, left: 8 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const vals = points.map((p) => Number(p.value || 0));
  const yMin = 0.4;
  const yMax = Math.max(1.75, ...vals, targetMax + 0.25);

  const xFor = (i) =>
    points.length === 1 ? pad.left + plotW / 2 : pad.left + (i / (points.length - 1)) * plotW;
  const yFor = (v) => pad.top + plotH - ((v - yMin) / Math.max(0.1, yMax - yMin)) * plotH;

  const safeTop = yFor(targetMax);
  const safeBottom = yFor(targetMin);
  const poly = points.map((p, i) => `${xFor(i).toFixed(1)},${yFor(p.value).toFixed(1)}`).join(' ');
  const lastIdx = points.length - 1;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width="100%"
      aria-hidden="true"
      focusable="false"
      className="d-block mt-2"
      style={{ maxHeight: '68px' }}
    >
      {/* Safe 0.80-1.30 corridor */}
      <rect
        x={pad.left}
        y={safeTop}
        width={plotW}
        height={Math.max(4, safeBottom - safeTop)}
        fill="rgba(74, 222, 128, 0.28)"
        rx="2"
      />
      <line
        x1={pad.left}
        x2={width - pad.right}
        y1={safeTop}
        y2={safeTop}
        stroke="rgba(255, 255, 255, 0.65)"
        strokeDasharray="3 3"
        strokeWidth="1"
      />
      {points.length > 1 && (
        <polyline
          fill="none"
          stroke="#ffffff"
          strokeWidth="2.4"
          strokeLinejoin="round"
          strokeLinecap="round"
          points={poly}
        />
      )}
      {points.map((pt, i) => (
        <circle
          key={`${pt.date}-${i}`}
          cx={xFor(i)}
          cy={yFor(pt.value)}
          r={i === lastIdx ? 4.2 : 2.5}
          fill={i === lastIdx ? '#facc15' : '#ffffff'}
          stroke="rgba(0,0,0,0.28)"
          strokeWidth="1"
        />
      ))}
    </svg>
  );
};

/**
 * Accessible responsive SVG trend chart for At-Risk durability metrics (ACWR & Pa:HR Decoupling)
 * with tap-to-inspect point tooltips.
 */
export const AtRiskTrendChart = ({ item }) => {
  const points = item?.trend || [];
  const [selectedIdx, setSelectedIdx] = useState(() => Math.max(0, points.length - 1));

  if (points.length === 0) {
    return null;
  }

  const safeIdx = Math.min(selectedIdx, points.length - 1);
  const activePt = points[safeIdx] || points[points.length - 1];

  const width = 360;
  const height = 138;
  const pad = { top: 18, right: 20, bottom: 26, left: 36 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const isAcwr = item.id === 'tendon_acwr';
  const values = points.map((p) => Number(p.value || 0));
  const rawMax = Math.max(
    ...values,
    Number(item.danger_threshold || 0),
    Number(item.target_max || 0)
  );
  const yMin = 0;
  const yMax = isAcwr
    ? Math.max(1.85, Math.ceil((rawMax + 0.15) * 10) / 10)
    : Math.max(10.5, Math.ceil(rawMax + 1.5));

  const xFor = (idx) => {
    if (points.length === 1) return pad.left + plotW / 2;
    return pad.left + (idx / (points.length - 1)) * plotW;
  };
  const yFor = (val) => pad.top + plotH - ((val - yMin) / Math.max(0.01, yMax - yMin)) * plotH;

  const safeTop = yFor(Number(item.target_max ?? (isAcwr ? 1.3 : 5.0)));
  const safeBottom = yFor(Number(item.target_min ?? (isAcwr ? 0.8 : 0.0)));
  const dangerY = yFor(Number(item.danger_threshold ?? (isAcwr ? 1.5 : 8.0)));

  const polyPoints = points
    .map((p, i) => `${xFor(i).toFixed(1)},${yFor(p.value).toFixed(1)}`)
    .join(' ');
  const yTicks = isAcwr ? [0.8, 1.3, 1.5] : [0, 5, 8];

  const xLabelIndices = new Set([0, points.length - 1]);
  if (points.length >= 3) {
    xLabelIndices.add(Math.floor((points.length - 1) / 2));
  }

  const ariaSummary = `${item.title} trend chart. Latest value ${item.current_display} versus target ${item.target_display}.`;

  return (
    <div className="endurance-chart-wrap my-2">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        width="100%"
        role="img"
        aria-label={ariaSummary}
        className="endurance-svg-chart"
      >
        {/* Safe zone green band */}
        <rect
          x={pad.left}
          y={safeTop}
          width={plotW}
          height={Math.max(2, safeBottom - safeTop)}
          fill="rgba(20, 108, 67, 0.13)"
          rx="2"
        />
        <text
          x={pad.left + 4}
          y={Math.min(safeBottom - 3, safeTop + 11)}
          fontSize="9"
          fontWeight="600"
          fill="#146c43"
        >
          Safe Zone ({isAcwr ? '0.80–1.30' : '< 5.0%'})
        </text>

        {/* Horizontal threshold guides */}
        {yTicks.map((tick) => {
          const y = yFor(tick);
          const isDanger = tick === Number(item.danger_threshold);
          return (
            <g key={tick}>
              <line
                x1={pad.left}
                x2={width - pad.right}
                y1={y}
                y2={y}
                stroke={isDanger ? '#bb2d3b' : '#ced4da'}
                strokeWidth={isDanger ? '1.2' : '0.8'}
                strokeDasharray={isDanger ? '4 3' : '2 2'}
              />
              <text
                x={pad.left - 5}
                y={y + 3}
                textAnchor="end"
                fontSize="9"
                fill={isDanger ? '#bb2d3b' : '#495057'}
                fontWeight={isDanger ? '700' : '500'}
              >
                {isAcwr ? tick.toFixed(1) : `${tick}%`}
              </text>
            </g>
          );
        })}

        {/* Guardrail annotation */}
        <text
          x={width - pad.right}
          y={Math.max(11, dangerY - 3)}
          textAnchor="end"
          fontSize="8.5"
          fontWeight="700"
          fill="#bb2d3b"
        >
          {isAcwr ? '1.50 Spike Cap' : '8.0% High Drift'}
        </text>

        {/* Connecting line */}
        {points.length > 1 && (
          <polyline
            fill="none"
            stroke="#343a40"
            strokeWidth="2"
            strokeLinejoin="round"
            strokeLinecap="round"
            points={polyPoints}
          />
        )}

        {/* Interactive Data points */}
        {points.map((pt, idx) => {
          const cx = xFor(idx);
          const cy = yFor(pt.value);
          const color = STATUS_COLORS[pt.status] || '#0a58ca';
          const isLast = idx === points.length - 1;
          const isSelected = idx === safeIdx;
          const isBestDec = !isAcwr && pt.value === Math.min(...values);
          return (
            <g
              key={`${pt.date}-${idx}`}
              style={{ cursor: 'pointer' }}
              onClick={() => setSelectedIdx(idx)}
            >
              {isSelected && <circle cx={cx} cy={cy} r={8.5} fill="rgba(10, 88, 202, 0.16)" />}
              <circle
                cx={cx}
                cy={cy}
                r={isSelected ? 5.2 : isLast ? 4.6 : 3.6}
                fill={color}
                stroke="#ffffff"
                strokeWidth="1.6"
              >
                <title>
                  {pt.date}: {isAcwr ? pt.value.toFixed(2) : `${pt.value.toFixed(2)}%`}
                </title>
              </circle>
              {/* Invisible generous tap target for fingers */}
              <circle cx={cx} cy={cy} r={12} fill="transparent" />
              {(isSelected || isLast || isBestDec || points.length <= 4) && (
                <text
                  x={cx}
                  y={Math.max(12, cy - 9)}
                  textAnchor={idx === 0 ? 'start' : isLast ? 'end' : 'middle'}
                  fontSize="9.5"
                  fontWeight="700"
                  fill={color}
                >
                  {isAcwr ? pt.value.toFixed(2) : `${pt.value.toFixed(1)}%`}
                </text>
              )}
              {xLabelIndices.has(idx) && (
                <text
                  x={cx}
                  y={height - 7}
                  textAnchor={idx === 0 ? 'start' : isLast ? 'end' : 'middle'}
                  fontSize="9"
                  fill="#495057"
                >
                  {pt.label}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {/* Tap-to-inspect readout bar */}
      {activePt && (
        <div className="chart-inspector-bar" data-snapshot-mask>
          <span>
            <strong>{activePt.date || activePt.label}</strong>:{' '}
            <strong>
              {isAcwr
                ? `${Number(activePt.value).toFixed(2)} ratio`
                : `${Number(activePt.value).toFixed(2)}% drift`}
            </strong>
            {activePt.ef ? ` • EF ${activePt.ef}` : ''}
            {activePt.miles_7d ? ` • ${activePt.miles_7d} mi (7d)` : ''}
          </span>
          <span className="text-muted">Tap any point to inspect</span>
        </div>
      )}
    </div>
  );
};

/**
 * Accessible responsive SVG Speed Trend chart supporting Monthly Runs, Recent Runs, and Cycling views
 * with tap-to-inspect point tooltips.
 */
export const SpeedTrendChart = ({ speedTrends, mode = 'monthly_runs' }) => {
  const [selectedRunIdx, setSelectedRunIdx] = useState(null);
  const [selectedMonthIdx, setSelectedMonthIdx] = useState(null);

  const width = 640;
  const height = 215;
  const pad = { top: 20, right: 24, bottom: 32, left: 46 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  if (!speedTrends) return null;

  if (mode === 'recent_runs') {
    const runs = speedTrends.recent_runs || [];
    if (runs.length === 0) return null;
    const activeIdx =
      selectedRunIdx !== null && selectedRunIdx < runs.length ? selectedRunIdx : runs.length - 1;
    const activeRun = runs[activeIdx];
    const goalMph = Number(speedTrends.goal_speed_mph || 6.56);
    const spds = runs.map((r) => Number(r.speed_mph || 0));
    const yMin = Math.max(3.0, Math.floor((Math.min(...spds) - 0.4) * 2) / 2);
    const yMax = Math.ceil((Math.max(...spds, goalMph) + 0.4) * 2) / 2;

    const xFor = (i) =>
      runs.length === 1 ? pad.left + plotW / 2 : pad.left + (i / (runs.length - 1)) * plotW;
    const yFor = (v) => pad.top + plotH - ((v - yMin) / Math.max(0.1, yMax - yMin)) * plotH;

    const poly = runs
      .map((r, i) => `${xFor(i).toFixed(1)},${yFor(r.speed_mph).toFixed(1)}`)
      .join(' ');
    const yTicks = [yMin, Number(((yMin + yMax) / 2).toFixed(1)), yMax];

    return (
      <div className="endurance-chart-wrap">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          width="100%"
          role="img"
          aria-label={`Recent ${runs.length} runs speed progression chart in miles per hour versus ${speedTrends.goal_pace} Half Marathon target`}
          className="endurance-svg-chart"
        >
          {yTicks.map((t) => {
            const y = yFor(t);
            return (
              <g key={t}>
                <line
                  x1={pad.left}
                  x2={width - pad.right}
                  y1={y}
                  y2={y}
                  stroke="#dee2e6"
                  strokeDasharray="3 3"
                />
                <text x={pad.left - 7} y={y + 4} textAnchor="end" fontSize="10" fill="#495057">
                  {t.toFixed(1)}
                </text>
              </g>
            );
          })}

          {/* HM Target pace line */}
          <line
            x1={pad.left}
            x2={width - pad.right}
            y1={yFor(goalMph)}
            y2={yFor(goalMph)}
            stroke="#146c43"
            strokeWidth="1.4"
            strokeDasharray="5 4"
          />
          <text
            x={width - pad.right}
            y={Math.max(12, yFor(goalMph) - 5)}
            textAnchor="end"
            fontSize="10"
            fontWeight="700"
            fill="#146c43"
          >
            HM Target {goalMph.toFixed(2)} mph ({speedTrends.goal_pace})
          </text>

          <polyline fill="none" stroke="#6c757d" strokeWidth="1.8" points={poly} />

          {runs.map((r, i) => {
            const cx = xFor(i);
            const cy = yFor(r.speed_mph);
            const color = MODALITY_COLORS[r.modality] || '#0a58ca';
            const showLabel = i === 0 || i === runs.length - 1 || i % 3 === 0;
            const isFastest = r.speed_mph === Math.max(...spds);
            const isSelected = i === activeIdx;
            return (
              <g
                key={`${r.date}-${i}`}
                style={{ cursor: 'pointer' }}
                onClick={() => setSelectedRunIdx(i)}
              >
                {isSelected && <circle cx={cx} cy={cy} r={10} fill="rgba(10, 88, 202, 0.16)" />}
                <circle
                  cx={cx}
                  cy={cy}
                  r={isSelected ? 6 : isFastest ? 5.5 : 4.2}
                  fill={color}
                  stroke="#ffffff"
                  strokeWidth="1.6"
                >
                  <title>{`${r.date} • ${r.title} • ${r.pace} (${r.speed_mph} mph)`}</title>
                </circle>
                <circle cx={cx} cy={cy} r={13} fill="transparent" />
                {(isSelected || isFastest || i === runs.length - 1) && (
                  <text
                    x={cx}
                    y={Math.max(14, cy - 10)}
                    textAnchor={i === runs.length - 1 ? 'end' : 'middle'}
                    fontSize="10"
                    fontWeight="700"
                    fill={color}
                  >
                    {r.speed_mph.toFixed(2)} ({r.pace.replace(' /mi', '')})
                  </text>
                )}
                {showLabel && (
                  <text
                    x={cx}
                    y={height - 10}
                    textAnchor={i === 0 ? 'start' : i === runs.length - 1 ? 'end' : 'middle'}
                    fontSize="10"
                    fill="#495057"
                  >
                    {r.label}
                  </text>
                )}
              </g>
            );
          })}
        </svg>

        {activeRun && (
          <div className="chart-inspector-bar" data-snapshot-mask>
            <span>
              <strong>{activeRun.date}</strong> • {activeRun.title} (
              {MODALITY_NAMES[activeRun.modality] || 'Run'}) • <strong>{activeRun.pace}</strong> (
              {activeRun.speed_mph} mph)
              {activeRun.distance_miles ? ` • ${activeRun.distance_miles} mi` : ''}
              {activeRun.avg_hr ? ` • ${activeRun.avg_hr} bpm` : ''}
            </span>
            <span className="text-muted">Tap any dot to inspect</span>
          </div>
        )}
      </div>
    );
  }

  // Monthly trends: either runs (Outdoor + Treadmill) or cycling (Peloton + Outdoor Cycle)
  const monthly = speedTrends.monthly_speed || [];
  if (monthly.length === 0) return null;

  const isCycling = mode === 'cycling';
  const seriesA = isCycling
    ? { key: 'peloton_mph', label: 'Peloton', color: MODALITY_COLORS.peloton, dashed: false }
    : {
        key: 'outdoor_run_mph',
        label: 'Outdoor Run',
        color: MODALITY_COLORS.outdoor_run,
        dashed: false,
      };
  const seriesB = isCycling
    ? {
        key: 'outdoor_cycle_mph',
        label: 'Outdoor Cycle',
        color: MODALITY_COLORS.outdoor_cycle,
        dashed: true,
      }
    : {
        key: 'treadmill_run_mph',
        label: 'Treadmill Run',
        color: MODALITY_COLORS.treadmill_run,
        dashed: true,
      };

  const allVals = [];
  for (const m of monthly) {
    if (m[seriesA.key]) allVals.push(Number(m[seriesA.key]));
    if (m[seriesB.key]) allVals.push(Number(m[seriesB.key]));
  }
  if (allVals.length === 0) {
    return (
      <div className="text-muted small py-3 text-center">
        No speed sessions logged yet for this modality.
      </div>
    );
  }

  const yMin = isCycling
    ? Math.max(8, Math.floor(Math.min(...allVals) - 2))
    : Math.max(3.0, Math.floor((Math.min(...allVals) - 0.5) * 2) / 2);
  const yMax = isCycling
    ? Math.ceil(Math.max(...allVals) + 1.5)
    : Math.ceil((Math.max(...allVals) + 0.5) * 2) / 2;

  const xFor = (i) =>
    monthly.length === 1 ? pad.left + plotW / 2 : pad.left + (i / (monthly.length - 1)) * plotW;
  const yFor = (v) => pad.top + plotH - ((v - yMin) / Math.max(0.1, yMax - yMin)) * plotH;
  const yTicks = [yMin, Number(((yMin + yMax) / 2).toFixed(1)), yMax];

  const defaultMonthIdx = (() => {
    for (let i = monthly.length - 1; i >= 0; i -= 1) {
      if (monthly[i][seriesA.key] || monthly[i][seriesB.key]) return i;
    }
    return monthly.length - 1;
  })();
  const activeMIdx =
    selectedMonthIdx !== null && selectedMonthIdx < monthly.length
      ? selectedMonthIdx
      : defaultMonthIdx;
  const activeMonth = monthly[activeMIdx];

  const renderSeries = (series) => {
    const pts = monthly
      .map((m, idx) => (m[series.key] ? { idx, val: Number(m[series.key]), label: m.label } : null))
      .filter(Boolean);
    if (pts.length === 0) return null;
    const poly = pts.map((p) => `${xFor(p.idx).toFixed(1)},${yFor(p.val).toFixed(1)}`).join(' ');
    const lastPt = pts[pts.length - 1];
    return (
      <g key={series.key}>
        {pts.length > 1 && (
          <polyline
            fill="none"
            stroke={series.color}
            strokeWidth="2.4"
            strokeDasharray={series.dashed ? '6 4' : undefined}
            strokeLinejoin="round"
            strokeLinecap="round"
            points={poly}
          />
        )}
        {pts.map((p) => {
          const isSel = p.idx === activeMIdx;
          return (
            <g
              key={`${series.key}-${p.idx}`}
              style={{ cursor: 'pointer' }}
              onClick={() => setSelectedMonthIdx(p.idx)}
            >
              {isSel && (
                <circle cx={xFor(p.idx)} cy={yFor(p.val)} r={9} fill="rgba(10, 88, 202, 0.14)" />
              )}
              <circle
                cx={xFor(p.idx)}
                cy={yFor(p.val)}
                r={isSel ? 5.6 : p.idx === lastPt.idx ? 5 : 3.8}
                fill={series.color}
                stroke="#ffffff"
                strokeWidth="1.5"
              >
                <title>{`${p.label} ${series.label}: ${p.val.toFixed(2)} mph`}</title>
              </circle>
              <circle cx={xFor(p.idx)} cy={yFor(p.val)} r={12} fill="transparent" />
            </g>
          );
        })}
        <text
          x={xFor(lastPt.idx)}
          y={Math.max(14, yFor(lastPt.val) - 8)}
          textAnchor={lastPt.idx >= monthly.length - 2 ? 'end' : 'middle'}
          fontSize="10"
          fontWeight="700"
          fill={series.color}
        >
          {lastPt.val.toFixed(1)} mph
        </text>
      </g>
    );
  };

  return (
    <div className="endurance-chart-wrap">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        width="100%"
        role="img"
        aria-label={`2026 monthly average speed trend chart for ${seriesA.label} and ${seriesB.label} in miles per hour`}
        className="endurance-svg-chart"
      >
        {yTicks.map((t) => {
          const y = yFor(t);
          return (
            <g key={t}>
              <line
                x1={pad.left}
                x2={width - pad.right}
                y1={y}
                y2={y}
                stroke="#dee2e6"
                strokeDasharray="3 3"
              />
              <text x={pad.left - 7} y={y + 4} textAnchor="end" fontSize="10" fill="#495057">
                {t.toFixed(1)}
              </text>
            </g>
          );
        })}

        <text x={8} y={pad.top - 6} fontSize="9.5" fontWeight="600" fill="#495057">
          mph
        </text>

        {renderSeries(seriesA)}
        {renderSeries(seriesB)}

        {monthly.map((m, i) => (
          <text
            key={m.month}
            x={xFor(i)}
            y={height - 10}
            textAnchor="middle"
            fontSize="10"
            fontWeight={i === activeMIdx ? '700' : '400'}
            fill={i === activeMIdx ? '#0a58ca' : '#495057'}
            style={{ cursor: 'pointer' }}
            onClick={() => setSelectedMonthIdx(i)}
          >
            {m.label}
          </text>
        ))}
      </svg>

      {activeMonth && (
        <div className="chart-inspector-bar" data-snapshot-mask>
          <span>
            <strong>{activeMonth.label} 2026</strong> • {seriesA.label}:{' '}
            <strong>
              {activeMonth[seriesA.key]
                ? `${Number(activeMonth[seriesA.key]).toFixed(2)} mph`
                : '—'}
            </strong>{' '}
            • {seriesB.label}:{' '}
            <strong>
              {activeMonth[seriesB.key]
                ? `${Number(activeMonth[seriesB.key]).toFixed(2)} mph`
                : '—'}
            </strong>
          </span>
          <span className="text-muted">Tap any month point to inspect</span>
        </div>
      )}
    </div>
  );
};

/**
 * Accessible stacked bar chart for the 2026 Monthly Endurance Tracker across all 4 modalities.
 * Supports tap-on-bar month selection.
 */
export const MonthlyStackedBarChart = ({ months, selectedMonth, onSelectMonth }) => {
  if (!months || months.length === 0) return null;

  const width = 640;
  const height = 205;
  const pad = { top: 22, right: 16, bottom: 30, left: 38 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const maxMiles = Math.max(20, ...months.map((m) => Number(m.total_miles || 0)));
  const yMax = Math.ceil((maxMiles + 8) / 10) * 10;
  const slotW = plotW / months.length;
  const barW = Math.min(34, Math.max(16, slotW * 0.62));
  const yFor = (v) => pad.top + plotH - (v / yMax) * plotH;
  const yTicks = [0, Math.round(yMax / 2), yMax];
  const stackOrder = ['outdoor_run', 'treadmill_run', 'peloton', 'outdoor_cycle'];

  return (
    <div className="endurance-chart-wrap">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        width="100%"
        role="img"
        aria-label="2026 monthly endurance mileage stacked bar chart across Outdoor Run, Treadmill Run, Peloton, and Outdoor Cycle"
        className="endurance-svg-chart"
      >
        {yTicks.map((t) => {
          const y = yFor(t);
          return (
            <g key={t}>
              <line
                x1={pad.left}
                x2={width - pad.right}
                y1={y}
                y2={y}
                stroke="#dee2e6"
                strokeDasharray="3 3"
              />
              <text x={pad.left - 6} y={y + 4} textAnchor="end" fontSize="10" fill="#495057">
                {t}
              </text>
            </g>
          );
        })}

        <text x={6} y={pad.top - 7} fontSize="9.5" fontWeight="600" fill="#495057">
          mi
        </text>

        {months.map((m, idx) => {
          const centerX = pad.left + slotW * idx + slotW / 2;
          const x = centerX - barW / 2;
          const isSelected = m.month === selectedMonth;
          let cumMiles = 0;

          return (
            <g
              key={m.month}
              style={{ cursor: onSelectMonth ? 'pointer' : 'default' }}
              onClick={() => onSelectMonth && onSelectMonth(m.month)}
            >
              <rect
                x={centerX - slotW * 0.44}
                y={pad.top - 4}
                width={slotW * 0.88}
                height={plotH + 24}
                fill={isSelected ? 'rgba(10, 88, 202, 0.09)' : 'transparent'}
                rx="4"
              >
                <title>{`${m.full_label || m.label}: ${m.total_miles} mi (${m.total_sessions} sessions)`}</title>
              </rect>
              {stackOrder.map((modKey) => {
                const segMiles = Number(m[modKey]?.miles || 0);
                if (segMiles <= 0) return null;
                const yBottom = yFor(cumMiles);
                cumMiles += segMiles;
                const yTop = yFor(cumMiles);
                const h = Math.max(1.5, yBottom - yTop);
                return (
                  <rect
                    key={modKey}
                    x={x}
                    y={yTop}
                    width={barW}
                    height={h}
                    fill={MODALITY_COLORS[modKey]}
                    rx="1.5"
                  />
                );
              })}
              {m.total_miles > 0 && (
                <text
                  x={centerX}
                  y={Math.max(13, yFor(m.total_miles) - 5)}
                  textAnchor="middle"
                  fontSize="9.5"
                  fontWeight={isSelected ? '700' : '600'}
                  fill={isSelected ? '#0a58ca' : '#212529'}
                >
                  {Math.round(m.total_miles)}
                </text>
              )}
              <text
                x={centerX}
                y={height - 10}
                textAnchor="middle"
                fontSize="10"
                fontWeight={isSelected ? '700' : '500'}
                fill={isSelected ? '#0a58ca' : '#495057'}
              >
                {m.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

/**
 * Accessible responsive SVG Fitness (CTL 42d) / Fatigue (ATL 7d) / Form (TSB) Chart
 * Helps time the April 17, 2027 Half Marathon taper into the +5 to +25 Race Fresh corridor.
 */
export const FitnessFormChart = ({ curve }) => {
  const points = curve?.points || [];
  const [selectedIdx, setSelectedIdx] = useState(() => Math.max(0, points.length - 1));

  if (points.length === 0) return null;

  const safeIdx = Math.min(selectedIdx, points.length - 1);
  const activePt = points[safeIdx] || points[points.length - 1];

  const width = 640;
  const height = 220;
  const pad = { top: 20, right: 24, bottom: 30, left: 44 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const allVals = points.flatMap((p) => [
    Number(p.ctl || 0),
    Number(p.atl || 0),
    Number(p.tsb || 0),
  ]);
  const yMin = Math.min(-25, Math.floor((Math.min(...allVals) - 5) / 10) * 10);
  const yMax = Math.max(45, Math.ceil((Math.max(...allVals) + 5) / 10) * 10);

  const xFor = (i) =>
    points.length === 1 ? pad.left + plotW / 2 : pad.left + (i / (points.length - 1)) * plotW;
  const yFor = (v) => pad.top + plotH - ((v - yMin) / Math.max(1, yMax - yMin)) * plotH;

  const ctlPoly = points.map((p, i) => `${xFor(i).toFixed(1)},${yFor(p.ctl).toFixed(1)}`).join(' ');
  const atlPoly = points.map((p, i) => `${xFor(i).toFixed(1)},${yFor(p.atl).toFixed(1)}`).join(' ');
  const tsbPoly = points.map((p, i) => `${xFor(i).toFixed(1)},${yFor(p.tsb).toFixed(1)}`).join(' ');

  const yTicks = [yMin, 0, Math.round(yMax / 2), yMax];
  const taperTop = yFor(Math.min(yMax, 25));
  const taperBottom = yFor(Math.max(yMin, 5));

  return (
    <div className="endurance-chart-wrap">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        width="100%"
        role="img"
        aria-label={`Fitness CTL ${curve.current_ctl}, Fatigue ATL ${curve.current_atl}, Form TSB ${curve.current_tsb} trend chart`}
        className="endurance-svg-chart"
      >
        {/* Race Fresh / Taper TSB Band (+5 to +25) */}
        <rect
          x={pad.left}
          y={taperTop}
          width={plotW}
          height={Math.max(4, taperBottom - taperTop)}
          fill="rgba(20, 108, 67, 0.12)"
          rx="2"
        />
        <text
          x={pad.left + 6}
          y={Math.max(pad.top + 10, taperTop + 11)}
          fontSize="9"
          fontWeight="700"
          fill="#146c43"
        >
          Taper Freshness Band (+5 to +25 TSB)
        </text>

        {/* Horizontal grid + zero baseline */}
        {yTicks.map((t) => {
          const y = yFor(t);
          const isZero = t === 0;
          return (
            <g key={t}>
              <line
                x1={pad.left}
                x2={width - pad.right}
                y1={y}
                y2={y}
                stroke={isZero ? '#64748b' : '#dee2e6'}
                strokeWidth={isZero ? '1.1' : '0.8'}
                strokeDasharray={isZero ? '4 3' : '2 2'}
              />
              <text
                x={pad.left - 7}
                y={y + 3.5}
                textAnchor="end"
                fontSize="9.5"
                fill="#495057"
                fontWeight={isZero ? '700' : '400'}
              >
                {t}
              </text>
            </g>
          );
        })}

        {/* Series Polylines */}
        {points.length > 1 && (
          <>
            <polyline
              fill="none"
              stroke="#0a58ca"
              strokeWidth="2.4"
              strokeLinejoin="round"
              points={ctlPoly}
            />
            <polyline
              fill="none"
              stroke="#b03200"
              strokeWidth="2.0"
              strokeDasharray="5 3"
              strokeLinejoin="round"
              points={atlPoly}
            />
            <polyline
              fill="none"
              stroke="#146c43"
              strokeWidth="2.0"
              strokeLinejoin="round"
              points={tsbPoly}
            />
          </>
        )}

        {/* Interactive inspection targets */}
        {points.map((pt, i) => {
          const cx = xFor(i);
          const isSel = i === safeIdx;
          const showX =
            i === 0 ||
            i === points.length - 1 ||
            i % Math.max(1, Math.floor(points.length / 5)) === 0;
          return (
            <g
              key={`${pt.date}-${i}`}
              style={{ cursor: 'pointer' }}
              onClick={() => setSelectedIdx(i)}
            >
              {isSel && (
                <line
                  x1={cx}
                  x2={cx}
                  y1={pad.top}
                  y2={pad.top + plotH}
                  stroke="#0a58ca"
                  strokeWidth="1"
                  strokeDasharray="3 2"
                />
              )}
              <circle
                cx={cx}
                cy={yFor(pt.ctl)}
                r={isSel ? 4.8 : 2.5}
                fill="#0a58ca"
                stroke="#fff"
                strokeWidth="1.2"
              />
              <circle
                cx={cx}
                cy={yFor(pt.atl)}
                r={isSel ? 4.4 : 2.2}
                fill="#b03200"
                stroke="#fff"
                strokeWidth="1.1"
              />
              <circle
                cx={cx}
                cy={yFor(pt.tsb)}
                r={isSel ? 4.4 : 2.2}
                fill="#146c43"
                stroke="#fff"
                strokeWidth="1.1"
              />
              <rect x={cx - 8} y={pad.top} width="16" height={plotH} fill="transparent" />
              {showX && (
                <text
                  x={cx}
                  y={height - 9}
                  textAnchor={i === 0 ? 'start' : i === points.length - 1 ? 'end' : 'middle'}
                  fontSize="9.5"
                  fill="#495057"
                >
                  {pt.label}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      <div className="d-flex flex-wrap gap-3 small px-1 mt-1">
        <span>
          <strong style={{ color: '#0a58ca' }}>● Fitness (CTL 42d):</strong> {curve.current_ctl}
        </span>
        <span>
          <strong style={{ color: '#b03200' }}>● Fatigue (ATL 7d):</strong> {curve.current_atl}
        </span>
        <span>
          <strong style={{ color: '#146c43' }}>● Form (TSB):</strong>{' '}
          {curve.current_tsb > 0 ? `+${curve.current_tsb}` : curve.current_tsb}
        </span>
      </div>

      {activePt && (
        <div className="chart-inspector-bar" data-snapshot-mask>
          <span>
            <strong>{activePt.date}</strong> • Fitness <strong>{activePt.ctl}</strong> • Fatigue{' '}
            <strong>{activePt.atl}</strong> • Form{' '}
            <strong>{activePt.tsb > 0 ? `+${activePt.tsb}` : activePt.tsb}</strong>
            {activePt.load > 0 ? ` • Day Load ${activePt.load}` : ''}
          </span>
          <span className="text-muted">Tap any date to inspect</span>
        </div>
      )}
    </div>
  );
};
