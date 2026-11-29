import React from 'react';
import { Container } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { useMetroPreferences, useLiveTileCycle } from '../context/MetroThemeContext';
import LiveTile from '../components/Metro/LiveTile';

const aiPrinciples = [
  {
    id: 'ai-0',
    icon: '🧠',
    color: 'cobalt',
    kicker: 'Context Hygiene',
    title: 'Context Hygiene Over Prompt Bloat',
    text: 'Auditing real-world agent harnesses showed that giant always-on instruction monoliths silently burn context and dilute accuracy. Dynamically loading tools, skills, and domain context only when needed keeps agents fast and sharp.'
  },
  {
    id: 'ai-1',
    icon: '🧭',
    color: 'teal',
    kicker: 'Engineering Rigor',
    title: 'Player-Coach AI Steering',
    text: 'AI should elevate engineering rigor—not accelerate "vibe-coding" debt. Codifying architecture guardrails, testing gates, and review standards into version-controlled steering scales senior judgment across the whole team.'
  },
  {
    id: 'ai-2',
    icon: '⚖️',
    color: 'purple',
    kicker: 'Model Routing',
    title: 'Right-Sized Model Routing',
    text: 'Not every task needs a frontier reasoning model. Routing routine terminal checks, lookups, and drafts to fast, lightweight models—while reserving heavy reasoning for complex architecture and compliance—cuts latency and cost dramatically.'
  },
  {
    id: 'ai-3',
    icon: '📱',
    color: 'indigo',
    kicker: 'Autonomous Agents',
    title: 'Asynchronous & Mobile-First Agents',
    text: 'The best AI workflows do not require babysitting a chat window. Short conversational prompts from a phone can delegate investigation, test verification, and daily telemetry briefings to autonomous background cloud agents.'
  }
];

const personalInterests = [
  {
    id: 'int-0',
    icon: '🏃‍♂️',
    color: 'emerald',
    title: 'Hybrid Endurance & Minimalist Running',
    to: '/projects/endurance-lab',
    text: 'Training for 10-milers and half marathons in minimalist footwear alongside long rides, Garmin telemetry, and data-driven recovery.'
  },
  {
    id: 'int-1',
    icon: '🤖',
    color: 'slate',
    title: 'Personal AI & Home Lab',
    to: '/blog',
    text: 'Tinkering with 24/7 cloud agents on lightweight VMs, self-hosted automation, and focused native Android utilities built for everyday life.'
  },
  {
    id: 'int-2',
    icon: '🎲',
    color: 'crimson',
    title: 'Board Games, Puzzles & Strategy',
    to: '/projects/murdoku',
    text: 'Exploring strategy games, logic grids, and probability engines—fueling interactive apps on this site like Clue Investigator and Murdoku.'
  },
  {
    id: 'int-3',
    icon: '📊',
    color: 'cobalt',
    title: 'Sports Analytics & Fantasy',
    to: '/projects/quakers-track',
    text: 'Combining athletics with automated data pipelines, from high school track & cross country analytics dashboards to dynasty fantasy leagues.'
  },
  {
    id: 'int-4',
    icon: '🛠️',
    color: 'orange',
    title: 'Dad-Built Family Tech',
    to: '/hub',
    text: 'Building playful mini-games, interactive story studios, and practical everyday tools inspired by raising two curious young kids.'
  },
  {
    id: 'int-5',
    icon: '👨‍💻',
    color: 'plum',
    title: 'Hands-On Systems Tinkering',
    to: '/projects',
    text: 'Staying close to the code every week—shipping experiments across React, Python, Kotlin/Android, and AWS cloud architecture.'
  }
];

const ABOUT_CYCLE_CONFIG = [
  ...aiPrinciples.map((p, i) => ({ id: p.id, ms: 7000 + i * 1500 })),
  ...personalInterests.map((p, i) => ({ id: p.id, ms: 8000 + (i % 3) * 1800 })),
];

const About = () => {
  const { lightCanvas, isPaused, toggleLightCanvas, togglePaused } = useMetroPreferences();
  const { flippedTiles, anyTileFlipped, toggleAllTiles } = useLiveTileCycle(ABOUT_CYCLE_CONFIG, true);

  return (
    <Container className="py-3 py-md-5 px-0 px-md-2">
      <section
        className={`metro-shell ${lightCanvas ? 'is-light-canvas' : ''}`}
        aria-label="About Pepper Pancoast Live Tiles"
      >
        <div className="metro-header">
          <div>
            <div className="tile-kicker" style={{ color: 'var(--metro-canvas-subtext)' }}>
              People Hub • Bio &amp; Principles
            </div>
            <h1 className="metro-title">
              Hello, I&apos;m <strong>Pepper.</strong>
            </h1>
            <p className="metro-subtitle">
              Engineering Leader, AI Systems Tinkerer, and Nerd at heart.
            </p>
          </div>

          <div className="metro-toolbar" role="group" aria-label="About live tile controls">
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

        {/* Bio + Philosophy Hero Tiles */}
        <div className="metro-grid mb-3">
          <LiveTile as="div" size="large" color="cobalt" ariaLabel="Pepper Pancoast Story">
            <div className="tile-top-row">
              <span className="tile-kicker">Hanford, CA → Kansas City</span>
              <span className="tile-badge-pill">Dad &amp; Builder</span>
            </div>
            <div className="tile-body">
              <div className="home-hero-tile-layout mb-2">
                <div className="home-hero-avatar">
                  <img src="./images/bio-photo.jpg" alt="Pepper Pancoast" />
                </div>
                <div style={{ flex: '1 1 180px' }}>
                  <div className="tile-detail" style={{ marginTop: 0 }}>
                    Born and raised in Hanford, CA, I&apos;ve journeyed through life to settle in Lee&apos;s Summit, MO (Kansas City area) with my wife, our two young kids, and our puggle.
                  </div>
                </div>
              </div>
              <div className="tile-detail">
                Becoming a dad has only amplified my love for building things—whether that&apos;s crafting playful games and interactive stories for family life, shipping practical mobile tools for safe Celiac living, or diving deep into endurance training and home-lab automation.
              </div>
            </div>
            <div className="tile-footer">
              <span className="tile-label">Personal Story</span>
            </div>
          </LiveTile>

          <LiveTile as="div" size="wide" color="slate" ariaLabel="Netsmart Engineering Leadership">
            <div className="tile-top-row">
              <span className="tile-kicker">Professional Leadership</span>
              <span className="tile-badge-pill">Netsmart</span>
            </div>
            <div className="tile-body">
              <div className="tile-kpi-sm" style={{ fontSize: '1.15rem' }}>
                Senior Director of Engineering
              </div>
              <div className="tile-detail">
                Leading global, multi-disciplinary teams across the CareConnect and CareFabric interoperability platforms—spanning Electrical Engineering roots to cloud architecture and AI-native delivery.
              </div>
            </div>
            <div className="tile-footer">
              <span className="tile-label">Healthcare Interoperability</span>
            </div>
          </LiveTile>

          <LiveTile as="div" size="wide" color="teal" ariaLabel="Engineering Philosophy">
            <div className="tile-top-row">
              <span className="tile-kicker">My Philosophy</span>
              <span className="tile-badge-pill">Pragmatic Innovation</span>
            </div>
            <div className="tile-body">
              <div className="tile-kpi-sm" style={{ fontSize: '1.12rem' }}>
                Continuous Learning &amp; Empathy
              </div>
              <div className="tile-detail">
                Technology is a tool to solve human problems, and the best solutions come from diverse teams feeling empowered to experiment, measure, and iterate quickly.
              </div>
            </div>
            <div className="tile-footer">
              <span className="tile-label">Leadership Ethos</span>
            </div>
          </LiveTile>
        </div>

        {/* How I Work With AI Live Tiles */}
        <div className="metro-group-heading">
          <span>How I Work With AI</span>
          <Link to="/blog" className="metro-ctrl-btn text-decoration-none">
            Read the full AI write-ups →
          </Link>
        </div>
        <div className="metro-grid mb-3">
          {aiPrinciples.map((item) => (
            <LiveTile
              key={item.id}
              as="button"
              onClick={toggleAllTiles}
              size="wide"
              color={item.color}
              flipped={Boolean(flippedTiles[item.id])}
              ariaLabel={`${item.title}: ${item.text}`}
              front={
                <>
                  <div className="tile-top-row">
                    <span className="tile-kicker">{item.kicker}</span>
                    <span aria-hidden="true" style={{ fontSize: '1.35rem' }}>{item.icon}</span>
                  </div>
                  <div className="tile-body">
                    <div className="tile-kpi-sm" style={{ fontSize: '1.2rem' }}>{item.title}</div>
                    <div className="tile-detail">Applied systems engineering pattern</div>
                  </div>
                  <div className="tile-footer">
                    <span className="tile-label">AI Systems</span>
                    <span className="tile-tap-hint">Tap to flip ↻</span>
                  </div>
                </>
              }
              back={
                <>
                  <div className="tile-top-row">
                    <span className="tile-kicker">{item.title}</span>
                  </div>
                  <div className="tile-body">
                    <div className="tile-detail" style={{ marginTop: 0 }}>{item.text}</div>
                  </div>
                  <div className="tile-footer">
                    <span className="tile-label">{item.kicker}</span>
                  </div>
                </>
              }
            />
          ))}
        </div>

        {/* Personal Interests Live Tiles */}
        <div className="metro-group-heading">
          <span>Personal Interests &amp; Live Apps</span>
        </div>
        <div className="metro-grid-3">
          {personalInterests.map((interest) => (
            <LiveTile
              key={interest.id}
              as="link"
              to={interest.to}
              size="small"
              color={interest.color}
              flipped={Boolean(flippedTiles[interest.id])}
              ariaLabel={`${interest.title}: ${interest.text}`}
              front={
                <>
                  <div className="tile-top-row">
                    <span className="tile-kicker">Interest</span>
                    <span aria-hidden="true" style={{ fontSize: '1.6rem' }}>{interest.icon}</span>
                  </div>
                  <div className="tile-body">
                    <div className="tile-kpi-sm" style={{ fontSize: '1.15rem' }}>{interest.title}</div>
                  </div>
                  <div className="tile-footer">
                    <span className="tile-label">Explore App</span>
                    <span className="tile-tap-hint">Open →</span>
                  </div>
                </>
              }
              back={
                <>
                  <div className="tile-top-row">
                    <span className="tile-kicker">{interest.title}</span>
                  </div>
                  <div className="tile-body">
                    <div className="tile-detail" style={{ marginTop: 0 }}>{interest.text}</div>
                  </div>
                  <div className="tile-footer">
                    <span className="tile-label">Launch →</span>
                  </div>
                </>
              }
            />
          ))}
        </div>
      </section>
    </Container>
  );
};

export default About;
