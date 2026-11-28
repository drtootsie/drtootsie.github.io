import React, { useState } from 'react';
import { Container, Row, Col, Button, Card, Badge } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import resumeData from '../data/resume.json';

const CORE_SKILL_LIMIT = 4;
const FEATURED_PROJECT_LIMIT = 4;

const Home = () => {
  const [expandedJobs, setExpandedJobs] = useState({});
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

  const scrollToContact = () => {
    const el = document.getElementById('contact');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const renderProjectLink = (project) => {
    if (!project.url || project.url === '#') return null;

    if (project.url.startsWith('/#/')) {
      const internalPath = project.url.slice(2);
      return (
        <Link to={internalPath} className="text-decoration-none fw-semibold small text-nowrap">
          {project.linkLabel || 'Open App'} &rarr;
        </Link>
      );
    }

    return (
      <a
        href={project.url}
        target="_blank"
        rel="noopener noreferrer"
        className="text-decoration-none fw-semibold small text-nowrap"
      >
        {project.linkLabel || 'View'} &nearr;
      </a>
    );
  };

  const visibleProjects = showAllProjects
    ? resumeData.projects || []
    : (resumeData.projects || []).slice(0, FEATURED_PROJECT_LIMIT);

  return (
    <div className="home-page">
      {/* Crisp Hero Section */}
      <section className="py-4 py-md-5 px-3 px-md-4 mb-4 bg-light rounded-4 jumbotron-custom">
        <Row className="align-items-center g-3 g-md-4">
          <Col xs={12} md={4} className="order-md-2 text-center">
            <div className="rounded-circle bg-secondary d-flex align-items-center justify-content-center mx-auto shadow-sm hero-avatar">
              <img src="./images/bio-photo.jpg" alt={resumeData.basics.name} />
            </div>
          </Col>
          <Col xs={12} md={8} className="order-md-1 text-center text-md-start">
            <h1 className="display-4 fw-bold mb-1">{resumeData.basics.name}</h1>
            <p className="lead fw-medium text-primary mb-2">{resumeData.basics.label} • Netsmart</p>
            <p className="text-muted mb-3 mb-md-4" style={{ maxWidth: '58ch' }}>
              Scaling enterprise AWS cloud platforms, national healthcare interoperability, and AI-native engineering teams across the US &amp; India.
            </p>
            <div className="d-flex flex-wrap justify-content-center justify-content-md-start gap-2">
              <Button variant="primary" size="lg" onClick={scrollToContact}>
                Get in Touch
              </Button>
              <Button variant="outline-dark" size="lg" as={Link} to="/projects/endurance-lab">
                Endurance Lab 👟
              </Button>
              <Button variant="outline-secondary" size="lg" as={Link} to="/about">
                About
              </Button>
              <Button variant="outline-secondary" size="lg" as={Link} to="/blog">
                Blog
              </Button>
            </div>
          </Col>
        </Row>
      </section>

      {/* Executive Impact Snapshot (2x2 on mobile) */}
      {resumeData.impactMetrics && (
        <section className="mb-4 mb-md-5">
          <Row className="g-2 g-md-3">
            {resumeData.impactMetrics.map((metric, index) => (
              <Col xs={6} lg={3} key={index}>
                <Card className="h-100 border-0 shadow-sm text-center bg-white">
                  <Card.Body className="p-3 py-md-4">
                    <div className="h4 h2-md fw-bold text-primary mb-1">{metric.value}</div>
                    <div className="fw-semibold small mb-1">{metric.label}</div>
                    <div className="text-muted" style={{ fontSize: '0.78rem' }}>{metric.detail}</div>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        </section>
      )}

      {/* Featured Projects (Scannable Top 4 + Expand Toggle) */}
      <section className="mb-4 mb-md-5">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
          <h2 className="h3 fw-bold mb-0">Featured Work</h2>
          {(resumeData.projects?.length || 0) > FEATURED_PROJECT_LIMIT && (
            <Button
              variant="link"
              size="sm"
              className="p-0 text-decoration-none fw-semibold"
              onClick={() => setShowAllProjects((prev) => !prev)}
            >
              {showAllProjects
                ? 'Show fewer'
                : `View all ${resumeData.projects.length} projects →`}
            </Button>
          )}
        </div>
        <Row className="g-3">
          {visibleProjects.map((project, index) => (
            <Col xs={12} md={6} key={index}>
              <Card className="h-100 shadow-sm border-0 bg-white">
                <Card.Body className="p-3 p-md-4 d-flex flex-column">
                  <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                    <Card.Title className="fw-bold h6 mb-0">{project.name}</Card.Title>
                    {renderProjectLink(project)}
                  </div>
                  <Card.Text className="text-muted small mb-3 flex-grow-1">
                    {project.description}
                  </Card.Text>
                  <div className="d-flex flex-wrap gap-1">
                    {project.keywords.slice(0, 4).map((keyword, kIndex) => (
                      <Badge bg="light" text="dark" className="border fw-normal" key={kIndex}>
                        {keyword}
                      </Badge>
                    ))}
                  </div>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      </section>

      {/* Collapsible Career Timeline */}
      <section className="py-4 px-3 px-md-4 mb-4 mb-md-5 bg-light rounded-4">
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
                <Card className="h-100 border-0 shadow-sm bg-white">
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

      {/* Education + Contact */}
      <Row className="g-3 mb-4" id="contact">
        <Col xs={12} md={5}>
          {resumeData.education.map((edu, index) => (
            <Card className="h-100 border-0 shadow-sm bg-white" key={index}>
              <Card.Body className="p-3 p-md-4 d-flex flex-column justify-content-center">
                <div className="text-uppercase text-muted small fw-semibold mb-1">Education</div>
                <div className="fw-bold">{edu.institution}</div>
                <div className="text-muted small">{edu.studyType}, {edu.area}</div>
                <div className="text-muted small">{edu.startDate} – {edu.endDate}</div>
              </Card.Body>
            </Card>
          ))}
        </Col>
        <Col xs={12} md={7}>
          <Card className="h-100 border-0 shadow-sm bg-light">
            <Card.Body className="p-3 p-md-4 d-flex flex-column justify-content-center text-center text-md-start">
              <h2 className="h4 fw-bold mb-1">Get In Touch</h2>
              <p className="text-muted small mb-3">
                Interested in collaborating, healthcare cloud architecture, or AI engineering workflows?
              </p>
              <div className="d-flex flex-wrap justify-content-center justify-content-md-start gap-2">
                <Button variant="primary" href={`mailto:${resumeData.basics.email}`}>
                  Email Me
                </Button>
                {resumeData.basics.profiles.map((profile, index) => (
                  <Button
                    key={index}
                    variant="outline-dark"
                    href={profile.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {profile.network}
                  </Button>
                ))}
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Home;
