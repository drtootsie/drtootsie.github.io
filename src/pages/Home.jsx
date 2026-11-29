import React, { useState } from 'react';
import { Row, Col, Button, Card, Badge } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import resumeData from '../data/resume.json';
import fitnessData from '../data/fitness_stats.json';
import blogPosts from '../data/posts.json';
import { useMetroPreferences, useLiveTileCycle } from '../context/MetroThemeContext';
import LiveTile from '../components/Metro/LiveTile';

const CORE_SKILL_LIMIT = 4;
const FEATURED_PROJECT_LIMIT = 4;

const IMPACT_TILE_COLORS = ['cobalt', 'teal', 'purple', 'emerald'];
const PROJECT_TILE_COLORS = ['indigo', 'orange', 'teal', 'plum', 'cobalt', 'slate'];

const HOME_TILE_CYCLE_CONFIG = [
  { id: 'impact-0', ms: 6500 },
  { id: 'impact-1', ms: 8500 },
  { id: 'impact-2', ms: 10500 },
  { id: 'impact-3', ms: 7500 },
  { id: 'endurance-live', ms: 7000 },
  { id: 'blog-live', ms: 9500 },
  { id: 'family-live', ms: 11000 },
  { id: 'games-live', ms: 8000 },
];

const Home = () => {
  const [expandedJobs, setExpandedJobs] = useState({});
  const [expandedSkills, setExpandedSkills] = useState({});
  const [showAllProjects, setShowAllProjects] = useState(false);

  const { lightCanvas, isPaused, toggleLightCanvas, togglePaused } = useMetroPreferences();
  const { flippedTiles, anyTileFlipped, toggleAllTiles } = useLiveTileCycle(HOME_TILE_CYCLE_CONFIG, true);

  const toggleJob = (index) => {
    setExpandedJobs((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  const allJobsExpanded =
    resumeData.work.length > 0 &&
    resumeData.work.every((job, idx) => !job.highlights?.length || expandedJobs[idx]);

  const toggleAllJobs = () => {
    if (allJobsExpanded) {
      setExpandedJobs({});
    } else {
      const next = {};
      resumeData.work.forEach((job, idx) => {
        if (job.highlights?.length) next[idx] = true;
      });
      setExpandedJobs(next);
    }
  };

  const toggleSkillCategory = (index) => {
    setExpandedSkills((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  const scrollToContact = () => {
    const el = document.getElementById('contact');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const visibleProjects = showAllProjects
    ? resumeData.projects || []
    : (resumeData.projects || []).slice(0, FEATURED_PROJECT_LIMIT);

  const newestPost = blogPosts[0];
  const scorecard = fitnessData?.scorecard || {};
  const todayMission = fitnessData?.today_mission || {};

  return (
    <div className="home-page">
      {/* ================================================================= */}
      {/* WINDOWS 8 START SCREEN: PORTFOLIO & LIVE APPS COCKPIT             */}
      {/* ================================================================= */}
      <section
        className={`metro-shell mb-4 mb-md-5 ${lightCanvas ? 'is-light-canvas' : ''}`}
        aria-label="Pepper Pancoast Windows 8 Start Screen"
      >
        <div className="metro-header">
          <div>
            <div className="tile-kicker" style={{ color: 'var(--metro-canvas-subtext)' }}>
              Start • PepperPancoast.com
            </div>
            <h1 className="metro-title">
              {resumeData.basics.name.split(' ')[0]}{' '}
              <strong>{resumeData.basics.name.split(' ').slice(1).join(' ')}</strong>
            </h1>
            <p className="metro-subtitle">
              {resumeData.basics.label} • Netsmart — Cloud Platforms, Healthcare Interoperability &amp; AI Systems
            </p>
          </div>

          <div className="metro-toolbar" role="group" aria-label="Start screen tile controls">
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
              onClick={toggleAllTiles}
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

        {/* Primary Asymmetric Windows 8 Live Tile Grid */}
        <div className="metro-grid">
          {/* Hero Identity Tile (2x2 Large Static Container so inner CTA buttons aren't nested in a button) */}
          <LiveTile as="div" size="large" color="cobalt" ariaLabel="Pepper Pancoast Profile Tile">
            <div className="tile-top-row">
              <span className="tile-kicker">Executive Engineering Leader</span>
              <span className="tile-badge-pill">Kansas City</span>
            </div>
            <div className="tile-body">
              <div className="home-hero-tile-layout">
                <div className="home-hero-avatar">
                  <img src="./images/bio-photo.jpg" alt={resumeData.basics.name} />
                </div>
                <div style={{ flex: '1 1 180px' }}>
                  <div className="tile-kpi-sm mb-1">{resumeData.basics.label}</div>
                  <div className="tile-detail">
                    Scaling enterprise AWS cloud platforms, national healthcare interoperability, and AI-native engineering teams across the US &amp; India.
                  </div>
                </div>
              </div>
              <div className="d-flex flex-wrap gap-2 mt-3">
                <button type="button" className="metro-tile-cta-btn is-solid" onClick={scrollToContact}>
                  Get in Touch
                </button>
                <Link to="/projects/endurance-lab" className="metro-tile-cta-btn">
                  Endurance Lab 👟
                </Link>
                <Link to="/about" className="metro-tile-cta-btn">
                  About
                </Link>
                <Link to="/blog" className="metro-tile-cta-btn">
                  Blog
                </Link>
              </div>
            </div>
            <div className="tile-footer">
              <span className="tile-label">Profile &amp; Mission</span>
              <span className="tile-tap-hint">Netsmart • CareFabric</span>
            </div>
          </LiveTile>

          {/* Live Telemetry Tile: Endurance Lab (Wide 2x1) */}
          <LiveTile
            as="link"
            to="/projects/endurance-lab"
            size="wide"
            color="teal"
            flipped={Boolean(flippedTiles['endurance-live'])}
            ariaLabel="Open Endurance Lab Live Telemetry Cockpit"
            front={
              <>
                <div className="tile-top-row">
                  <span className="tile-kicker">Live Garmin Telemetry</span>
                  <span className="tile-badge-pill" data-snapshot-mask>
                    VO2 {scorecard.vo2_max || 45.8}
                  </span>
                </div>
                <div className="tile-body">
                  <div className="tile-kpi-sm" data-snapshot-mask>
                    {todayMission.days_to_race ?? 140}d to Sub-2:00 HM
                  </div>
                  <div className="tile-detail" data-snapshot-mask>
                    {scorecard.total_endurance_miles_2026 || 504} mi YTD • {scorecard.primary_shoe || 'Whitin Barefoot'} • ACWR {scorecard.acwr_weighted || '1.3'}
                  </div>
                </div>
                <div className="tile-footer">
                  <span className="tile-label">Endurance Lab 👟</span>
                  <span className="tile-tap-hint">Open Cockpit →</span>
                </div>
              </>
            }
            back={
              <>
                <div className="tile-top-row">
                  <span className="tile-kicker">Zero-Drop Performance Lab</span>
                  <span className="tile-badge-pill">Dual-Option</span>
                </div>
                <div className="tile-body">
                  <div className="tile-kpi-sm">ACWR Sim &amp; Split Planner</div>
                  <div className="tile-detail">
                    CTL/ATL/TSB Fitness Curve, 7-Day Compliance, Treadmill Converter &amp; Celiac-Safe Fueling
                  </div>
                </div>
                <div className="tile-footer">
                  <span className="tile-label">Endurance Lab 👟</span>
                  <span className="tile-tap-hint">Launch App →</span>
                </div>
              </>
            }
          />

          {/* Live News Tile: Latest Blog Post (Wide 2x1) */}
          <LiveTile
            as="link"
            to="/blog"
            size="wide"
            color="purple"
            flipped={Boolean(flippedTiles['blog-live'])}
            ariaLabel="Open Engineering Blog and Latest Thoughts"
            front={
              <>
                <div className="tile-top-row">
                  <span className="tile-kicker">Latest Blog Post</span>
                  <span className="tile-badge-pill">{blogPosts.length} Articles</span>
                </div>
                <div className="tile-body">
                  <div className="tile-kpi-sm" style={{ fontSize: '1.15rem' }}>
                    {newestPost?.title || 'Engineering & AI Notes'}
                  </div>
                  <div className="tile-detail">
                    {newestPost?.summary?.slice(0, 105)}…
                  </div>
                </div>
                <div className="tile-footer">
                  <span className="tile-label">Engineering Blog</span>
                  <span className="tile-tap-hint">Read Articles →</span>
                </div>
              </>
            }
            back={
              <>
                <div className="tile-top-row">
                  <span className="tile-kicker">Topics &amp; Write-Ups</span>
                  <span className="tile-badge-pill">AI + Cloud</span>
                </div>
                <div className="tile-body">
                  <div className="tile-kpi-sm">Applied Systems Engineering</div>
                  <div className="tile-detail">
                    AWS Fargate Monorepos, WCAG 2.1 AA Testing, Playwright Diffs, Health Telemetry &amp; Metro UI
                  </div>
                </div>
                <div className="tile-footer">
                  <span className="tile-label">Engineering Blog</span>
                  <span className="tile-tap-hint">Browse All →</span>
                </div>
              </>
            }
          />

          {/* 4 Live Executive Impact Tiles (1x1 Small each -> clean 4-col row) */}
          {(resumeData.impactMetrics || []).map((metric, idx) => (
            <LiveTile
              key={metric.label}
              as="button"
              onClick={toggleAllTiles}
              size="small"
              color={IMPACT_TILE_COLORS[idx % IMPACT_TILE_COLORS.length]}
              flipped={Boolean(flippedTiles[`impact-${idx}`])}
              ariaLabel={`${metric.label}: ${metric.value}. ${metric.detail}`}
              front={
                <>
                  <div className="tile-top-row">
                    <span className="tile-kicker">Impact</span>
                  </div>
                  <div className="tile-body">
                    <div className="tile-kpi">
                      <strong>{metric.value}</strong>
                    </div>
                    <div className="tile-detail">{metric.label}</div>
                  </div>
                  <div className="tile-footer">
                    <span className="tile-label">Leadership</span>
                  </div>
                </>
              }
              back={
                <>
                  <div className="tile-top-row">
                    <span className="tile-kicker">{metric.label}</span>
                  </div>
                  <div className="tile-body">
                    <div className="tile-kpi-sm">{metric.value}</div>
                    <div className="tile-detail">{metric.detail}</div>
                  </div>
                  <div className="tile-footer">
                    <span className="tile-label">Verified Scale</span>
                  </div>
                </>
              }
            />
          ))}

          {/* Quick-Launch Family & Apps Row */}
          <LiveTile
            as="link"
            to="/hub"
            size="wide"
            color="orange"
            flipped={Boolean(flippedTiles['family-live'])}
            ariaLabel="Open Family Fun Hub"
            front={
              <>
                <div className="tile-top-row">
                  <span className="tile-kicker">Pancoast Family Apps</span>
                  <span className="tile-badge-pill">Interactive</span>
                </div>
                <div className="tile-body">
                  <div className="tile-kpi-sm">Family Fun Hub 🚀</div>
                  <div className="tile-detail">Puggle Patrol, Adventure Log, Celiac-Safe Mocktail Mixer &amp; Kids Corner</div>
                </div>
                <div className="tile-footer">
                  <span className="tile-label">Family Hub</span>
                  <span className="tile-tap-hint">Launch →</span>
                </div>
              </>
            }
            back={
              <>
                <div className="tile-top-row">
                  <span className="tile-kicker">Dad-Built Tools</span>
                  <span className="tile-badge-pill">100% GF</span>
                </div>
                <div className="tile-body">
                  <div className="tile-kpi-sm">Stories, Puzzles &amp; Games</div>
                  <div className="tile-detail">AI Story Studio, Kids Corner Mini-Games &amp; Gluten-Free Mocktails</div>
                </div>
                <div className="tile-footer">
                  <span className="tile-label">Family Hub</span>
                  <span className="tile-tap-hint">Explore →</span>
                </div>
              </>
            }
          />

          <LiveTile
            as="link"
            to="/projects/murdoku"
            size="small"
            color="crimson"
            flipped={Boolean(flippedTiles['games-live'])}
            ariaLabel="Play Murdoku Logic Grid Puzzle"
            front={
              <>
                <div className="tile-top-row">
                  <span className="tile-kicker">Puzzle</span>
                  <span className="tile-badge-pill">9×9</span>
                </div>
                <div className="tile-body">
                  <div className="tile-kpi-sm">Murdoku 🧩</div>
                  <div className="tile-detail">Whodunit deduction grid</div>
                </div>
                <div className="tile-footer">
                  <span className="tile-label">Play Now →</span>
                </div>
              </>
            }
            back={
              <>
                <div className="tile-top-row">
                  <span className="tile-kicker">Also Play</span>
                </div>
                <div className="tile-body">
                  <div className="tile-kpi-sm">Logic Engine</div>
                  <div className="tile-detail">Room clues, suspects &amp; furniture constraints</div>
                </div>
                <div className="tile-footer">
                  <span className="tile-label">Murdoku →</span>
                </div>
              </>
            }
          />

          <LiveTile
            as="link"
            to="/projects/clue"
            size="small"
            color="slate"
            ariaLabel="Open Clue Investigator Deduction Engine"
            front={
              <>
                <div className="tile-top-row">
                  <span className="tile-kicker">Strategy</span>
                  <span className="tile-badge-pill">Rule of 3</span>
                </div>
                <div className="tile-body">
                  <div className="tile-kpi-sm">Clue Solver 🔎</div>
                  <div className="tile-detail">Multi-turn probability &amp; hand deduction</div>
                </div>
                <div className="tile-footer">
                  <span className="tile-label">Launch →</span>
                </div>
              </>
            }
          />
        </div>

        {/* Featured Projects Live Tile Group */}
        <div className="metro-group-heading">
          <span>Featured Work &amp; Side Projects</span>
          {(resumeData.projects?.length || 0) > FEATURED_PROJECT_LIMIT && (
            <button
              type="button"
              className="metro-ctrl-btn"
              onClick={() => setShowAllProjects((prev) => !prev)}
            >
              {showAllProjects ? 'Show fewer' : `View all ${resumeData.projects.length} projects →`}
            </button>
          )}
        </div>

        <div className="metro-grid">
          {visibleProjects.map((project, index) => {
            const isInternal = Boolean(project.url && project.url.startsWith('/#/'));
            const internalPath = isInternal ? project.url.slice(2) : null;
            const tileAs = isInternal ? 'link' : project.url && project.url !== '#' ? 'a' : 'div';
            return (
              <LiveTile
                key={project.name}
                as={tileAs}
                to={internalPath || undefined}
                href={!isInternal && project.url && project.url !== '#' ? project.url : undefined}
                size="wide"
                color={PROJECT_TILE_COLORS[index % PROJECT_TILE_COLORS.length]}
                ariaLabel={`${project.name}: ${project.description}`}
              >
                <div className="tile-top-row">
                  <span className="tile-kicker">{project.keywords?.[0] || 'Project'}</span>
                  <span className="tile-badge-pill">{project.linkLabel || 'Featured'}</span>
                </div>
                <div className="tile-body">
                  <div className="tile-kpi-sm" style={{ fontSize: '1.15rem' }}>
                    {project.name}
                  </div>
                  <div className="tile-detail">{project.description}</div>
                </div>
                <div className="tile-footer">
                  <span className="tile-label">
                    {(project.keywords || []).slice(0, 3).join(' • ')}
                  </span>
                  <span className="tile-tap-hint">{isInternal ? 'Open →' : 'View ↗'}</span>
                </div>
              </LiveTile>
            );
          })}
        </div>
      </section>

      {/* Collapsible Career Timeline (Metro Flat Surface) */}
      <section className="py-4 px-3 px-md-4 mb-4 mb-md-5 bg-light border rounded-1">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
          <div>
            <h2 className="h3 fw-bold mb-0">Career Timeline</h2>
            <div className="text-muted small">Tap any role to view impact highlights</div>
          </div>
          <Button variant="outline-primary" size="sm" onClick={toggleAllJobs}>
            {allJobsExpanded ? 'Collapse All' : 'Expand All'}
          </Button>
        </div>

        <div className="d-flex flex-column gap-2">
          {resumeData.work.map((job, index) => {
            const hasHighlights = Boolean(job.highlights && job.highlights.length > 0);
            const isOpen = Boolean(expandedJobs[index]);
            return (
              <div key={index}>
                <button
                  type="button"
                  className="timeline-card-btn"
                  style={{ borderRadius: '2px', borderLeft: '4px solid #005a9e' }}
                  onClick={() => hasHighlights && toggleJob(index)}
                  aria-expanded={hasHighlights ? isOpen : undefined}
                >
                  <div className="d-flex justify-content-between align-items-start gap-2">
                    <div>
                      <div className="fw-bold text-dark">{job.position}</div>
                      <div className="small">
                        <span className="text-primary fw-semibold">{job.name}</span>
                        <span className="text-muted"> • {job.startDate} – {job.endDate}</span>
                      </div>
                    </div>
                    {hasHighlights && (
                      <Badge bg={isOpen ? 'primary' : 'light'} text={isOpen ? 'white' : 'dark'} className="border flex-shrink-0">
                        {isOpen ? 'Hide ▴' : `${job.highlights.length} details ▾`}
                      </Badge>
                    )}
                  </div>
                  {isOpen && (
                    <div className="mt-2 pt-2 border-top">
                      <p className="text-muted small mb-2">{job.summary}</p>
                      <ul className="small text-secondary ps-3 mb-0">
                        {job.highlights.map((highlight, hIndex) => (
                          <li key={hIndex} className="mb-1">
                            {highlight}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Core Skills (Trimmed to Top 4 per Category + Expand) */}
      <section className="mb-4 mb-md-5">
        <h2 className="h3 fw-bold mb-3">Core Expertise</h2>
        <Row className="g-3">
          {resumeData.skills.map((skillCategory, index) => {
            const isExpanded = Boolean(expandedSkills[index]);
            const extraCount = Math.max(0, skillCategory.keywords.length - CORE_SKILL_LIMIT);
            const shownKeywords = isExpanded
              ? skillCategory.keywords
              : skillCategory.keywords.slice(0, CORE_SKILL_LIMIT);
            return (
              <Col xs={12} md={4} key={index}>
                <Card className="h-100 shadow-sm bg-white metro-flat-card" style={{ borderTop: '4px solid #005a9e' }}>
                  <Card.Body className="p-3">
                    <Card.Title className="fw-bold h6 mb-2">{skillCategory.name}</Card.Title>
                    <div className="d-flex flex-wrap gap-1">
                      {shownKeywords.map((keyword, kIndex) => (
                        <Badge bg="secondary" className="fw-normal py-1 px-2" key={kIndex}>
                          {keyword}
                        </Badge>
                      ))}
                      {extraCount > 0 && (
                        <button
                          type="button"
                          onClick={() => toggleSkillCategory(index)}
                          className="badge bg-light text-primary border border-primary-subtle py-1 px-2"
                          style={{ cursor: 'pointer' }}
                        >
                          {isExpanded ? 'Less' : `+${extraCount} more`}
                        </button>
                      )}
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            );
          })}
        </Row>
      </section>

      {/* Education + Contact Metro Tiles */}
      <Row className="g-3 mb-4" id="contact">
        <Col xs={12} md={5}>
          {resumeData.education.map((edu, index) => (
            <div className="trophy-tile accent-slate" key={index}>
              <div className="tile-kicker">Education</div>
              <div className="h5 fw-bold mt-2 mb-1">{edu.institution}</div>
              <div className="small" style={{ color: 'rgba(255,255,255,0.92)' }}>
                {edu.studyType}, {edu.area}
              </div>
              <div className="small mt-1" style={{ color: 'rgba(255,255,255,0.86)' }}>
                {edu.startDate} – {edu.endDate}
              </div>
            </div>
          ))}
        </Col>
        <Col xs={12} md={7}>
          <div className="trophy-tile accent-cobalt">
            <div className="tile-kicker">Connect</div>
            <h2 className="h4 fw-bold mt-1 mb-1 text-white">Get In Touch</h2>
            <p className="small mb-3" style={{ color: 'rgba(255,255,255,0.92)' }}>
              Interested in collaborating, healthcare cloud architecture, or AI engineering workflows?
            </p>
            <div className="d-flex flex-wrap gap-2">
              <a className="metro-tile-cta-btn is-solid" href={`mailto:${resumeData.basics.email}`}>
                Email Me
              </a>
              {resumeData.basics.profiles.map((profile, index) => (
                <a
                  key={index}
                  className="metro-tile-cta-btn"
                  href={profile.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {profile.network} ↗
                </a>
              ))}
            </div>
          </div>
        </Col>
      </Row>
    </div>
  );
};

export default Home;
