import React from 'react';
import { Container, Row, Col } from 'react-bootstrap';
import PugglePatrol from '../components/InteractiveHub/PugglePatrol';
import AdventureLog from '../components/InteractiveHub/AdventureLog';
import MocktailMixer from '../components/InteractiveHub/MocktailMixer';
import MurdokuTeaser from '../components/InteractiveHub/MurdokuTeaser';
import { useMetroPreferences } from '../context/MetroThemeContext';
import LiveTile from '../components/Metro/LiveTile';

const InteractiveHub = () => {
  const { lightCanvas, toggleLightCanvas } = useMetroPreferences();

  return (
    <Container className="py-3 py-md-5 px-0 px-md-2">
      <section
        className={`metro-shell mb-4 ${lightCanvas ? 'is-light-canvas' : ''}`}
        aria-label="Family Fun Hub Start Screen"
      >
        <div className="metro-header">
          <div>
            <div className="tile-kicker" style={{ color: 'var(--metro-canvas-subtext)' }}>
              Pancoast Family Start Screen
            </div>
            <h1 className="metro-title">
              Family Fun <strong>Hub 🚀</strong>
            </h1>
            <p className="metro-subtitle">
              Interactive tools, games, and trackers for the Pancoast family adventures.
            </p>
          </div>
          <div className="metro-toolbar">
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

        {/* Quick-Launch Family App Tiles */}
        <div className="metro-grid">
          <LiveTile
            as="link"
            to="/projects/kids-corner"
            size="small"
            color="orange"
            ariaLabel="Open Kids Corner Games"
          >
            <div className="tile-top-row">
              <span className="tile-kicker">5 Games</span>
              <span aria-hidden="true">🎈</span>
            </div>
            <div className="tile-body">
              <div className="tile-kpi-sm">Kids Corner</div>
              <div className="tile-detail">Emoji Match, Puppy Puzzle &amp; Block Fit</div>
            </div>
            <div className="tile-footer">
              <span className="tile-label">Play →</span>
            </div>
          </LiveTile>

          <LiveTile
            as="link"
            to="/projects/story-time"
            size="small"
            color="purple"
            ariaLabel="Open AI Story Studio"
          >
            <div className="tile-top-row">
              <span className="tile-kicker">Bedtime</span>
              <span aria-hidden="true">✨</span>
            </div>
            <div className="tile-body">
              <div className="tile-kpi-sm">Story Studio</div>
              <div className="tile-detail">Generate illustrated family tales</div>
            </div>
            <div className="tile-footer">
              <span className="tile-label">Create →</span>
            </div>
          </LiveTile>

          <LiveTile
            as="link"
            to="/projects/mocktail-recipes"
            size="small"
            color="teal"
            ariaLabel="Open 100% Gluten-Free Mocktail Recipes"
          >
            <div className="tile-top-row">
              <span className="tile-kicker">100% GF</span>
              <span aria-hidden="true">🍹</span>
            </div>
            <div className="tile-body">
              <div className="tile-kpi-sm">Mocktails</div>
              <div className="tile-detail">Celiac-safe zero-proof recipes</div>
            </div>
            <div className="tile-footer">
              <span className="tile-label">Mix →</span>
            </div>
          </LiveTile>

          <LiveTile
            as="link"
            to="/projects/murdoku"
            size="small"
            color="crimson"
            ariaLabel="Open Murdoku Puzzle"
          >
            <div className="tile-top-row">
              <span className="tile-kicker">Mystery</span>
              <span aria-hidden="true">🧩</span>
            </div>
            <div className="tile-body">
              <div className="tile-kpi-sm">Murdoku</div>
              <div className="tile-detail">Solve the 9×9 deduction grid</div>
            </div>
            <div className="tile-footer">
              <span className="tile-label">Solve →</span>
            </div>
          </LiveTile>
        </div>
      </section>

      {/* Live Interactive Family Widgets */}
      <Row className="g-3 g-md-4 mb-3 mb-md-4">
        <Col lg={4}>
          <PugglePatrol />
        </Col>
        <Col lg={4}>
          <AdventureLog />
        </Col>
        <Col lg={4}>
          <MocktailMixer />
        </Col>
      </Row>

      <Row className="g-3 g-md-4">
        <Col lg={4}>
          <MurdokuTeaser />
        </Col>
        <Col lg={8}>
          <div className="trophy-tile accent-emerald d-flex flex-column justify-content-center p-4">
            <div className="tile-kicker">Family Milestone</div>
            <h2 className="fw-bold mt-1 mb-2 text-white">Winning the June Reset! 💰</h2>
            <p className="mb-0" style={{ color: 'rgba(255,255,255,0.94)' }}>
              Keep pushing! Every treat given to the dog and every mocktail mixed is one step closer
              to June.
            </p>
          </div>
        </Col>
      </Row>
    </Container>
  );
};

export default InteractiveHub;
