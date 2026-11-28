import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { solveClueKnowledge } from '../hooks/useClueEngine';
import { CHARACTERS, FURNITURE_ICONS, TEMPLATES } from '../pages/projects/murdokuTemplates';
import resume from '../data/resume.json';
import posts from '../data/posts.json';
import trackStats from '../data/track_stats.json';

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
    expect(matrix[1]['Hall']).toBe(1);  // Deduced via Rule of 3 chain!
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

    const cname = fs.readFileSync(path.join(REPO_ROOT, 'public/CNAME'), 'utf-8').trim();
    expect(cname.length).toBeGreaterThan(3);

    const privacyHtml = fs.readFileSync(
      path.join(REPO_ROOT, 'public/glutenshield/privacy.html'),
      'utf-8'
    );
    expect(privacyHtml.toLowerCase()).toContain('privacy');
  });
});
