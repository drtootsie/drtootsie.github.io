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

afterEach(() => {
  cleanup();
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
  ['/projects/kids-corner', KidsCorner],
  ['/projects/convert', PlaylistConverter],
  ['/projects/story-time', StoryTime],
  ['/projects/mocktail-recipes', MocktailRecipes],
];

function renderRoute(routePath, Component) {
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
            path: routePath === '/' ? '' : routePath.slice(1),
            element: React.createElement(Component),
          })
        )
      )
    )
  );
}

describe('Accessibility (axe-core WCAG 2.1 AA)', { timeout: 20000 }, () => {
  for (const [routePath, Component] of ROUTES) {
    it(`has no axe-core violations on ${routePath}`, async () => {
      const { container } = renderRoute(routePath, Component);
      const results = await axe(container, {
        runOnly: {
          type: 'tag',
          values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'],
        },
      });
      expect(results).toHaveNoViolations();
    });
  }

  it('has no axe-core violations when Endurance Lab switches to Full Telemetry', async () => {
    const { container, getByRole } = renderRoute('/projects/endurance-lab', EnduranceLab);
    const fullBtn = getByRole('button', { name: /Full Telemetry/i });
    fireEvent.click(fullBtn);
    const results = await axe(container, {
      runOnly: {
        type: 'tag',
        values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'],
      },
    });
    expect(results).toHaveNoViolations();
  });

  it('has no axe-core violations on Endurance Lab Trends & Tracker tab', async () => {
    const { container, getByRole } = renderRoute('/projects/endurance-lab', EnduranceLab);
    const trendsTab = getByRole('tab', { name: /Trends & Tracker/i });
    fireEvent.click(trendsTab);
    fireEvent.click(getByRole('button', { name: /Recent 12 Runs/i }));
    const results = await axe(container, {
      runOnly: {
        type: 'tag',
        values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'],
      },
    });
    expect(results).toHaveNoViolations();
  });

  it('has no axe-core violations when opening a Blog post modal', async () => {
    const { baseElement, getAllByRole } = renderRoute('/blog', Blog);
    const readButtons = getAllByRole('button', { name: /Read More/i });
    fireEvent.click(readButtons[0]);
    const results = await axe(baseElement, {
      runOnly: {
        type: 'tag',
        values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'],
      },
    });
    expect(results).toHaveNoViolations();
  });
});
