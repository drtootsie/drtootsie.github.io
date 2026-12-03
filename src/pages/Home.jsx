import React, { useState } from 'react';
import { Row, Col, Button, Badge } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import resumeData from '../data/resume.json';
import blogPosts from '../data/posts.json';

const CORE_SKILL_LIMIT = 5;
const EXECUTIVE_PROJECT_NAMES = new Set([
  'FHIR & Interop Regulatory Radar',
  'AI-Augmented Engineering & Multi-Agent Workflows',
  'CareFabric & CareConnect Interoperability Modernization',
  'Personal AI Cloud Hub & Companion App Suite',
  'GlutenShield — Celiac Safety Mobile App',
  'Quakers Track Coaches Corner',
]);

const estimateReadMinutes = (content) => {
  const words = String(content || '').trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
};

const Home = () => {
  // Pre-expand current Senior Director role for immediate executive context while keeping prior roles collapsible
  const [expandedJobs, setExpandedJobs] = useState({ 0: true });
  const [expandedSkills, setExpandedSkills] = useState({});
  const [showAllProjects, setShowAllProjects] = useState(false);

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

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const curatedProjects = (resumeData.projects || []).filter((p) =>
    EXECUTIVE_PROJECT_NAMES.has(p.name)
  );
  const visibleProjects = showAllProjects ? curatedProjects : curatedProjects.slice(0, 4);
  const recentPosts = blogPosts.slice(0, 3);

  return (
    <div className="home-page">
      {/* ================================================================= */}
      {/* EXECUTIVE SPLIT HERO                                              */}
      {/* ================================================================= */}
      <section className="exec-hero" aria-label="Executive Introduction">
        <div className="exec-container">
          <div className="exec-hero-grid">
            <div className="exec-hero-copy">
              <div className="exec-hero-badge">
                Senior Director of Engineering • Netsmart
              </div>
              <h1 className="exec-hero-title">{resumeData.basics.name}</h1>
              <p className="exec-hero-subtitle">
                Healthcare Cloud Platforms, National Interoperability &amp; AI-Native Engineering
              </p>
              <p className="exec-hero-summary">
                Engineering executive leading global US and India platform teams across{' '}
                <strong>CareFabric</strong> and <strong>CareConnect</strong>—powering mission-critical AWS
                cloud infrastructure, national clinical data exchange (FHIR R4, TEFCA/QHIN, Carequality),
                and governed multi-agent AI engineering workflows.
              </p>

              <div className="exec-btn-row">
                <button
                  type="button"
                  className="exec-btn-primary"
                  onClick={() => scrollToSection('contact')}
                >
                  Contact Me
                </button>
                <button
                  type="button"
                  className="exec-btn-secondary"
                  onClick={() => scrollToSection('experience')}
                >
                  View Experience
                </button>
                <Link to="/projects/fhir-radar" className="exec-btn-secondary">
                  FHIR Regulatory Radar →
                </Link>
              </div>

              <div className="exec-hero-social">
                {resumeData.basics.profiles.map((profile) => (
                  <a
                    key={profile.network}
                    href={profile.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {profile.network} ↗
                  </a>
                ))}
                <span className="text-muted">•</span>
                <span style={{ color: '#475569', fontWeight: 500 }}>
                  Kansas City Metropolitan Area
                </span>
              </div>
            </div>

            <div className="exec-hero-portrait-wrap">
              <div className="exec-hero-portrait">
                <img src="./images/bio-photo.jpg" alt={resumeData.basics.name} />
              </div>
            </div>
          </div>

          {/* Executive Impact Strip */}
          <div className="exec-metrics-grid" role="region" aria-label="Executive Impact Highlights">
            {(resumeData.impactMetrics || []).map((metric) => (
              <div className="exec-metric-card" key={metric.label}>
                <div className="exec-metric-value">{metric.value}</div>
                <div className="exec-metric-label">{metric.label}</div>
                <div className="exec-metric-detail">{metric.detail}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* EXECUTIVE PROFILE & LEADERSHIP SCOPE                              */}
      {/* ================================================================= */}
      <section className="exec-section" id="overview">
        <div className="exec-container">
          <div className="exec-section-header">
            <span className="exec-eyebrow">Leadership &amp; Strategy</span>
            <div>
              <h2 className="exec-section-title">Executive Profile</h2>
            </div>
            <p className="exec-section-lead">
              Building resilient healthcare cloud backbones and governed AI engineering systems at national scale.
            </p>
          </div>

          <div className="exec-about-grid">
            <div className="exec-prose">
              <p>
                As <strong>Senior Director of Engineering at Netsmart</strong>, I lead a global organization
                of ~30 engineers, architects, and engineering managers across the United States and India.
                My teams own the architecture, reliability, and delivery of <strong>CareFabric</strong> (Netsmart&apos;s
                shared AWS cloud services backbone) and <strong>CareConnect</strong> (our national healthcare
                interoperability engine).
              </p>
              <p>
                Prior to Netsmart, I spent a decade at <strong>Cerner Corporation</strong> growing from platform
                software engineer to international engineering manager across enterprise clinical systems. Today,
                our platforms power synchronous clinical routing, Kafka/MSK event streaming, Master Patient Index (MPI),
                Certified FHIR R4 APIs, and the nation&apos;s first Designated QHIN built fully on AWS—processing{' '}
                <strong>6.5B+ clinical queries per year</strong> across behavioral health, post-acute, and acute care networks.
              </p>
              <p className="mb-0">
                Beyond core platform scale and six-figure AWS FinOps modernization, I focus heavily on{' '}
                <strong>governed AI-native software delivery</strong>: designing multi-agent MCP harnesses,
                context-hygiene guardrails, and right-sized model routing that cut diagnostic and PR-triage toil
                by over 90% while strengthening automated quality and accessibility gates.
              </p>
            </div>

            <aside className="exec-glance-card" aria-label="Executive At a Glance">
              <div className="exec-glance-item">
                <div className="exec-glance-label">Current Role</div>
                <div className="exec-glance-value">Senior Director of Engineering, Netsmart</div>
              </div>
              <div className="exec-glance-item">
                <div className="exec-glance-label">Platforms Owned</div>
                <div className="exec-glance-value">CareFabric Cloud &amp; CareConnect Interop</div>
              </div>
              <div className="exec-glance-item">
                <div className="exec-glance-label">Regulatory &amp; Network Scope</div>
                <div className="exec-glance-value">
                  TEFCA / QHIN, Carequality, FHIR R4, HTI-1/HTI-4, CMS-0057-F, 42 CFR Part 2
                </div>
              </div>
              <div className="exec-glance-item">
                <div className="exec-glance-label">Education</div>
                <div className="exec-glance-value">
                  B.S. Electrical Engineering — University of Missouri
                </div>
              </div>
              <div className="exec-glance-item">
                <div className="exec-glance-label">Location</div>
                <div className="exec-glance-value">Lee&apos;s Summit / Kansas City, MO</div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* CORE EXPERTISE                                                    */}
      {/* ================================================================= */}
      <section className="exec-section-alt" id="skills">
        <div className="exec-container">
          <div className="exec-section-header">
            <span className="exec-eyebrow">Domain &amp; Technical Depth</span>
            <div>
              <h2 className="exec-section-title">Core Expertise</h2>
            </div>
            <p className="exec-section-lead">
              Bridging federal healthcare interoperability standards, cloud-native distributed systems, and executive engineering operations.
            </p>
          </div>

          <Row className="g-4">
            {resumeData.skills.map((skillCategory, index) => {
              const isExpanded = Boolean(expandedSkills[index]);
              const extraCount = Math.max(0, skillCategory.keywords.length - CORE_SKILL_LIMIT);
              const shownKeywords = isExpanded
                ? skillCategory.keywords
                : skillCategory.keywords.slice(0, CORE_SKILL_LIMIT);

              return (
                <Col xs={12} md={4} key={skillCategory.name}>
                  <div className="exec-card">
                    <div>
                      <div className="exec-card-kicker">Pillar 0{index + 1}</div>
                      <h3 className="exec-card-title">{skillCategory.name}</h3>
                      <div className="d-flex flex-wrap gap-2 mt-3">
                        {shownKeywords.map((keyword) => (
                          <span className="exec-pill" key={keyword}>
                            {keyword}
                          </span>
                        ))}
                        {extraCount > 0 && (
                          <button
                            type="button"
                            onClick={() => toggleSkillCategory(index)}
                            className="exec-pill-toggle"
                          >
                            {isExpanded ? 'Show less' : `+${extraCount} more`}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </Col>
              );
            })}
          </Row>
        </div>
      </section>

      {/* ================================================================= */}
      {/* FEATURED PLATFORMS & APPLIED AI                                   */}
      {/* ================================================================= */}
      <section className="exec-section" id="featured-work">
        <div className="exec-container">
          <div className="exec-section-header">
            <span className="exec-eyebrow">Systems &amp; Applied AI</span>
            <div>
              <h2 className="exec-section-title">Featured Initiatives &amp; Builds</h2>
            </div>
            <p className="exec-section-lead">
              Enterprise interoperability platforms, governed multi-agent engineering harnesses, and live technical tools.
            </p>
          </div>

          <Row className="g-4">
            {visibleProjects.map((project) => {
              const isInternal = Boolean(project.url && project.url.startsWith('/#/'));
              const internalPath = isInternal ? project.url.slice(2) : null;
              const hasExternal = !isInternal && project.url && project.url !== '#';

              return (
                <Col xs={12} md={6} key={project.name}>
                  <article className="exec-card">
                    <div>
                      <div className="d-flex justify-content-between align-items-center gap-2">
                        <span className="exec-card-kicker">
                          {project.keywords?.[0] || 'Engineering'}
                        </span>
                        {project.linkLabel && (
                          <span className="exec-pill">{project.linkLabel}</span>
                        )}
                      </div>
                      <h3 className="exec-card-title">{project.name}</h3>
                      <p className="exec-card-desc">{project.description}</p>
                    </div>

                    <div>
                      <div className="d-flex flex-wrap gap-1 mb-3">
                        {(project.keywords || []).map((kw) => (
                          <span className="exec-pill" key={kw}>
                            {kw}
                          </span>
                        ))}
                      </div>
                      {isInternal && (
                        <Link to={internalPath} className="exec-card-link">
                          {project.linkLabel ? `Open ${project.linkLabel}` : 'Explore Tool'} →
                        </Link>
                      )}
                      {hasExternal && (
                        <a
                          href={project.url}
                          className="exec-card-link"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {project.linkLabel || 'View Project'} ↗
                        </a>
                      )}
                    </div>
                  </article>
                </Col>
              );
            })}
          </Row>

          <div className="d-flex flex-wrap justify-content-center gap-3 mt-4 pt-2">
            {curatedProjects.length > 4 && (
              <Button
                variant="outline-primary"
                className="rounded-pill px-4 fw-semibold"
                onClick={() => setShowAllProjects((prev) => !prev)}
              >
                {showAllProjects ? 'Show Featured Highlights' : `Show All ${curatedProjects.length} Featured Builds`}
              </Button>
            )}
            <Link to="/projects" className="btn btn-link fw-semibold text-decoration-none">
              View Full Repository &amp; Labs Directory →
            </Link>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* CAREER TIMELINE                                                   */}
      {/* ================================================================= */}
      <section className="exec-section-alt" id="experience">
        <div className="exec-container">
          <div className="d-flex justify-content-between align-items-end flex-wrap gap-3 mb-4">
            <div className="exec-section-header is-left mb-0">
              <span className="exec-eyebrow">12+ Years in Healthcare Technology</span>
              <div>
                <h2 className="exec-section-title">Career Timeline</h2>
              </div>
              <p className="exec-section-lead">
                Progressive engineering leadership across Netsmart and Cerner Corporation.
              </p>
            </div>
            <Button
              variant="outline-primary"
              size="sm"
              className="rounded-pill px-3 fw-semibold"
              onClick={toggleAllJobs}
            >
              {allJobsExpanded ? 'Collapse All' : 'Expand All'}
            </Button>
          </div>

          <div className="exec-timeline">
            {resumeData.work.map((job, index) => {
              const hasHighlights = Boolean(job.highlights && job.highlights.length > 0);
              const isOpen = Boolean(expandedJobs[index]);

              return (
                <div className="exec-timeline-item" key={`${job.name}-${job.position}`}>
                  <span className="exec-timeline-dot" aria-hidden="true" />
                  <button
                    type="button"
                    className="exec-timeline-card"
                    onClick={() => hasHighlights && toggleJob(index)}
                    aria-expanded={hasHighlights ? isOpen : undefined}
                  >
                    <div className="d-flex justify-content-between align-items-start flex-wrap gap-2">
                      <div>
                        <h3 className="h5 fw-bold mb-1" style={{ color: 'var(--exec-navy)' }}>
                          {job.position}
                        </h3>
                        <div className="small">
                          <span className="fw-bold" style={{ color: 'var(--exec-primary)' }}>
                            {job.name}
                          </span>
                          <span className="text-muted">
                            {' '}
                            • {job.startDate} – {job.endDate}
                          </span>
                        </div>
                      </div>
                      {hasHighlights && (
                        <Badge
                          bg={isOpen ? 'primary' : 'light'}
                          text={isOpen ? 'white' : 'dark'}
                          className="border rounded-pill px-3 py-2 fw-semibold"
                        >
                          {isOpen ? 'Hide Details ▴' : `View Impact (${job.highlights.length}) ▾`}
                        </Badge>
                      )}
                    </div>

                    <p className="text-secondary small mt-2 mb-0">{job.summary}</p>

                    {isOpen && hasHighlights && (
                      <div className="mt-3 pt-3 border-top">
                        <ul className="small mb-0 ps-3" style={{ color: '#334155' }}>
                          {job.highlights.map((highlight, hIndex) => (
                            <li key={hIndex} className="mb-2">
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
        </div>
      </section>

      {/* ================================================================= */}
      {/* LATEST WRITING & EXECUTIVE CONTACT                                */}
      {/* ================================================================= */}
      <section className="exec-section" id="writing">
        <div className="exec-container">
          <div className="d-flex justify-content-between align-items-end flex-wrap gap-3 mb-4">
            <div className="exec-section-header is-left mb-0">
              <span className="exec-eyebrow">Engineering Perspectives</span>
              <div>
                <h2 className="exec-section-title">Recent Writing</h2>
              </div>
              <p className="exec-section-lead">
                Notes on FHIR regulatory strategy, agentic software factories, and systems engineering.
              </p>
            </div>
            <Link to="/blog" className="exec-btn-secondary py-2 px-3" style={{ fontSize: '0.9rem' }}>
              View All {blogPosts.length} Articles →
            </Link>
          </div>

          <Row className="g-4 mb-5">
            {recentPosts.map((post) => {
              const dateLabel = new Date(post.date).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                timeZone: 'UTC',
              });
              const readMins = estimateReadMinutes(post.content);

              return (
                <Col xs={12} md={4} key={post.id}>
                  <article className="exec-card">
                    <div>
                      <div className="d-flex justify-content-between align-items-center gap-2 mb-1">
                        <span className="exec-card-kicker">{dateLabel}</span>
                        <span className="text-muted small">{readMins} min read</span>
                      </div>
                      <h3 className="exec-card-title">{post.title}</h3>
                      <p className="exec-card-desc">
                        {post.summary.length > 135
                          ? `${post.summary.slice(0, 135)}…`
                          : post.summary}
                      </p>
                    </div>
                    <div>
                      <Link to="/blog" className="exec-card-link">
                        Read Article →
                      </Link>
                    </div>
                  </article>
                </Col>
              );
            })}
          </Row>

          {/* Executive Contact Callout */}
          <div className="exec-contact-banner" id="contact">
            <Row className="align-items-center g-4">
              <Col xs={12} lg={7}>
                <span
                  className="text-uppercase fw-bold small"
                  style={{ letterSpacing: '0.08em', color: '#93c5fd' }}
                >
                  Connect
                </span>
                <h2 className="h3 fw-bold text-white mt-1 mb-2">Get In Touch</h2>
                <p className="mb-0">
                  Interested in healthcare cloud architecture, national FHIR/TEFCA interoperability,
                  governed AI engineering workflows, or executive collaboration in Kansas City and beyond?
                </p>
              </Col>
              <Col xs={12} lg={5}>
                <div className="d-flex flex-wrap gap-2 justify-content-lg-end">
                  <a className="exec-btn-light" href={`mailto:${resumeData.basics.email}`}>
                    Email Me
                  </a>
                  {resumeData.basics.profiles.map((profile) => (
                    <a
                      key={profile.network}
                      className="exec-btn-outline-light"
                      href={profile.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {profile.network} ↗
                    </a>
                  ))}
                </div>
              </Col>
            </Row>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
