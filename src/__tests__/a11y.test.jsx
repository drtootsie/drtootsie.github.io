// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest';
import React from 'react';
import { render, cleanup, fireEvent } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { axe } from './a11yMatchers';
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
import GamingDnaLab from '../pages/projects/GamingDnaLab';
import FhirRadar from '../pages/projects/FhirRadar';
import FhirRadarDetail from '../pages/projects/FhirRadarDetail';

afterEach(() => {
  cleanup();
  window.localStorage.clear();
});

const ROUTES = [
  ['/', Home],
  ['/about', About],
  ['/blog', Blog],
  ['/hub', InteractiveHub],
  ['/projects', GitHubProjects],
  ['/projects/clue', ClueTracker],
  ['/projects/murdoku', Murdoku],
  ['/projects/quakers-track', MosesBrownTrack],
  ['/projects/endurance-lab', EnduranceLab],
  ['/projects/gaming-dna', GamingDnaLab],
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

function renderRoute(routePath, Component, routePattern) {
  return render(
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
}

describe('Accessibility (axe-core WCAG 2.1 AA)', { timeout: 20000 }, () => {
  for (const [routePath, Component, routePattern] of ROUTES) {
    it(`has no axe-core violations on ${routePath}`, async () => {
      const { container } = renderRoute(routePath, Component, routePattern);
      const results = await axe(container, {
        runOnly: {
          type: 'tag',
          values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'],
        },
      });
      expect(results).toHaveNoViolations();
    });
  }

  it('has no axe-core violations on Home executive layout when expanding Career Timeline & Blog search', async () => {
    const { container, getByRole } = renderRoute('/', Home);
    fireEvent.click(getByRole('button', { name: /Expand All/i }));
    const results = await axe(container, {
      runOnly: {
        type: 'tag',
        values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'],
      },
    });
    expect(results).toHaveNoViolations();
  });

  it('has no axe-core violations when filtering Blog articles by category and search query', async () => {
    const { container, getByRole } = renderRoute('/blog', Blog);
    fireEvent.click(getByRole('button', { name: /Healthcare & FHIR/i }));
    fireEvent.change(getByRole('searchbox', { name: /Search blog articles/i }), {
      target: { value: 'FHIR' },
    });
    const results = await axe(container, {
      runOnly: {
        type: 'tag',
        values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'],
      },
    });
    expect(results).toHaveNoViolations();
  });

  it('has no axe-core violations when flipping Endurance Lab Live Tiles and switching to Light Canvas', async () => {
    const { container, getByRole } = renderRoute('/projects/endurance-lab', EnduranceLab);
    fireEvent.click(getByRole('button', { name: /Peek Back Faces/i }));
    fireEvent.click(getByRole('button', { name: /Light Canvas/i }));
    const results = await axe(container, {
      runOnly: {
        type: 'tag',
        values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'],
      },
    });
    expect(results).toHaveNoViolations();
  });

  it('has no axe-core violations on Endurance Lab Today Mission & Full Telemetry view', async () => {
    const { container, getByRole } = renderRoute('/projects/endurance-lab', EnduranceLab);
    fireEvent.click(getByRole('button', { name: /Today.s Mission/i }));
    fireEvent.click(getByRole('button', { name: /Full Telemetry/i }));
    const results = await axe(container, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
    });
    expect(results).toHaveNoViolations();
  });

  it('has no axe-core violations on Endurance Lab At-Risk Sentinel & What-If Simulator view', async () => {
    const { container, getByRole } = renderRoute('/projects/endurance-lab', EnduranceLab);
    fireEvent.click(getByRole('button', { name: /At-Risk Sentinel/i }));
    fireEvent.click(getByRole('button', { name: /After 3 Easy Deload Days/i }));
    const results = await axe(container, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
    });
    expect(results).toHaveNoViolations();
  });

  it('has no axe-core violations on Endurance Lab Trends & Tracker view', async () => {
    const { container, getByRole } = renderRoute('/projects/endurance-lab', EnduranceLab);
    fireEvent.click(getByRole('button', { name: /Multi-Sport 2026/i }));
    fireEvent.click(getByRole('button', { name: /Recent 12 Runs/i }));
    const results = await axe(container, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
    });
    expect(results).toHaveNoViolations();
  });

  it('has no axe-core violations on Endurance Lab Race Split Planner view', async () => {
    const { container, getByRole } = renderRoute('/projects/endurance-lab', EnduranceLab);
    fireEvent.click(getByRole('button', { name: /Race Countdown/i }));
    fireEvent.click(getByRole('button', { name: /Even Splits/i }));
    const results = await axe(container, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
    });
    expect(results).toHaveNoViolations();
  });

  it('has no axe-core violations on Endurance Lab Heatmap, PR Shelf & Filterable Log view', async () => {
    const { container, getByRole } = renderRoute('/projects/endurance-lab', EnduranceLab);
    fireEvent.click(getByRole('button', { name: /No Zero Days/i }));
    fireEvent.click(getByRole('button', { name: /Outdoor Run/i }));
    const results = await axe(container, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
    });
    expect(results).toHaveNoViolations();
  });

  it('has no axe-core violations on a full-page Blog post', async () => {
    const { baseElement } = renderRoute('/blog?post=14', Blog);
    const results = await axe(baseElement, {
      runOnly: {
        type: 'tag',
        values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'],
      },
    });
    expect(results).toHaveNoViolations();
  });

  it('has no axe-core violations when switching tabs and filtering in GamingDnaLab', async () => {
    const { container, getByRole } = renderRoute('/projects/gaming-dna', GamingDnaLab);
    fireEvent.click(getByRole('tab', { name: /Lifetime Library/i }));
    const resultsLib = await axe(container, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
    });
    expect(resultsLib).toHaveNoViolations();

    fireEvent.click(getByRole('tab', { name: /Wishlist/i }));
    const resultsWish = await axe(container, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
    });
    expect(resultsWish).toHaveNoViolations();
  });
});
