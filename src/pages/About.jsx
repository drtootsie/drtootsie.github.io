import React from 'react';
import { Row, Col } from 'react-bootstrap';
import { Link } from 'react-router-dom';

const aiPrinciples = [
  {
    id: 'ai-0',
    kicker: 'Context',
    title: 'Load Only What the Task Needs',
    text: 'Giant always-on prompt files waste context and make models less accurate. Loading domain notes, schemas, and tools only when a task actually needs them keeps runs fast and predictable.',
  },
  {
    id: 'ai-1',
    kicker: 'Review & Tests',
    title: 'Keep Guardrails in the Repo',
    text: 'AI should speed up good engineering habits, not skip them. Putting architectural boundaries, regression tests, and WCAG accessibility checks in CI keeps generated code honest.',
  },
  {
    id: 'ai-2',
    kicker: 'Cost & Speed',
    title: 'Match the Model to the Job',
    text: 'Most day-to-day triage, log checks, and small edits do not need a frontier reasoning model. Routing routine work to fast models and saving heavy models for hard architecture keeps latency and cost down.',
  },
  {
    id: 'ai-3',
    kicker: 'Background Runs',
    title: 'Let Workflows Run Without Babysitting',
    text: 'Good automation does not need someone watching a chat window. Scheduled jobs and background agents can check feeds, run test suites, and leave a short summary waiting for you.',
  },
];

const personalPursuits = [
  {
    id: 'int-0',
    kicker: 'Running & Cycling',
    title: 'Endurance Telemetry Lab',
    to: '/projects/endurance-lab',
    text: 'Training for 10-milers and a sub-2:00 half marathon alongside road cycling, Garmin metrics, and weekly load tracking.',
    cta: 'Open Telemetry Lab',
  },
  {
    id: 'int-1',
    kicker: 'Healthcare Standards',
    title: 'FHIR Regulatory Radar',
    to: '/projects/fhir-radar',
    text: 'Tracking ASTP/ONC HTI rules, CMS-0057-F Prior Auth, 42 CFR Part 2, and TEFCA Facilitated FHIR with live Federal Register and Inferno feeds.',
    cta: 'Open FHIR Radar',
  },
  {
    id: 'int-2',
    kicker: 'Track & Field',
    title: 'Athletics & Track Analytics',
    to: '/projects/quakers-track',
    text: 'Python and React data pipelines built for high school track and cross-country coaching analytics.',
    cta: 'View Track Analytics',
  },
  {
    id: 'int-3',
    kicker: 'Puzzles',
    title: 'Logic Grid & Strategy Solvers',
    to: '/projects/murdoku',
    text: 'Constraint-satisfaction puzzle grids and board game probability tools built in React.',
    cta: 'Try Murdoku',
  },
  {
    id: 'int-4',
    kicker: 'Family & Celiac',
    title: 'Family & Celiac Tools',
    to: '/hub',
    text: 'Practical weekend builds, from an Android barcode OCR scanner for gluten-free shopping to story and puzzle apps for my kids.',
    cta: 'Explore Family Hub',
  },
  {
    id: 'int-5',
    kicker: 'Side Projects',
    title: 'Code & Weekend Tinkering',
    to: '/projects',
    text: 'Staying hands-on across AWS, Python, React, and Kotlin/Android so my technical instincts stay sharp.',
    cta: 'Browse Projects',
  },
];

const About = () => {
  return (
    <div className="about-page">
      <section className="exec-page-hero">
        <div className="exec-container">
          <span className="exec-eyebrow">Background</span>
          <h1 className="exec-page-title">About Pepper Pancoast</h1>
          <p className="exec-page-subtitle">
            Engineering leader, builder, and distance runner based in Lee&apos;s Summit, Missouri.
          </p>
        </div>
      </section>

      {/* Narrative Biography */}
      <section className="exec-section">
        <div className="exec-container">
          <div className="exec-about-grid">
            <div className="exec-prose">
              <h2 className="h3 fw-bold mb-3" style={{ color: 'var(--exec-navy)', fontFamily: 'var(--exec-font-serif)' }}>
                From Electrical Engineering to Healthcare Cloud
              </h2>
              <p>
                Originally from Hanford, California, I came to Missouri to study{' '}
                <strong>Electrical Engineering at the University of Missouri</strong> and got hooked on
                building large-scale healthcare software. Today my wife and I live in{' '}
                <strong>Lee&apos;s Summit, Missouri</strong> with our two kids and our puggle.
              </p>
              <p>
                Over 12+ years across <strong>Cerner</strong> and <strong>Netsmart</strong>, I grew
                from a platform engineer into a <strong>Senior Director of Engineering</strong> leading
                teams in the US and India. At Netsmart, my teams run CareFabric and CareConnect,
                connecting thousands of behavioral health, post-acute, and human services organizations
                to national exchange networks including TEFCA, Carequality, and FHIR R4.
              </p>
              <p className="mb-0">
                I try to stay close to the actual work. Whether we are untangling multi-region AWS
                reliability, turning ONC/CMS rules into concrete engineering roadmaps, or building
                internal AI tooling on the weekend, leaders make better calls when they still know
                how the systems are built and operated.
              </p>
            </div>

            <div className="text-center">
              <div className="exec-hero-portrait mb-3">
                <img src="./images/bio-photo.jpg" alt="Pepper Pancoast" />
              </div>
              <div className="exec-glance-card text-start">
                <div className="exec-glance-item">
                  <div className="exec-glance-label">Roots</div>
                  <div className="exec-glance-value">Hanford, CA → Lee&apos;s Summit, MO</div>
                </div>
                <div className="exec-glance-item">
                  <div className="exec-glance-label">Alma Mater</div>
                  <div className="exec-glance-value">University of Missouri (B.S. Electrical Engineering)</div>
                </div>
                <div className="exec-glance-item">
                  <div className="exec-glance-label">Off the Clock</div>
                  <div className="exec-glance-value">
                    Distance Running, Road Cycling, Family Tech Builds &amp; Sci-Fi Reading
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How I Lead & Work With AI */}
      <section className="exec-section-alt">
        <div className="exec-container">
          <div className="exec-section-header">
            <span className="exec-eyebrow">Practical Notes</span>
            <div>
              <h2 className="exec-section-title">How I Work With AI</h2>
            </div>
            <p className="exec-section-lead">
              What has actually held up in practice across team engineering workflows and personal automation.
            </p>
          </div>

          <Row className="g-4">
            {aiPrinciples.map((item) => (
              <Col xs={12} md={6} key={item.id}>
                <div className="exec-card">
                  <div>
                    <div className="exec-card-kicker">{item.kicker}</div>
                    <h3 className="exec-card-title">{item.title}</h3>
                    <p className="exec-card-desc mb-0">{item.text}</p>
                  </div>
                </div>
              </Col>
            ))}
          </Row>

          <div className="text-center mt-4 pt-2">
            <Link to="/blog" className="exec-btn-secondary">
              Read Detailed AI &amp; Architecture Notes →
            </Link>
          </div>
        </div>
      </section>

      {/* Personal Labs & Pursuits */}
      <section className="exec-section">
        <div className="exec-container">
          <div className="exec-section-header">
            <span className="exec-eyebrow">Side Projects</span>
            <div>
              <h2 className="exec-section-title">Beyond the Office</h2>
            </div>
            <p className="exec-section-lead">
              Apps, telemetry tools, and weekend experiments hosted on this site.
            </p>
          </div>

          <Row className="g-4">
            {personalPursuits.map((item) => (
              <Col xs={12} md={6} lg={4} key={item.id}>
                <div className="exec-card">
                  <div>
                    <div className="exec-card-kicker">{item.kicker}</div>
                    <h3 className="exec-card-title">{item.title}</h3>
                    <p className="exec-card-desc">{item.text}</p>
                  </div>
                  <div>
                    <Link to={item.to} className="exec-card-link">
                      {item.cta} →
                    </Link>
                  </div>
                </div>
              </Col>
            ))}
          </Row>
        </div>
      </section>
    </div>
  );
};

export default About;
