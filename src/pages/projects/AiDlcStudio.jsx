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

  const apps = aidlcData?.apps || [];
  const summary = aidlcData?.summary || {};

  const visibleApps = useMemo(() => {
    if (selectedSlug === 'all') return apps;
    return apps.filter((app) => app.slug === selectedSlug);
  }, [apps, selectedSlug]);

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
          Live feature-level changelog and roadmap progress across 5 gamepad-first C++20/SDL2 games
          built for Xbox One Dev Mode, Linux, Windows, and ARM64 handhelds—tracking what was added,
          updated, fixed, or removed without exposing source code.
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
        <div className="mb-3">
          <div className="small fw-bold text-uppercase aidlc-subtle mb-2">Select Game</div>
          <div className="d-flex flex-wrap gap-2">
            <button
              type="button"
              className={`aidlc-pill-btn ${selectedSlug === 'all' ? 'is-active' : ''}`}
              onClick={() => setSelectedSlug('all')}
              aria-pressed={selectedSlug === 'all'}
            >
              All 5 Games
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
      </section>

      {/* Per-Game Progress Cards */}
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
                      AI-DLC Issue Backlog ({openIssues.length} Open • {closedIssues.length} Closed)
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
    </Container>
  );
};

export default AiDlcStudio;
