import React, { useMemo, useState } from 'react';
import { Container, Row, Col } from 'react-bootstrap';
import aidlcData from '../../data/aidlc_progress.json';
import './AiDlcStudio.css';

const CHANGE_FILTERS = ['All', 'Added', 'Updated', 'Fixed', 'Removed', 'Platform & CI'];

function getTagClass(changeType) {
  switch (changeType) {
    case 'Added':
      return 'is-added';
    case 'Fixed':
      return 'is-fixed';
    case 'Removed':
      return 'is-removed';
    case 'Updated':
      return 'is-updated';
    default:
      return 'is-platform';
  }
}

function getBuildBadgeClass(conclusion) {
  if (conclusion === 'success') return 'aidlc-badge-pass';
  if (conclusion === 'failure') return 'aidlc-badge-fail';
  return 'aidlc-badge-warn';
}

const AiDlcStudio = () => {
  const [selectedSlug, setSelectedSlug] = useState('all');
  const [changeFilter, setChangeFilter] = useState('All');
  const [viewMode, setViewMode] = useState('changelog');

  const apps = aidlcData?.apps || [];
  const summary = aidlcData?.summary || {};

  const visibleApps = useMemo(() => {
    if (selectedSlug === 'all') return apps;
    return apps.filter((app) => app.slug === selectedSlug);
  }, [apps, selectedSlug]);

  const roadmapBoard = useMemo(() => {
    const nowItems = [];
    const nextItems = [];
    const laterItems = [];

    visibleApps.forEach((app) => {
      (app.roadmap?.shipped || []).forEach((feat) => {
        nowItems.push({ game: app.name, kind: 'Shipped', ...feat });
      });
      (app.issues || [])
        .filter((i) => i.stage === 'active')
        .forEach((issue) => {
          nowItems.push({
            game: app.name,
            kind: 'In Progress',
            title: `#${issue.number} ${issue.title}`,
            detail: 'Active AI-DLC Bolt',
            category: 'AI-DLC Active',
          });
        });

      const queued = app.roadmap?.queued || [];
      queued.slice(0, 3).forEach((feat) => {
        nextItems.push({ game: app.name, kind: 'Up Next', ...feat });
      });
      queued.slice(3).forEach((feat) => {
        laterItems.push({ game: app.name, kind: 'Later', ...feat });
      });
    });

    return { nowItems, nextItems, laterItems };
  }, [visibleApps]);

  return (
    <Container className="py-4 py-md-5">
      {/* Executive TL;DR Hero */}
      <section className="aidlc-hero mb-4" aria-label="AI-DLC Game Studio Overview">
        <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-2">
          <div className="aidlc-hero-kicker">AI-DLC Feature &amp; Release Tracker</div>
          <span className="aidlc-badge-neutral" data-snapshot-mask>
            Updated {aidlcData.generated_date}
          </span>
        </div>
        <h1 className="h2 fw-bold mb-2">AI-DLC Game Studio</h1>
        <p className="aidlc-hero-subtitle mb-4">
          Live feature-level changelog and roadmap progress across {apps.length} gamepad-first
          C++20/SDL2 games built for Xbox One Dev Mode, Linux, Windows, and ARM64 handhelds—tracking
          what was added, updated, fixed, or removed without exposing source code.
        </p>

        <div className="aidlc-stat-grid">
          <div className="aidlc-stat-card">
            <div className="aidlc-stat-value" data-snapshot-mask>
              {summary.total_games ?? apps.length}
            </div>
            <div className="aidlc-stat-label">Active Game Projects</div>
          </div>
          <div className="aidlc-stat-card">
            <div className="aidlc-stat-value" data-snapshot-mask>
              {summary.total_features_shipped ?? 0}
            </div>
            <div className="aidlc-stat-label">Features Shipped</div>
          </div>
          <div className="aidlc-stat-card">
            <div className="aidlc-stat-value" data-snapshot-mask>
              {summary.total_features_queued ?? 0}
            </div>
            <div className="aidlc-stat-label">Roadmap Features Queued</div>
          </div>
          <div className="aidlc-stat-card">
            <div className="aidlc-stat-value" data-snapshot-mask>
              {summary.total_open_issues ?? 0}
            </div>
            <div className="aidlc-stat-label">Open AI-DLC Ideas</div>
          </div>
        </div>
      </section>

      {/* Filters */}
      <section className="aidlc-filter-bar mb-4" aria-label="Filter games and changelog entries">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-3">
          <div>
            <div className="small fw-bold text-uppercase aidlc-subtle mb-2">View Mode</div>
            <div className="d-flex flex-wrap gap-2">
              <button
                type="button"
                className={`aidlc-pill-btn ${viewMode === 'changelog' ? 'is-active' : ''}`}
                onClick={() => setViewMode('changelog')}
                aria-pressed={viewMode === 'changelog'}
              >
                Changelog &amp; Game Cards
              </button>
              <button
                type="button"
                className={`aidlc-pill-btn ${viewMode === 'roadmap' ? 'is-active' : ''}`}
                onClick={() => setViewMode('roadmap')}
                aria-pressed={viewMode === 'roadmap'}
              >
                Product Roadmap (Now / Next / Later)
              </button>
            </div>
          </div>
        </div>

        <div className={viewMode === 'changelog' ? 'mb-3' : ''}>
          <div className="small fw-bold text-uppercase aidlc-subtle mb-2">Select Game</div>
          <div className="d-flex flex-wrap gap-2">
            <button
              type="button"
              className={`aidlc-pill-btn ${selectedSlug === 'all' ? 'is-active' : ''}`}
              onClick={() => setSelectedSlug('all')}
              aria-pressed={selectedSlug === 'all'}
            >
              All {apps.length} Games
            </button>
            {apps.map((app) => (
              <button
                key={app.slug}
                type="button"
                className={`aidlc-pill-btn ${selectedSlug === app.slug ? 'is-active' : ''}`}
                onClick={() => setSelectedSlug(app.slug)}
                aria-pressed={selectedSlug === app.slug}
              >
                {app.name}
              </button>
            ))}
          </div>
        </div>

        {viewMode === 'changelog' && (
          <div>
            <div className="small fw-bold text-uppercase aidlc-subtle mb-2">
              Changelog Filter (Added / Updated / Fixed / Removed)
            </div>
            <div className="d-flex flex-wrap gap-2">
              {CHANGE_FILTERS.map((filter) => (
                <button
                  key={filter}
                  type="button"
                  className={`aidlc-pill-btn ${changeFilter === filter ? 'is-active' : ''}`}
                  onClick={() => setChangeFilter(filter)}
                  aria-pressed={changeFilter === filter}
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      {viewMode === 'roadmap' ? (
        <section className="aidlc-roadmap-grid mb-4" aria-label="Product Roadmap Board">
          <div className="aidlc-roadmap-col">
            <div className="aidlc-roadmap-col-head">
              <h2 className="h5 fw-bold aidlc-game-title mb-0">Now — Shipped &amp; Active</h2>
              <span className="aidlc-badge-pass" data-snapshot-mask>
                {roadmapBoard.nowItems.length}
              </span>
            </div>
            <div className="aidlc-roadmap-list">
              {roadmapBoard.nowItems.map((item, idx) => (
                <div key={`now-${idx}`} className="aidlc-roadmap-item">
                  <div className="d-flex flex-wrap justify-content-between gap-1 mb-1">
                    <span className="small fw-bold aidlc-subtle">{item.game}</span>
                    <span
                      className={item.kind === 'Shipped' ? 'aidlc-badge-pass' : 'aidlc-badge-warn'}
                    >
                      {item.kind}
                    </span>
                  </div>
                  <div className="fw-bold small">{item.title}</div>
                  {item.detail && <div className="small aidlc-subtle mt-1">{item.detail}</div>}
                </div>
              ))}
            </div>
          </div>

          <div className="aidlc-roadmap-col">
            <div className="aidlc-roadmap-col-head">
              <h2 className="h5 fw-bold aidlc-game-title mb-0">Next — Upcoming Milestones</h2>
              <span className="aidlc-badge-warn" data-snapshot-mask>
                {roadmapBoard.nextItems.length}
              </span>
            </div>
            <div className="aidlc-roadmap-list">
              {roadmapBoard.nextItems.map((item, idx) => (
                <div key={`next-${idx}`} className="aidlc-roadmap-item">
                  <div className="d-flex flex-wrap justify-content-between gap-1 mb-1">
                    <span className="small fw-bold aidlc-subtle">{item.game}</span>
                    <span className="aidlc-badge-neutral">{item.category}</span>
                  </div>
                  <div className="fw-bold small">{item.title}</div>
                  {item.detail && <div className="small aidlc-subtle mt-1">{item.detail}</div>}
                </div>
              ))}
            </div>
          </div>

          <div className="aidlc-roadmap-col">
            <div className="aidlc-roadmap-col-head">
              <h2 className="h5 fw-bold aidlc-game-title mb-0">Later — Future Horizons</h2>
              <span className="aidlc-badge-neutral" data-snapshot-mask>
                {roadmapBoard.laterItems.length}
              </span>
            </div>
            <div className="aidlc-roadmap-list">
              {roadmapBoard.laterItems.map((item, idx) => (
                <div key={`later-${idx}`} className="aidlc-roadmap-item">
                  <div className="d-flex flex-wrap justify-content-between gap-1 mb-1">
                    <span className="small fw-bold aidlc-subtle">{item.game}</span>
                    <span className="aidlc-badge-neutral">{item.category}</span>
                  </div>
                  <div className="fw-bold small">{item.title}</div>
                  {item.detail && <div className="small aidlc-subtle mt-1">{item.detail}</div>}
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : (
        /* Per-Game Progress Cards */
        <div className="d-grid gap-4">
          {visibleApps.map((app) => {
            const filteredChanges =
              changeFilter === 'All'
                ? app.changelog
                : app.changelog.filter((c) => c.change_type === changeFilter);

            const openIssues = (app.issues || []).filter((i) => i.state === 'OPEN');
            const closedIssues = (app.issues || []).filter((i) => i.state === 'CLOSED');

            return (
              <article key={app.slug} className="aidlc-game-card">
                <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-2">
                  <div>
                    <div className="small fw-bold text-uppercase aidlc-subtle">
                      {app.genre} • {app.inspiration}
                    </div>
                    <h2 className="h4 aidlc-game-title mb-1">{app.name}</h2>
                    <p className="aidlc-subtle mb-2">{app.tagline}</p>
                  </div>
                  <div className="d-flex flex-wrap gap-2 align-items-center">
                    <span className="aidlc-badge-neutral">{app.input_mode}</span>
                    <span className="aidlc-badge-neutral" data-snapshot-mask>
                      {app.roadmap.shipped_count} / {app.roadmap.total} Shipped (
                      {app.roadmap.completion_pct}%)
                    </span>
                  </div>
                </div>

                {/* Progress Bar */}
                <div
                  className="aidlc-progress-track mb-3"
                  role="progressbar"
                  aria-valuenow={app.roadmap.completion_pct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`${app.name} roadmap completion`}
                >
                  <div
                    className="aidlc-progress-fill"
                    style={{
                      width: `${Math.max(app.roadmap.completion_pct, 4)}%`,
                      backgroundColor: app.accent || '#0b2545',
                    }}
                  />
                </div>

                {/* Multi-Platform CI Build Health */}
                {app.builds?.targets?.length > 0 && (
                  <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
                    <span className="small fw-bold aidlc-subtle">Build Targets:</span>
                    {app.builds.targets.map((target) => (
                      <span
                        key={target.id}
                        className={getBuildBadgeClass(target.conclusion)}
                        data-snapshot-mask
                      >
                        {target.label}: {target.conclusion}
                      </span>
                    ))}
                  </div>
                )}

                {/* AI-DLC Units if present */}
                {app.ai_dlc_units?.length > 0 && (
                  <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
                    <span className="small fw-bold aidlc-subtle">AI-DLC Specs:</span>
                    {app.ai_dlc_units.map((unit) => (
                      <span key={unit.slug} className="aidlc-badge-neutral" data-snapshot-mask>
                        {unit.title} ({unit.phase})
                      </span>
                    ))}
                  </div>
                )}

                {/* Feature Changelog (Added / Updated / Fixed / Removed) */}
                <div className="mb-3">
                  <h3 className="h6 fw-bold aidlc-game-title mb-2">
                    Feature Changelog ({filteredChanges.length})
                  </h3>
                  {filteredChanges.length === 0 ? (
                    <p className="small aidlc-subtle mb-0">
                      No {changeFilter.toLowerCase()} entries recorded yet for {app.name}.
                    </p>
                  ) : (
                    <ul className="aidlc-change-list">
                      {filteredChanges.slice(0, 8).map((entry, idx) => (
                        <li key={`${app.slug}-chg-${idx}`} className="aidlc-change-item">
                          <span className={`aidlc-change-tag ${getTagClass(entry.change_type)}`}>
                            {entry.change_type}
                          </span>
                          <span className="flex-grow-1">{entry.summary}</span>
                          <span className="small aidlc-subtle" data-snapshot-mask>
                            {entry.date}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* Progressive Disclosure: Shipped vs Queued Roadmap & AI-DLC Backlog */}
                <Row className="g-3">
                  <Col md={6}>
                    <details className="aidlc-details">
                      <summary data-snapshot-mask>
                        Feature Roadmap ({app.roadmap.shipped_count} Shipped •{' '}
                        {app.roadmap.queued_count} Queued)
                      </summary>
                      <div className="mt-2">
                        {app.roadmap.shipped.map((feat, idx) => (
                          <div key={`ship-${idx}`} className="aidlc-feature-row">
                            <span className="aidlc-badge-pass me-2">Shipped</span>
                            <strong>{feat.title}</strong>
                            {feat.detail ? ` — ${feat.detail}` : ''}
                          </div>
                        ))}
                        {app.roadmap.queued.map((feat, idx) => (
                          <div key={`queue-${idx}`} className="aidlc-feature-row">
                            <span className="aidlc-badge-neutral me-2">Queued</span>
                            <strong>{feat.title}</strong>
                            {feat.detail ? ` — ${feat.detail}` : ''}
                          </div>
                        ))}
                      </div>
                    </details>
                  </Col>
                  <Col md={6}>
                    <details className="aidlc-details">
                      <summary data-snapshot-mask>
                        AI-DLC Issue Backlog ({openIssues.length} Open • {closedIssues.length}{' '}
                        Closed)
                      </summary>
                      <div className="mt-2">
                        {openIssues.map((issue) => (
                          <div key={`issue-${issue.number}`} className="aidlc-feature-row">
                            <span className="aidlc-badge-warn me-2" data-snapshot-mask>
                              #{issue.number} {issue.stage}
                            </span>
                            <span>{issue.title}</span>
                          </div>
                        ))}
                        {closedIssues.map((issue) => (
                          <div key={`issue-${issue.number}`} className="aidlc-feature-row">
                            <span className="aidlc-badge-pass me-2" data-snapshot-mask>
                              #{issue.number} done
                            </span>
                            <span>{issue.title}</span>
                          </div>
                        ))}
                      </div>
                    </details>
                  </Col>
                </Row>
              </article>
            );
          })}
        </div>
      )}
    </Container>
  );
};

export default AiDlcStudio;
