// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import React from 'react';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { axe } from './a11yMatchers';
import GitHubProjects from '../pages/projects/GitHubProjects';
import {
  fetchPublicRepos,
  filterAndSortRepos,
  normalizeGitHubRepo,
  GITHUB_REPOS_CACHE_KEY,
  GITHUB_USERNAME,
} from '../services/githubRepos';

const SAMPLE_API_REPOS = [
  {
    id: 1,
    name: 'drtootsie.github.io',
    full_name: 'drtootsie/drtootsie.github.io',
    description: 'Personal portfolio and telemetry labs.',
    html_url: 'https://github.com/drtootsie/drtootsie.github.io',
    homepage: 'https://pepperpancoast.com',
    language: 'JavaScript',
    topics: ['react', 'vite', 'vitest'],
    stargazers_count: 5,
    forks_count: 1,
    updated_at: '2026-12-20T12:00:00Z',
    pushed_at: '2026-12-22T12:00:00Z',
    fork: false,
    archived: false,
  },
  {
    id: 2,
    name: 'lane-nexus',
    full_name: 'drtootsie/lane-nexus',
    description: 'Gamepad-first C++20/SDL2 strategy roguelite.',
    html_url: 'https://github.com/drtootsie/lane-nexus',
    homepage: '',
    language: 'C++',
    topics: ['cpp20', 'sdl2'],
    stargazers_count: 2,
    forks_count: 0,
    updated_at: '2026-12-21T10:00:00Z',
    pushed_at: '2026-12-23T08:00:00Z',
    fork: false,
    archived: false,
  },
  {
    id: 3,
    name: 'some-forked-repo',
    full_name: 'drtootsie/some-forked-repo',
    description: 'Should be excluded by default.',
    html_url: 'https://github.com/drtootsie/some-forked-repo',
    homepage: '',
    language: 'Python',
    topics: [],
    stargazers_count: 10,
    forks_count: 0,
    updated_at: '2026-12-23T09:00:00Z',
    pushed_at: '2026-12-23T09:00:00Z',
    fork: true,
    archived: false,
  },
];

describe('githubRepos service', () => {
  beforeEach(() => {
    window.sessionStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    window.sessionStorage.clear();
  });

  it('normalizes, filters out forks/archived, and sorts by pushedAt descending', () => {
    const normalized = SAMPLE_API_REPOS.map(normalizeGitHubRepo);
    const filtered = filterAndSortRepos(normalized);
    expect(filtered.map((r) => r.name)).toEqual(['lane-nexus', 'drtootsie.github.io']);
  });

  it('fetches public repos from GitHub API and caches them in sessionStorage', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => SAMPLE_API_REPOS,
    });

    const first = await fetchPublicRepos({ fetchImpl: fetchMock });
    expect(first.fromCache).toBe(false);
    expect(first.repos).toHaveLength(2);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toContain(`/users/${GITHUB_USERNAME}/repos`);

    const second = await fetchPublicRepos({ fetchImpl: fetchMock });
    expect(second.fromCache).toBe(true);
    expect(second.repos).toHaveLength(2);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(
      window.sessionStorage.getItem(`${GITHUB_REPOS_CACHE_KEY}:${GITHUB_USERNAME}`)
    ).toBeTruthy();
  });

  it('throws a descriptive error on GitHub API rate limit', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      status: 403,
    });

    await expect(fetchPublicRepos({ fetchImpl: fetchMock })).rejects.toThrow(/rate limit/i);
  });
});

describe('GitHubProjects page', () => {
  beforeEach(() => {
    window.sessionStorage.clear();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    window.sessionStorage.clear();
  });

  it('fetches and renders public repositories with language and search filtering and passes axe', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => SAMPLE_API_REPOS,
    });

    const { container } = render(
      <MemoryRouter>
        <GitHubProjects />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('lane-nexus')).toBeTruthy();
    });
    expect(screen.getByText('drtootsie.github.io')).toBeTruthy();
    expect(screen.queryByText('some-forked-repo')).toBeNull();

    // Filter by language
    fireEvent.click(screen.getByRole('button', { name: 'C++' }));
    expect(screen.getByText('lane-nexus')).toBeTruthy();
    expect(screen.queryByText('drtootsie.github.io')).toBeNull();

    // Reset to All and filter by search
    fireEvent.click(screen.getByRole('button', { name: 'All' }));
    fireEvent.change(
      screen.getByRole('searchbox', { name: /Filter public GitHub repositories/i }),
      {
        target: { value: 'telemetry' },
      }
    );
    expect(screen.getByText('drtootsie.github.io')).toBeTruthy();
    expect(screen.queryByText('lane-nexus')).toBeNull();

    // Clear search and verify axe-core WCAG 2.1 AA compliance
    fireEvent.change(
      screen.getByRole('searchbox', { name: /Filter public GitHub repositories/i }),
      {
        target: { value: '' },
      }
    );
    const results = await axe(container, {
      runOnly: {
        type: 'tag',
        values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'],
      },
    });
    expect(results).toHaveNoViolations();
  });

  it('renders a graceful fallback when GitHub API is unavailable', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('Network offline'));

    render(
      <MemoryRouter>
        <GitHubProjects />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(
        screen.getByText(/Live GitHub repository feed is temporarily unavailable/i)
      ).toBeTruthy();
    });
    expect(
      screen.getByRole('link', { name: /Browse @drtootsie repositories on GitHub/i })
    ).toBeTruthy();
  });
});
