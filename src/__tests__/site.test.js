import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { solveClueKnowledge } from '../hooks/useClueEngine';
import { CHARACTERS, FURNITURE_ICONS, TEMPLATES } from '../pages/projects/murdokuTemplates';
import Layout from '../components/Layout';
import Home from '../pages/Home';
import About from '../pages/About';
import Blog from '../pages/Blog';
import InteractiveHub from '../pages/InteractiveHub';
import ClueTracker from '../pages/projects/ClueTracker';
import KidsCorner from '../pages/projects/KidsCorner';
import MosesBrownTrack from '../pages/projects/MosesBrownTrack';
import PlaylistConverter from '../pages/projects/PlaylistConverter';
import StoryTime from '../pages/projects/StoryTime';
import MocktailRecipes from '../pages/projects/MocktailRecipes';
import GitHubProjects from '../pages/projects/GitHubProjects';
import Murdoku from '../pages/projects/Murdoku';
import EnduranceLab from '../pages/projects/EnduranceLab';
import FhirRadar from '../pages/projects/FhirRadar';
import FhirRadarDetail from '../pages/projects/FhirRadarDetail';
import resume from '../data/resume.json';
import posts from '../data/posts.json';
import trackStats from '../data/track_stats.json';
import fitnessStats from '../data/fitness_stats.json';
import fhirRadar from '../data/fhir_radar.json';

const REPO_ROOT = path.resolve(import.meta.dirname, '..', '..');

describe('Clue Deduction Engine', () => {
  const baseConfig = {
    players: ['Paul', 'Haley', 'Sam'],
    userIndex: 0,
    cards: {
      suspects: ['Scarlet', 'Mustard'],
      weapons: ['Knife', 'Rope'],
      rooms: ['Kitchen', 'Study'],
    },
  };

  it('returns null when config is missing', () => {
    expect(solveClueKnowledge(null, [], [])).toBeNull();
  });

  it('marks user cards as owned and unavailable to all others and envelope', () => {
    const matrix = solveClueKnowledge(baseConfig, ['Scarlet', 'Knife'], []);
    expect(matrix[0]['Scarlet']).toBe(1);
    expect(matrix[1]['Scarlet']).toBe(-1);
    expect(matrix[2]['Scarlet']).toBe(-1);
    expect(matrix[3]['Scarlet']).toBe(-1); // Envelope
  });

  it('deduces disprover card via Rule of 3 when 2 of 3 cards are eliminated', () => {
    const turns = [
      {
        suggesterIndex: 0,
        cards: { suspect: 'Scarlet', weapon: 'Knife', room: 'Study' },
        disproverIndex: 1,
        shownCard: null,
      },
    ];
    // User holds Scarlet & Knife -> Player 1 cannot hold them, so Player 1 MUST hold Study
    const matrix = solveClueKnowledge(baseConfig, ['Scarlet', 'Knife'], turns);
    expect(matrix[1]['Study']).toBe(1);
    expect(matrix[2]['Study']).toBe(-1);
    expect(matrix[3]['Study']).toBe(-1);
  });

  it('places card in envelope when every player passes', () => {
    const turns = [
      {
        suggesterIndex: 0,
        cards: { suspect: 'Mustard', weapon: 'Rope', room: 'Kitchen' },
        disproverIndex: -1,
      },
      {
        suggesterIndex: 1,
        cards: { suspect: 'Mustard', weapon: 'Rope', room: 'Kitchen' },
        disproverIndex: -1,
      },
    ];
    const matrix = solveClueKnowledge(baseConfig, [], turns);
    expect(matrix[3]['Mustard']).toBe(1);
    expect(matrix[3]['Rope']).toBe(1);
    expect(matrix[3]['Kitchen']).toBe(1);
  });

  it('propagates multi-turn chain deductions across 4 players with wraparound passes', () => {
    const fourPlayerConfig = {
      players: ['Paul', 'Haley', 'Sam', 'DJ'],
      userIndex: 0,
      cards: {
        suspects: ['Scarlet', 'Mustard', 'Plum'],
        weapons: ['Knife', 'Rope', 'Wrench'],
        rooms: ['Kitchen', 'Study', 'Hall'],
      },
    };
    const turns = [
      // Player 2 suggests -> Player 3 passes, Player 0 passes, Player 1 disproves
      {
        suggesterIndex: 2,
        cards: { suspect: 'Plum', weapon: 'Wrench', room: 'Hall' },
        disproverIndex: 1,
        shownCard: null,
      },
      // Player 0 suggests -> Player 1 passes (cannot hold Plum or Wrench!)
      {
        suggesterIndex: 0,
        cards: { suspect: 'Plum', weapon: 'Wrench', room: 'Kitchen' },
        disproverIndex: 2,
        shownCard: null,
      },
    ];
    // Because Player 1 passed on Plum & Wrench in Turn 2, Turn 1 forces Player 1 to hold Hall!
    const matrix = solveClueKnowledge(fourPlayerConfig, ['Scarlet'], turns);
    expect(matrix[3]['Plum']).toBe(-1); // Passed in Turn 1
    expect(matrix[1]['Hall']).toBe(1); // Deduced via Rule of 3 chain!
    expect(matrix[2]['Hall']).toBe(-1);
    expect(matrix[4]['Hall']).toBe(-1); // Envelope cannot have Hall
  });
});

describe('Murdoku Puzzle Templates', () => {
  it('defines 9 unique characters and valid furniture icons', () => {
    expect(CHARACTERS).toHaveLength(9);
    const ids = new Set(CHARACTERS.map((c) => c.id));
    expect(ids.size).toBe(9);
    expect(Object.keys(FURNITURE_ICONS).length).toBeGreaterThanOrEqual(6);
  });

  it('validates every Murdoku template has 81 grid cells, valid rooms, furniture, and clues', () => {
    expect(TEMPLATES.length).toBeGreaterThan(0);
    const validCharIds = new Set(CHARACTERS.map((c) => c.id));
    for (const tpl of TEMPLATES) {
      expect(tpl.name).toBeTruthy();
      expect(tpl.rooms).toHaveLength(81);
      for (const roomId of tpl.rooms) {
        expect(roomId).toBeGreaterThanOrEqual(0);
        expect(roomId).toBeLessThanOrEqual(8);
      }
      expect(tpl.clues.length).toBeGreaterThanOrEqual(4);
      expect(validCharIds.has(tpl.murdererId)).toBe(true);
      for (const [cellIdx, item] of Object.entries(tpl.furniture)) {
        expect(Number(cellIdx)).toBeGreaterThanOrEqual(0);
        expect(Number(cellIdx)).toBeLessThan(81);
        expect(FURNITURE_ICONS[item]).toBeTruthy();
      }
    }
  });
});

describe('Resume & Blog Data Integrity', () => {
  it('has valid resume basics and profile links', () => {
    expect(resume.basics.name).toBeTruthy();
    expect(resume.basics.label).toBeTruthy();
    expect(resume.basics.email).toContain('@');
    expect(Array.isArray(resume.basics.profiles)).toBe(true);
    expect(resume.basics.profiles.length).toBeGreaterThan(0);
  });

  it('has well-formed blog posts with unique IDs and ISO dates', () => {
    expect(Array.isArray(posts)).toBe(true);
    expect(posts.length).toBeGreaterThan(0);
    const seenIds = new Set();
    for (const post of posts) {
      expect(post.id).toBeTruthy();
      expect(seenIds.has(post.id)).toBe(false);
      seenIds.add(post.id);
      expect(post.title).toBeTruthy();
      expect(post.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(post.content.length).toBeGreaterThan(50);
      if (post.date.startsWith('2026-') && post.aiAuthored) {
        expect(typeof post.aiNote === 'string' && post.aiNote.length > 10).toBe(true);
      }
    }
    const aiPosts = posts.filter((p) => p.aiAuthored);
    expect(aiPosts.length).toBeGreaterThan(0);
  });

  it('validates Moses Brown track_stats.json schema and public site assets', () => {
    expect(Array.isArray(trackStats.recent_performances)).toBe(true);
    expect(trackStats.recent_performances.length).toBeGreaterThan(0);
    for (const perf of trackStats.recent_performances) {
      expect(perf.athlete).toBeTruthy();
      expect(perf.event).toBeTruthy();
      expect(perf.mark).toBeTruthy();
    }

    // Validates Endurance & Athletic Telemetry Lab sanitized fitness_stats.json
    expect(fitnessStats.schema_version).toBe('1.0.0');
    expect(fitnessStats.scorecard.vo2_max).toBeGreaterThan(40);
    expect(fitnessStats.scorecard.aerobic_efficiency_factor).toBeGreaterThan(0.9);
    expect(fitnessStats.scorecard.tendon_armor_streak_days).toBeGreaterThanOrEqual(9);
    expect(fitnessStats.goal_tracking).toBeTruthy();
    expect(fitnessStats.goal_tracking.overall_status).toBeTruthy();
    expect(Array.isArray(fitnessStats.goal_tracking.pillars)).toBe(true);
    expect(fitnessStats.goal_tracking.pillars.length).toBeGreaterThanOrEqual(5);
    expect(Array.isArray(fitnessStats.goal_tracking.risks)).toBe(true);
    expect(fitnessStats.goal_tracking.active_goal.goal_time).toBeTruthy();
    expect(Array.isArray(fitnessStats.roadmap_2027)).toBe(true);
    expect(fitnessStats.roadmap_2027.length).toBeGreaterThanOrEqual(3);
    expect(Array.isArray(fitnessStats.shoe_rotation)).toBe(true);
    expect(fitnessStats.shoe_rotation.some((s) => s.name === 'Whitin Barefoot')).toBe(true);

    // Validates At-Risk Focus, Multi-Sport Modality Tracking, Speed Trends & Monthly Tracker
    expect(fitnessStats.at_risk_focus).toBeTruthy();
    expect(Array.isArray(fitnessStats.at_risk_focus.items)).toBe(true);
    expect(fitnessStats.at_risk_focus.items.some((i) => i.id === 'tendon_acwr')).toBe(true);
    expect(fitnessStats.at_risk_focus.items.some((i) => i.id === 'decoupling')).toBe(true);
    expect(fitnessStats.modality_tracking).toBeTruthy();
    expect(fitnessStats.modality_tracking.modalities.map((m) => m.id)).toEqual([
      'outdoor_run',
      'treadmill_run',
      'peloton',
      'outdoor_cycle',
    ]);
    expect(fitnessStats.speed_trends).toBeTruthy();
    expect(Array.isArray(fitnessStats.speed_trends.monthly_speed)).toBe(true);
    expect(Array.isArray(fitnessStats.speed_trends.recent_runs)).toBe(true);
    expect(fitnessStats.monthly_tracker).toBeTruthy();
    expect(fitnessStats.monthly_tracker.months.length).toBeGreaterThanOrEqual(10);

    // Validates Windows 8 Live Tiles & Performance Lab extensions
    expect(fitnessStats.today_mission).toBeTruthy();
    expect(['green', 'amber', 'red']).toContain(fitnessStats.today_mission.readiness_tier);
    expect(fitnessStats.today_mission.today.outdoor).toBeTruthy();
    expect(fitnessStats.today_mission.today.treadmill).toBeTruthy();
    expect(fitnessStats.today_mission.acwr_simulator_inputs.shoes.length).toBeGreaterThanOrEqual(2);
    expect(fitnessStats.consistency_heatmap).toBeTruthy();
    expect(fitnessStats.consistency_heatmap.days).toHaveLength(84);
    expect(fitnessStats.consistency_heatmap.armor_last_7d).toHaveLength(7);
    expect(fitnessStats.training_balance).toBeTruthy();
    expect(Object.keys(fitnessStats.training_balance.windows)).toEqual(['30d', '90d', 'ytd']);
    expect(Array.isArray(fitnessStats.pr_shelf)).toBe(true);
    expect(fitnessStats.pr_shelf.length).toBeGreaterThanOrEqual(4);
    expect(fitnessStats.race_projection).toBeTruthy();
    expect(fitnessStats.race_projection.goal_time_str).toBe('1:59:59');
    expect(fitnessStats.weekly_compliance).toBeTruthy();
    expect(fitnessStats.weekly_compliance.days).toHaveLength(7);
    expect(fitnessStats.fitness_form_curve).toBeTruthy();
    expect(fitnessStats.fitness_form_curve.points.length).toBeGreaterThanOrEqual(15);
    expect(fitnessStats.cycling_guardrail_calendar).toBeTruthy();
    expect(fitnessStats.cycling_guardrail_calendar.days).toHaveLength(7);

    const cname = fs.readFileSync(path.join(REPO_ROOT, 'public/CNAME'), 'utf-8').trim();
    expect(cname.length).toBeGreaterThan(3);

    const privacyHtml = fs.readFileSync(
      path.join(REPO_ROOT, 'public/glutenshield/privacy.html'),
      'utf-8'
    );
    expect(privacyHtml.toLowerCase()).toContain('privacy');

    // Local favicon & Puppy Puzzle SVG assets (no brittle third-party image CDNs)
    const indexHtml = fs.readFileSync(path.join(REPO_ROOT, 'index.html'), 'utf-8');
    expect(indexHtml).toContain('/favicon.svg');
    expect(indexHtml).not.toContain('raw.githubusercontent.com');
    expect(fs.existsSync(path.join(REPO_ROOT, 'public/favicon.svg'))).toBe(true);
    expect(fs.existsSync(path.join(REPO_ROOT, 'public/images/puppy-puzzle.svg'))).toBe(true);

    const puzzleSrc = fs.readFileSync(
      path.join(REPO_ROOT, 'src/components/KidsCorner/PicturePuzzle.jsx'),
      'utf-8'
    );
    expect(puzzleSrc).toContain('puppy-puzzle.svg');
    expect(puzzleSrc).not.toContain('unsplash.com');

    // GitHub Projects points to real org repo & Mocktail Recipes is fully stocked
    const ghSrc = fs.readFileSync(
      path.join(REPO_ROOT, 'src/pages/projects/GitHubProjects.jsx'),
      'utf-8'
    );
    expect(ghSrc).toContain('https://github.com/turnbasedbesties/turn-based-besties');
    expect(ghSrc).not.toContain('https://github.com/drtootsie/turn-based-besties');

    const mocktailSrc = fs.readFileSync(
      path.join(REPO_ROOT, 'src/pages/projects/MocktailRecipes.jsx'),
      'utf-8'
    );
    expect(mocktailSrc).not.toContain('Coming Soon');
    expect(mocktailSrc).toContain('100% Gluten-Free');

    // Validates FHIR & Interop Regulatory Radar data schema (cards + deep-dive pages)
    expect(fhirRadar.schema_version).toBe('1.0.0');
    expect(Array.isArray(fhirRadar.requirements)).toBe(true);
    expect(fhirRadar.requirements.length).toBeGreaterThanOrEqual(10);
    expect(fhirRadar.requirements.some((r) => r.id === 'cms-0057-f')).toBe(true);
    expect(fhirRadar.requirements.some((r) => r.id === 'part-2-hipaa-2026')).toBe(true);
    expect(fhirRadar.requirements.some((r) => r.id === 'bhin-26-008')).toBe(true);
    expect(fhirRadar.requirements.some((r) => r.id === 'bhin-26-013')).toBe(true);
    expect(fhirRadar.requirements.some((r) => r.id === 'hti-5-final')).toBe(true);
    expect(fhirRadar.requirements.some((r) => r.id === 'tefca-facilitated-fhir')).toBe(true);
    for (const req of fhirRadar.requirements) {
      expect(typeof req.tweet_summary === 'string' && req.tweet_summary.length > 30).toBe(true);
      expect(Array.isArray(req.due_dates) && req.due_dates.length >= 2).toBe(true);
      expect(
        Array.isArray(req.workflow_diagram?.steps) && req.workflow_diagram.steps.length >= 4
      ).toBe(true);
      expect(
        Array.isArray(req.impacted_integrations) && req.impacted_integrations.length >= 3
      ).toBe(true);
      expect(
        Array.isArray(req.certification_requirements?.criteria) &&
          req.certification_requirements.criteria.length >= 3
      ).toBe(true);
      expect(
        Array.isArray(req.fhir_resource_details) && req.fhir_resource_details.length >= 4
      ).toBe(true);
      expect(Array.isArray(req.comparison?.rows) && req.comparison.rows.length >= 4).toBe(true);
    }
    const tefcaRule = fhirRadar.requirements.find((r) => r.id === 'tefca-facilitated-fhir');
    expect(tefcaRule.comparison.title).toContain('Facilitated FHIR');
    expect(tefcaRule.comparison.title).toContain('Standard');
    expect(Array.isArray(fhirRadar.personas)).toBe(true);
    expect(fhirRadar.personas).toContain('Behavioral Health & SUD');
    expect(fhirRadar.personas).toContain('Post-Acute & LTPAC');
    expect(fhirRadar.personas).toContain('QHIN & TEFCA Network');
  });
});

describe('Route Render Smoke Checks (SSR)', () => {
  const routes = [
    ['/', Home],
    ['/about', About],
    ['/blog', Blog],
    ['/hub', InteractiveHub],
    ['/projects', GitHubProjects],
    ['/projects/clue', ClueTracker],
    ['/projects/murdoku', Murdoku],
    ['/projects/quakers-track', MosesBrownTrack],
    ['/projects/endurance-lab', EnduranceLab],
    ['/projects/fhir-radar', FhirRadar],
    ['/projects/fhir-radar/cms-0057-f', FhirRadarDetail, 'projects/fhir-radar/:ruleId'],
    ['/projects/fhir-radar/bhin-26-008', FhirRadarDetail, 'projects/fhir-radar/:ruleId'],
    ['/projects/fhir-radar/bhin-26-013', FhirRadarDetail, 'projects/fhir-radar/:ruleId'],
    ['/projects/fhir-radar/tefca-facilitated-fhir', FhirRadarDetail, 'projects/fhir-radar/:ruleId'],
    ['/projects/kids-corner', KidsCorner],
    ['/projects/convert', PlaylistConverter],
    ['/projects/story-time', StoryTime],
    ['/projects/mocktail-recipes', MocktailRecipes],
  ];

  it('renders every site route cleanly without runtime ReferenceErrors', { timeout: 15000 }, () => {
    const prevStorage = globalThis.localStorage;
    const prevWindow = globalThis.window;
    globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
    globalThis.window = globalThis;
    try {
      for (const [routePath, Component, routePattern] of routes) {
        const html = renderToString(
          React.createElement(
            MemoryRouter,
            { initialEntries: [routePath] },
            React.createElement(
              Routes,
              null,
              React.createElement(
                Route,
                { path: '/', element: React.createElement(Layout) },
                React.createElement(Route, {
                  path: routePattern || (routePath === '/' ? '' : routePath.slice(1)),
                  element: React.createElement(Component),
                })
              )
            )
          )
        );
        expect(html.length, `Route ${routePath} rendered empty markup`).toBeGreaterThan(200);
        if (routePath === '/projects/fhir-radar/cms-0057-f') {
          expect(html).toContain('CDS Hooks');
          expect(html).toContain('XDR');
          expect(html).toContain('Certification Requirements');
        }
        if (routePath === '/projects/fhir-radar/bhin-26-008') {
          expect(html).toContain('BHIN 26-008');
          expect(html).toContain('CARIN Blue Button');
          expect(html).toContain('42 CFR Part 2');
        }
        if (routePath === '/projects/fhir-radar/bhin-26-013') {
          expect(html).toContain('BHIN 26-013');
          expect(html).toContain('ASCMI');
          expect(html).toContain('OPP-12');
        }
        if (routePath === '/projects/fhir-radar/tefca-facilitated-fhir') {
          expect(html).toContain('Facilitated FHIR');
          expect(html).toContain('Standard Point-to-Point FHIR');
        }
        if (routePath === '/') {
          expect(html).toContain('Career Timeline');
          expect(html).toContain('Expand All');
        }
        if (routePath === '/projects/endurance-lab') {
          expect(html).toContain('Pause Live Tiles');
          expect(html).toContain('At-Risk Sentinel');
          expect(html).toContain('Multi-Sport 2026');
          expect(html).toContain('No Zero Days');
        }
      }
    } finally {
      globalThis.localStorage = prevStorage;
      globalThis.window = prevWindow;
    }
  });
});
