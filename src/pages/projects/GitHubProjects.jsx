import React from 'react';
import { Row, Col } from 'react-bootstrap';
import { Link } from 'react-router-dom';

const PLATFORM_PROJECTS = [
  {
    name: 'FHIR & Interop Regulatory Radar',
    category: 'Healthcare Interoperability',
    status: 'Live App',
    description:
      'Automated regulatory intelligence cockpit tracking ASTP/ONC (HTI-4/HTI-5), CMS-0057-F Prior Auth, 42 CFR Part 2/DS4P, TEFCA Facilitated FHIR, HL7 PACIO, and USCDI+ BH with live Federal Register & Inferno feeds and one-click Jira AC export.',
    internalTo: '/projects/fhir-radar',
    ctaLabel: 'Open Live Radar',
    tech: ['FHIR R4', 'TEFCA / QHIN', 'CMS-0057-F', '42 CFR Part 2', 'React', 'Python'],
  },
  {
    name: 'drtootsie.github.io',
    category: 'Portfolio & Telemetry Suite',
    status: 'Public Repo',
    description:
      'Executive engineering portfolio, FHIR Regulatory Radar, Garmin Endurance Telemetry Lab, automated Playwright WCAG 2.1 AA accessibility & visual regression gates, and interactive React web labs.',
    url: 'https://github.com/drtootsie/drtootsie.github.io',
    tech: ['React', 'Vite', 'Bootstrap', 'Vitest', 'Playwright', 'axe-core'],
  },
  {
    name: 'turn-based-besties',
    category: 'Automated Media Pipeline',
    status: 'Public Repo',
    description:
      'Official podcast companion hub for Turn-Based Besties featuring daily GitHub Actions RSS ingestion, episode search, and automated Playwright end-to-end verification.',
    url: 'https://github.com/turnbasedbesties/turn-based-besties',
    liveUrl: 'https://turnbasedbesties.github.io/turn-based-besties/',
    tech: ['React', 'Vite', 'GitHub Actions', 'RSS Automation', 'Playwright'],
  },
  {
    name: 'GlutenShield — Celiac Safety Mobile App',
    category: 'Native Android & OCR',
    status: 'Android Build',
    description:
      'Native Android utility built for real-world Celiac safety—combining CameraX barcode scanning, on-device ML Kit OCR, and AI-assisted menu & ingredient auditing.',
    liveUrl: './glutenshield/privacy.html',
    liveLabel: 'Privacy & App Overview',
    tech: ['Kotlin', 'Jetpack Compose', 'CameraX', 'ML Kit OCR', 'Android'],
  },
  {
    name: 'antigravity-bedtime-bridge',
    category: 'Mobile & Cloud Telemetry',
    status: 'Private Repo',
    description:
      'Android sleep & morning circadian telemetry companion app featuring zero-network synthesized wake audio, physical barcode wake missions, and automated JUnit + APK CI.',
    tech: ['Kotlin', 'Jetpack Compose', 'Coroutines', 'GitHub Actions'],
  },
  {
    name: 'monarch-view-poa',
    category: 'Community Web Platform',
    status: 'Prototype',
    description:
      'Community-first neighborhood POA portal with resident FAQs, architectural review workflows, neighborhood bulletins, and an authenticated board administration suite.',
    tech: ['Next.js', 'TypeScript', 'Tailwind CSS'],
  },
];

const INTERACTIVE_LABS = [
  {
    name: 'Endurance Telemetry Lab',
    category: 'Biometrics & Training Load',
    description:
      'Sanitized Garmin & Health Connect performance cockpit modeling VO2 Max, ACWR tendon load, 80/20 intensity balance, and Sub-2:00 Half Marathon pacing.',
    to: '/projects/endurance-lab',
    tech: ['Garmin Telemetry', 'SVG Charts', 'ACWR Modeling'],
  },
  {
    name: 'Gaming DNA & Discovery Lab',
    category: 'Cross-Platform Telemetry & Recs',
    description:
      '505+ synced Nintendo & Xbox titles, playtime-weighted DNA pillars, and a 60-title curated discovery engine with anti-bloat guardrails.',
    to: '/projects/gaming-dna',
    tech: ['Nintendo & Xbox Sync', 'Recommendation Engine', 'React'],
  },
  {
    name: 'Quakers Track Analytics',
    category: 'Sports Analytics',
    description:
      'Automated track & cross-country analytics dashboard built with Coach Matty Bennett using Python scrapers, GitHub Actions, and React.',
    to: '/projects/quakers-track',
    tech: ['Python', 'Playwright', 'React', 'Analytics'],
  },
  {
    name: 'Murdoku Logic Grid',
    category: 'Constraint Solver',
    description:
      'Interactive 9×9 deduction puzzle engine with real-time rule validation, multiple mystery templates, and persistent state.',
    to: '/projects/murdoku',
    tech: ['React', 'Constraint Logic', 'State Persistence'],
  },
  {
    name: 'Clue Deduction Engine',
    category: 'Probability & Inference',
    description:
      'Multi-player Rule-of-3 inference matrix and turn logger that automatically deduces hidden cards and envelope probabilities.',
    to: '/projects/clue',
    tech: ['Inference Matrix', 'Vitest', 'React'],
  },
  {
    name: 'ebook-scout & Playlist Converter',
    category: 'API Integrations',
    description:
      'Lightweight media utilities integrating Gutendex/Open Library APIs for e-book discovery and parsing music playlists into instant YouTube Music links.',
    to: '/projects/convert',
    tech: ['Python', 'REST APIs', 'React'],
  },
  {
    name: 'Family Hub & AI Story Studio',
    category: 'Creative Family Apps',
    description:
      'Kid-friendly interactive story generator, puzzle games, and 100% gluten-free mocktail recipe explorer built for family evenings.',
    to: '/hub',
    tech: ['Creative AI', 'Interactive UI', 'React'],
  },
];

const GitHubProjects = () => {
  return (
    <div className="projects-page">
      <section className="exec-page-hero">
        <div className="exec-container">
          <span className="exec-eyebrow">Engineering Portfolio &amp; Open Source</span>
          <h1 className="exec-page-title">Projects &amp; Technical Labs</h1>
          <p className="exec-page-subtitle">
            Healthcare interoperability tools, automated CI/CD web platforms, native Android utilities, and interactive React experiments.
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
                        <span className="exec-pill" key={t}>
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
                        <span className="text-muted small fw-semibold">Private / Local Repository</span>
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
                        <span className="exec-pill" key={t}>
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
