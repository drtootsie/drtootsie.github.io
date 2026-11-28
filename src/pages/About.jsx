import React from 'react';
import { Container, Row, Col, Image, Card, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';

const aiPrinciples = [
  {
    icon: '🧠',
    title: 'Context Hygiene Over Prompt Bloat',
    text: 'Auditing real-world agent harnesses showed that giant always-on instruction monoliths silently burn context and dilute accuracy. Dynamically loading tools, skills, and domain context only when needed keeps agents fast and sharp.'
  },
  {
    icon: '🧭',
    title: 'Player-Coach AI Steering',
    text: 'AI should elevate engineering rigor—not accelerate "vibe-coding" debt. Codifying architecture guardrails, testing gates, and review standards into version-controlled steering scales senior judgment across the whole team.'
  },
  {
    icon: '⚖️',
    title: 'Right-Sized Model Routing',
    text: 'Not every task needs a frontier reasoning model. Routing routine terminal checks, lookups, and drafts to fast, lightweight models—while reserving heavy reasoning for complex architecture and compliance—cuts latency and cost dramatically.'
  },
  {
    icon: '📱',
    title: 'Asynchronous & Mobile-First Agents',
    text: 'The best AI workflows do not require babysitting a chat window. Short conversational prompts from a phone can delegate investigation, test verification, and daily telemetry briefings to autonomous background cloud agents.'
  }
];

const personalInterests = [
  {
    icon: '🏃‍♂️',
    title: 'Hybrid Endurance & Minimalist Running',
    text: 'Training for 10-milers and half marathons in minimalist footwear alongside long rides, Garmin telemetry, and data-driven recovery.'
  },
  {
    icon: '🤖',
    title: 'Personal AI & Home Lab',
    text: 'Tinkering with 24/7 cloud agents on lightweight VMs, self-hosted automation, and focused native Android utilities built for everyday life.'
  },
  {
    icon: '🎲',
    title: 'Board Games, Puzzles & Strategy',
    text: 'Exploring strategy games, logic grids, and probability engines—fueling interactive apps on this site like Clue Investigator and Murdoku.'
  },
  {
    icon: '📊',
    title: 'Sports Analytics & Fantasy',
    text: 'Combining athletics with automated data pipelines, from high school track & cross country analytics dashboards to dynasty fantasy leagues.'
  },
  {
    icon: '🛠️',
    title: 'Dad-Built Family Tech',
    text: 'Building playful mini-games, interactive story studios, and practical everyday tools inspired by raising two curious young kids.'
  },
  {
    icon: '👨‍💻',
    title: 'Hands-On Systems Tinkering',
    text: 'Staying close to the code every week—shipping experiments across React, Python, Kotlin/Android, and AWS cloud architecture.'
  }
];

const About = () => {
  return (
    <Container className="py-3 py-md-5 px-0 px-md-2">
      <Row className="align-items-center mb-4 mb-md-5">
        <Col md={5} className="text-center mb-3 mb-md-0">
          <Image src="./images/bio-photo.jpg" roundedCircle fluid style={{ maxHeight: '240px', width: 'auto' }} className="shadow" alt="Pepper Pancoast" />
        </Col>
        <Col md={7}>
          <h2 className="display-5 fw-bold mb-3">Hello, I&apos;m Pepper.</h2>
          <p className="lead text-muted mb-4">
            Engineering Leader, AI Systems Tinkerer, and Nerd at heart.
          </p>
          <p className="fs-5">
            Born and raised in Hanford, CA, I&apos;ve journeyed through life to settle in Lee&apos;s Summit, MO (Kansas City area) with my wife, our two young kids, and our puggle.
          </p>
          <p>
            Becoming a dad has only amplified my love for building things—whether that&apos;s crafting playful games and interactive stories for family life, shipping practical mobile tools for safe Celiac living, or diving deep into endurance training and home-lab automation.
          </p>
          <p className="mt-3 text-muted">
            Professionally, I serve as the <strong>Senior Director of Engineering at Netsmart</strong>, where I lead global, multi-disciplinary teams across the CareConnect and CareFabric interoperability platforms. My background spans from Electrical Engineering to directing international cloud, healthcare interoperability, and AI-native engineering teams.
          </p>
        </Col>
      </Row>

      <Row className="mb-5">
        <Col>
          <h3 className="fw-bold border-bottom pb-2 mb-4">My Philosophy</h3>
          <p className="fs-5">
            I believe in the power of <strong>continuous learning</strong> and <strong>pragmatic innovation</strong>.
            Technology is a tool to solve human problems, and the best solutions come from diverse teams feeling empowered to experiment, measure, and iterate quickly.
            Leading with empathy, clarity, and hands-on curiosity is just as important as writing clean code.
          </p>
        </Col>
      </Row>

      <Row className="mb-5">
        <Col>
          <div className="d-flex justify-content-between align-items-baseline flex-wrap gap-2 border-bottom pb-2 mb-4">
            <h3 className="fw-bold mb-0">How I Work With AI</h3>
            <Button as={Link} to="/blog" variant="link" className="p-0 text-decoration-none fw-semibold">
              Read the full AI write-ups &rarr;
            </Button>
          </div>
          <p className="text-secondary mb-4">
            I treat AI as an applied systems engineering discipline—both across enterprise engineering teams and in my own 24/7 personal AI lab. Here are the patterns that actually hold up in daily practice:
          </p>
          <Row className="g-4">
            {aiPrinciples.map((item, idx) => (
              <Col md={6} key={idx}>
                <Card className="h-100 border-0 shadow-sm bg-white">
                  <Card.Body>
                    <div className="d-flex align-items-center mb-2">
                      <span className="fs-3 me-2">{item.icon}</span>
                      <Card.Title className="fw-bold mb-0 h5">{item.title}</Card.Title>
                    </div>
                    <Card.Text className="text-secondary mb-0">
                      {item.text}
                    </Card.Text>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        </Col>
      </Row>

      <Row>
        <Col>
          <h3 className="fw-bold border-bottom pb-2 mb-4">Personal Interests</h3>
        </Col>
      </Row>
      <Row className="g-4">
        {personalInterests.map((interest, idx) => (
          <Col md={4} key={idx}>
            <Card className="h-100 border-0 shadow-sm bg-light">
              <Card.Body className="text-center">
                <div className="display-4 mb-2">{interest.icon}</div>
                <Card.Title className="fw-bold">{interest.title}</Card.Title>
                <Card.Text className="text-secondary">
                  {interest.text}
                </Card.Text>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>
    </Container>
  );
};

export default About;
