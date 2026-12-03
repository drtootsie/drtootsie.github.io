import React from 'react';
import { Row, Col } from 'react-bootstrap';
import { Link } from 'react-router-dom';

const aiPrinciples = [
  {
    id: 'ai-0',
    kicker: 'Context Architecture',
    title: 'Context Hygiene Over Prompt Bloat',
    text: 'Auditing real-world agent harnesses showed that giant always-on instruction monoliths burn context budgets and dilute precision. Dynamically loading domain skills, schemas, and MCP tools only when relevant keeps systems fast, deterministic, and accurate.',
  },
  {
    id: 'ai-1',
    kicker: 'Governed Delivery',
    title: 'Player-Coach AI Steering',
    text: 'AI should elevate engineering rigor—not accelerate "vibe-coding" technical debt. Codifying architectural boundaries, automated regression gates, and WCAG 2.1 AA standards into version-controlled steering scales senior judgment across teams.',
  },
  {
    id: 'ai-2',
    kicker: 'Operational Economics',
    title: 'Right-Sized Model Routing',
    text: 'Not every task requires a frontier reasoning model. Routing routine triage, lookups, and telemetry checks to fast, cost-efficient models—while reserving deep reasoning for architecture and regulatory analysis—cuts latency and cost dramatically.',
  },
  {
    id: 'ai-3',
    kicker: 'Autonomous Pipelines',
    title: 'Asynchronous & Audit-Ready Workflows',
    text: 'High-leverage AI workflows do not require babysitting a chat prompt. Event-driven background agents can investigate incidents, verify regulatory feeds, run test suites, and deliver concise executive briefings asynchronously.',
  },
];

const personalPursuits = [
  {
    id: 'int-0',
    kicker: 'Endurance & Biometrics',
    title: 'Endurance Telemetry Lab',
    to: '/projects/endurance-lab',
    text: 'Training for 10-milers and sub-2:00 half marathons alongside road cycling, Garmin physiological telemetry, and ACWR load modeling.',
    cta: 'Open Telemetry Lab',
  },
  {
    id: 'int-1',
    kicker: 'Regulatory Intelligence',
    title: 'FHIR & Interop Regulatory Radar',
    to: '/projects/fhir-radar',
    text: 'Tracking ASTP/ONC HTI mandates, CMS-0057-F Prior Auth, 42 CFR Part 2, and TEFCA Facilitated FHIR with live Federal Register & Inferno feeds.',
    cta: 'Open FHIR Radar',
  },
  {
    id: 'int-2',
    kicker: 'Sports Data Pipelines',
    title: 'Athletics & Track Analytics',
    to: '/projects/quakers-track',
    text: 'Combining distance running with automated Python and React data pipelines for track & cross-country performance analytics.',
    cta: 'View Track Analytics',
  },
  {
    id: 'int-3',
    kicker: 'Deduction & Probability',
    title: 'Logic Grid & Strategy Engines',
    to: '/projects/murdoku',
    text: 'Building constraint-satisfaction puzzle engines and real-time board game probability solvers in React.',
    cta: 'Try Murdoku',
  },
  {
    id: 'int-4',
    kicker: 'Everyday Health & Family Tech',
    title: 'Practical Family & Celiac Utilities',
    to: '/hub',
    text: 'Shipping hands-on mobile and web tools—from CameraX barcode OCR for safe gluten-free living to interactive creative studios for my kids.',
    cta: 'Explore Family Hub',
  },
  {
    id: 'int-5',
    kicker: 'Hands-On Builder',
    title: 'Open-Source & Systems Tinkering',
    to: '/projects',
    text: 'Staying close to the code every week across AWS, Python, React, and native Kotlin/Android to evaluate emerging engineering workflows firsthand.',
    cta: 'Browse Projects',
  },
];

const About = () => {
  return (
    <div className="about-page">
      <section className="exec-page-hero">
        <div className="exec-container">
          <span className="exec-eyebrow">Background &amp; Leadership Philosophy</span>
          <h1 className="exec-page-title">About Pepper Pancoast</h1>
          <p className="exec-page-subtitle">
            Healthcare technology executive, player-coach systems builder, and endurance athlete based in the Kansas City area.
          </p>
        </div>
      </section>

      {/* Narrative Biography */}
      <section className="exec-section">
        <div className="exec-container">
          <div className="exec-about-grid">
            <div className="exec-prose">
              <h2 className="h3 fw-bold mb-3" style={{ color: 'var(--exec-navy)' }}>
                From Electrical Engineering to National Healthcare Cloud Scale
              </h2>
              <p>
                Originally from Hanford, California, I came to Missouri to study{' '}
                <strong>Electrical Engineering at the University of Missouri–Columbia</strong> and fell in
                love with building large-scale software systems that make a measurable impact in healthcare.
                Today, my wife and I live in <strong>Lee&apos;s Summit, Missouri</strong> (Kansas City metro)
                with our two young kids and our puggle.
              </p>
              <p>
                Over the past 12+ years across <strong>Cerner Corporation</strong> and{' '}
                <strong>Netsmart</strong>, I have grown from a hands-on platform engineer into a{' '}
                <strong>Senior Director of Engineering</strong> leading global teams across the US and India.
                At Netsmart, my organization builds and operates CareFabric and CareConnect—connecting
                thousands of behavioral health, post-acute, and human services organizations to national
                interoperability frameworks including TEFCA, Carequality, and FHIR R4.
              </p>
              <p className="mb-0">
                My leadership philosophy centers on <strong>pragmatic innovation, high ownership, and staying close to the craft</strong>.
                Whether architecting multi-region cloud resiliency, translating complex ONC/CMS mandates into
                clean engineering roadmaps, or building governed agentic AI workflows on the weekend, I believe
                leaders make better strategic decisions when they deeply understand how modern systems are built,
                tested, and operated.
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
            <span className="exec-eyebrow">AI Engineering Playbook</span>
            <div>
              <h2 className="exec-section-title">How I Work With AI</h2>
            </div>
            <p className="exec-section-lead">
              Practical lessons from deploying multi-agent harnesses in both enterprise healthcare engineering and personal cloud automation.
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
            <span className="exec-eyebrow">Live Labs &amp; Personal Builds</span>
            <div>
              <h2 className="exec-section-title">Beyond the Office</h2>
            </div>
            <p className="exec-section-lead">
              Hands-on applications, telemetry cockpits, and weekend experiments hosted on this site.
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
