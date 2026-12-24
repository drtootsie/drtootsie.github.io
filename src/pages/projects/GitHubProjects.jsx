import React from 'react';
import { Row, Col } from 'react-bootstrap';
import { Link } from 'react-router-dom';

const PLATFORM_PROJECTS = [
  {
    name: 'Healthcare Interop Tracker',
    category: 'Healthcare Interoperability',
    status: 'Live App',
    description: 'Live cockpit tracking ONC HTI, CMS-0057-F, Part 2, and TEFCA with Jira export.',
    internalTo: '/projects/fhir-radar',
    ctaLabel: 'Open Live Radar',
    tech: ['FHIR R4', 'TEFCA / QHIN', 'CMS-0057-F', '42 CFR Part 2', 'React', 'Python'],
  },
  {
    name: 'Personal Portfolio Site',
    category: 'Site & Telemetry',
    status: 'Public Repo',
    description: 'React site hosting FHIR Radar, Endurance Lab, Gaming DNA, and WCAG gates.',
    url: 'https://github.com/drtootsie/drtootsie.github.io',
    tech: ['React', 'Vite', 'Bootstrap', 'Vitest', 'Playwright', 'axe-core'],
  },
  {
    name: 'Turn-Based Besties Hub',
    category: 'Automated Media Pipeline',
    status: 'Public Repo',
    description: 'Podcast companion with daily GitHub Actions RSS sync and Playwright checks.',
    url: 'https://github.com/turnbasedbesties/turn-based-besties',
    liveUrl: 'https://turnbasedbesties.github.io/turn-based-besties/',
    tech: ['React', 'Vite', 'GitHub Actions', 'RSS Automation', 'Playwright'],
  },
  {
    name: 'GlutenShield Android App',
    category: 'Android & OCR',
    status: 'Android Build',
    description:
      'Native Kotlin app with CameraX barcode scanning and on-device OCR for Celiac safety.',
    liveUrl: './glutenshield/privacy.html',
    liveLabel: 'Privacy & App Overview',
    tech: ['Kotlin', 'Jetpack Compose', 'CameraX', 'ML Kit OCR', 'Android'],
  },
  {
    name: 'Bedtime Bridge App',
    category: 'Mobile & Cloud Telemetry',
    status: 'Private Repo',
    description:
      'Android circadian wake companion with synthesized audio, barcode missions, and APK CI.',
    tech: ['Kotlin', 'Jetpack Compose', 'Coroutines', 'GitHub Actions'],
  },
  {
    name: 'Monarch View POA',
    category: 'Community Web Platform',
    status: 'Prototype',
    description:
      'Community-first neighborhood portal with resident FAQs, ARC workflows, and board tools.',
    tech: ['Next.js', 'TypeScript', 'Tailwind CSS'],
  },
];

const INTERACTIVE_LABS = [
  {
    name: 'AI-DLC Game Studio',
    category: 'Gamepad-First C++20 / SDL2',
    description:
      'Live feature changelog, roadmap progress, and multi-platform CI across 7 indie games.',
    to: '/projects/aidlc-studio',
    tech: ['C++20', 'SDL2', 'Xbox Dev Mode', 'PortMaster ARM64'],
  },
  {
    name: 'Endurance Telemetry Lab',
    category: 'Biometrics & Training Load',
    description:
      'Sanitized Garmin performance cockpit modeling VO2 Max, ACWR load, and half-marathon pacing.',
    to: '/projects/endurance-lab',
    tech: ['Garmin Telemetry', 'SVG Charts', 'ACWR Modeling'],
  },
  {
    name: 'Gaming DNA Lab',
    category: 'Cross-Platform Telemetry & Recs',
    description: '505+ synced Nintendo and Xbox titles paired with an anti-bloat discovery engine.',
    to: '/projects/gaming-dna',
    tech: ['Nintendo & Xbox Sync', 'Recommendation Engine', 'React'],
  },
  {
    name: 'Quakers Track Analytics',
    category: 'Sports Analytics',
    description: 'Automated high school track and XC dashboard powered by Python and React.',
    to: '/projects/quakers-track',
    tech: ['Python', 'Playwright', 'React', 'Analytics'],
  },
  {
    name: 'Murdoku Logic Grid',
    category: 'Constraint Solver',
    description:
      'Interactive 9×9 deduction puzzle with real-time rule validation and mystery templates.',
    to: '/projects/murdoku',
    tech: ['React', 'Constraint Logic', 'State Persistence'],
  },
  {
    name: 'Clue Deduction Engine',
    category: 'Probability & Inference',
    description:
      'Multi-player Rule-of-3 inference matrix deducing hidden cards and envelope probabilities.',
    to: '/projects/clue',
    tech: ['Inference Matrix', 'Vitest', 'React'],
  },
  {
    name: 'Media & Playlist Tools',
    category: 'API Integrations',
    description:
      'Utilities for Gutendex e-book discovery and converting playlists to YouTube Music.',
    to: '/projects/convert',
    tech: ['Python', 'REST APIs', 'React'],
  },
  {
    name: 'Family Story Studio',
    category: 'Creative Family Apps',
    description:
      'Kid-friendly story generator, mini-games, and gluten-free mocktail recipe explorer.',
    to: '/hub',
    tech: ['Creative AI', 'Interactive UI', 'React'],
  },
];

const GitHubProjects = () => {
  return (
    <div className="projects-page">
      <section className="exec-page-hero">
        <div className="exec-container">
          <span className="exec-eyebrow">Code &amp; Side Projects</span>
          <h1 className="exec-page-title">Projects &amp; Technical Labs</h1>
          <p className="exec-page-subtitle">
            Healthcare interoperability tools, automated web pipelines, Android utilities, and React
            experiments.
          </p>
        </div>
      </section>

      {/* Primary Systems & Repositories */}
      <section className="exec-section">
        <div className="exec-container">
          <div className="exec-section-header is-left">
            <span className="exec-eyebrow">Healthcare, Cloud &amp; Mobile</span>
            <div>
              <h2 className="exec-section-title">Systems &amp; Repositories</h2>
            </div>
          </div>

          <Row className="g-4">
            {PLATFORM_PROJECTS.map((project) => (
              <Col xs={12} md={6} key={project.name}>
                <article className="exec-card">
                  <div>
                    <div className="d-flex justify-content-between align-items-center gap-2 mb-1">
                      <span className="exec-card-kicker">{project.category}</span>
                      <span className="exec-pill">{project.status}</span>
                    </div>
                    <h3 className="exec-card-title">{project.name}</h3>
                    <p className="exec-card-desc">{project.description}</p>
                  </div>

                  <div>
                    <div className="d-flex flex-wrap gap-1 mb-3">
                      {project.tech.map((t) => (
                        <span className="exec-skill-tag" key={t}>
                          {t}
                        </span>
                      ))}
                    </div>
                    <div className="d-flex flex-wrap gap-3 align-items-center">
                      {project.internalTo && (
                        <Link to={project.internalTo} className="exec-card-link">
                          {project.ctaLabel || 'Open App'} →
                        </Link>
                      )}
                      {project.url && (
                        <a
                          href={project.url}
                          className="exec-card-link"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          View on GitHub ↗
                        </a>
                      )}
                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          className="exec-card-link"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {project.liveLabel || 'Visit Live Site'} ↗
                        </a>
                      )}
                      {!project.internalTo && !project.url && !project.liveUrl && (
                        <span className="text-muted small fw-semibold">
                          Private / Local Repository
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              </Col>
            ))}
          </Row>
        </div>
      </section>

      {/* Interactive Browser Labs */}
      <section className="exec-section-alt">
        <div className="exec-container">
          <div className="exec-section-header is-left">
            <span className="exec-eyebrow">Interactive Browser Applications</span>
            <div>
              <h2 className="exec-section-title">Live Labs &amp; Engines</h2>
            </div>
          </div>

          <Row className="g-4">
            {INTERACTIVE_LABS.map((lab) => (
              <Col xs={12} md={6} lg={4} key={lab.name}>
                <article className="exec-card">
                  <div>
                    <span className="exec-card-kicker">{lab.category}</span>
                    <h3 className="exec-card-title">{lab.name}</h3>
                    <p className="exec-card-desc">{lab.description}</p>
                  </div>
                  <div>
                    <div className="d-flex flex-wrap gap-1 mb-3">
                      {lab.tech.map((t) => (
                        <span className="exec-skill-tag" key={t}>
                          {t}
                        </span>
                      ))}
                    </div>
                    <Link to={lab.to} className="exec-card-link">
                      Launch Lab →
                    </Link>
                  </div>
                </article>
              </Col>
            ))}
          </Row>
        </div>
      </section>
    </div>
  );
};

export default GitHubProjects;
