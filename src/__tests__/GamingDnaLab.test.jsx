// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest';
import React from 'react';
import { render, screen, cleanup, fireEvent, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import GamingDnaLab, { PREFS_STORAGE_KEY } from '../pages/projects/GamingDnaLab';
import gamingData from '../data/gaming_stats.json';

afterEach(() => {
  cleanup();
  window.localStorage.clear();
});

function renderLab() {
  return render(
    <MemoryRouter>
      <GamingDnaLab />
    </MemoryRouter>
  );
}

describe('GamingDnaLab', () => {
  it('renders KPI summary, 4 DNA pillars, guardrails, and unplayed recommendations', () => {
    renderLab();

    expect(screen.getByRole('heading', { name: /Gaming DNA & Discovery Lab/i })).toBeTruthy();
    expect(screen.getByText(`${gamingData.summary.total_hours}h`)).toBeTruthy();
    expect(screen.getByText(`${gamingData.summary.nintendo_hours}h`)).toBeTruthy();
    expect(screen.getByText(`${gamingData.summary.xbox_hours}h`)).toBeTruthy();
    expect(screen.getByText(String(gamingData.recommendations.length))).toBeTruthy();

    for (const pillar of gamingData.dna.pillars) {
      expect(screen.getByRole('button', { name: new RegExp(pillar.name, 'i') })).toBeTruthy();
    }

    expect(screen.getByText(/5 Anti-Bloat Guardrails Active/i)).toBeTruthy();
    const firstRec = gamingData.recommendations[0];
    expect(screen.getByRole('heading', { name: firstRec.title })).toBeTruthy();
  });

  it('filters recommendations by platform, pillar, and search query', () => {
    renderLab();

    // Filter by pillar card click (Synergy Dungeon Crawlers)
    const synergyBtn = screen.getByRole('button', { name: /Synergy Dungeon Crawlers/i });
    fireEvent.click(synergyBtn);
    expect(synergyBtn.getAttribute('aria-pressed')).toBe('true');

    // Filter by platform Game Pass
    fireEvent.change(screen.getByLabelText('Platform'), {
      target: { value: 'Game Pass' },
    });
    expect(screen.getByRole('heading', { name: 'Monster Train' })).toBeTruthy();

    // Search query
    fireEvent.change(screen.getByLabelText('Search game recommendations'), {
      target: { value: 'Monster Train' },
    });
    const grid = document.querySelector('.gdna-rec-grid');
    expect(within(grid).getAllByRole('article')).toHaveLength(1);

    // Clear filters restores full recommendation list
    fireEvent.click(screen.getByRole('button', { name: /Clear Filters/i }));
    expect(synergyBtn.getAttribute('aria-pressed')).toBe('false');
    expect(within(document.querySelector('.gdna-rec-grid')).getAllByRole('article').length).toBe(
      gamingData.recommendations.length
    );
  });

  it('toggles wishlist, marks a game played with localStorage persistence, and restores from Hidden Locally', () => {
    renderLab();

    const targetRec =
      gamingData.recommendations.find((r) => !gamingData.server_prefs.wishlisted.includes(r.slug)) ||
      gamingData.recommendations[0];

    const card = screen
      .getByRole('heading', { name: targetRec.title })
      .closest('article');

    // Toggle wishlist on & verify wishlist tab count updates
    const wishlistBtn = within(card).getByRole('button', { name: /Wishlist/i });
    fireEvent.click(wishlistBtn);
    expect(wishlistBtn.getAttribute('aria-pressed')).toBe('true');

    const storedAfterWish = JSON.parse(window.localStorage.getItem(PREFS_STORAGE_KEY));
    expect(storedAfterWish.wishlisted).toContain(targetRec.slug);

    // Mark Played -> immediately hides from Discovery and persists in localStorage
    const playedBtn = within(card).getByRole('button', { name: `Mark Played: ${targetRec.title}` });
    fireEvent.click(playedBtn);
    expect(screen.queryByRole('heading', { name: targetRec.title })).toBeNull();

    const storedAfterPlay = JSON.parse(window.localStorage.getItem(PREFS_STORAGE_KEY));
    expect(storedAfterPlay.played).toContain(targetRec.slug);

    // Open Hidden Locally drawer and restore the title
    expect(screen.getByText(/Hidden Locally \(1\)/i)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Manage Hidden/i }));
    fireEvent.click(screen.getByRole('button', { name: `Restore ${targetRec.title}` }));

    expect(screen.getByRole('heading', { name: targetRec.title })).toBeTruthy();
    const storedAfterRestore = JSON.parse(window.localStorage.getItem(PREFS_STORAGE_KEY));
    expect(storedAfterRestore.played).not.toContain(targetRec.slug);
  });

  it('switches to Lifetime Library tab, searches Halo, and paginates with Load More Games', () => {
    renderLab();

    fireEvent.click(screen.getByRole('tab', { name: /Lifetime Library/i }));

    // Initially paginated to 30 items
    const initialRows = document.querySelectorAll('.gdna-lib-row');
    expect(initialRows.length).toBe(30);

    // Load more increases rendered count to 60
    const loadMoreBtn = screen.getByRole('button', { name: /Load More Games/i });
    fireEvent.click(loadMoreBtn);
    expect(document.querySelectorAll('.gdna-lib-row').length).toBe(60);

    // Search for Halo
    fireEvent.change(screen.getByLabelText('Search synced game library'), {
      target: { value: 'Halo' },
    });
    expect(screen.getByText('Halo 5: Guardians')).toBeTruthy();
  });
});
