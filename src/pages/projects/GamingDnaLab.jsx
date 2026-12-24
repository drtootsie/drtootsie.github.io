import React, { useEffect, useMemo, useState } from 'react';
import { Button, Col, Form, Row } from 'react-bootstrap';
import gamingData from '../../data/gaming_stats.json';
import './GamingDnaLab.css';

export const PREFS_STORAGE_KEY = 'pp_gaming_dna_prefs_v1';
const LIBRARY_PAGE_SIZE = 30;

const PILLAR_META = {
  synergy_roguelite: {
    label: 'Roguelite Synergy',
    badgeClass: 'gdna-badge-synergy_roguelite',
  },
  kinetic_action: {
    label: 'Kinetic 60 FPS',
    badgeClass: 'gdna-badge-kinetic_action',
  },
  nintendo_charm: {
    label: 'Nintendo Craft',
    badgeClass: 'gdna-badge-nintendo_charm',
  },
  arcade_sports: {
    label: 'Arcade Sports',
    badgeClass: 'gdna-badge-arcade_sports',
  },
};

function getInitialPrefs() {
  const defaultPrefs = {
    wishlisted: Array.isArray(gamingData?.server_prefs?.wishlisted)
      ? gamingData.server_prefs.wishlisted
      : [],
    played: Array.isArray(gamingData?.server_prefs?.played_override)
      ? gamingData.server_prefs.played_override
      : [],
    dismissed: [],
  };
  if (typeof window === 'undefined' || !window.localStorage) {
    return defaultPrefs;
  }
  try {
    const raw = window.localStorage.getItem(PREFS_STORAGE_KEY);
    if (!raw) return defaultPrefs;
    const parsed = JSON.parse(raw);
    return {
      wishlisted: Array.isArray(parsed?.wishlisted) ? parsed.wishlisted : defaultPrefs.wishlisted,
      played: Array.isArray(parsed?.played) ? parsed.played : defaultPrefs.played,
      dismissed: Array.isArray(parsed?.dismissed) ? parsed.dismissed : [],
    };
  } catch {
    return defaultPrefs;
  }
}

function _platformBadgeClass(platformLabel) {
  const low = String(platformLabel || '').toLowerCase();
  if (low.includes('game pass')) return 'gdna-badge-gamepass';
  if (low.includes('xbox')) return 'gdna-badge-xbox';
  if (low.includes('switch') || low.includes('nintendo')) return 'gdna-badge-nintendo';
  return 'gdna-badge-neutral';
}

function hasGamePassTag(rec) {
  const inPlatforms = (rec.platforms || []).some((p) => p.toLowerCase().includes('game pass'));
  const inTags = (rec.tags || []).some((t) => t.toLowerCase().includes('game pass'));
  return inPlatforms || inTags;
}

const GamingDnaLab = () => {
  const [activeTab, setActiveTab] = useState('discovery');
  const [prefs, setPrefs] = useState(getInitialPrefs);
  const [showGuardrails, setShowGuardrails] = useState(false);
  const [showHiddenDrawer, setShowHiddenDrawer] = useState(false);
  const [expandedRecs, setExpandedRecs] = useState({});

  // Discovery filters
  const [recSearch, setRecSearch] = useState('');
  const [recPlatform, setRecPlatform] = useState('All');
  const [recPillar, setRecPillar] = useState('all');
  const [coopOnly, setCoopOnly] = useState(false);
  const [under20Only, setUnder20Only] = useState(false);
  const [recSort, setRecSort] = useState('match');

  // Library filters
  const [libSearch, setLibSearch] = useState('');
  const [libPlatform, setLibPlatform] = useState('all');
  const [libPillar, setLibPillar] = useState('all');
  const [libSort, setLibSort] = useState('hours');
  const [libVisibleCount, setLibVisibleCount] = useState(LIBRARY_PAGE_SIZE);

  useEffect(() => {
    try {
      window.localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // Ignore storage quota errors in constrained environments
    }
  }, [prefs]);

  const summary = gamingData?.summary || {};
  const connections = gamingData?.connections || {};
  const pillars = gamingData?.dna?.pillars || [];
  const negativeSignals = gamingData?.dna?.negative_signals || [];
  const allRecommendations = gamingData?.recommendations || [];
  const allGames = gamingData?.games || [];
  const catalogStats = gamingData?.catalog_stats || {};

  const playedSet = useMemo(() => new Set(prefs.played), [prefs.played]);
  const dismissedSet = useMemo(() => new Set(prefs.dismissed), [prefs.dismissed]);
  const wishlistedSet = useMemo(() => new Set(prefs.wishlisted), [prefs.wishlisted]);

  const activeCatalogRecs = useMemo(() => {
    return allRecommendations.filter(
      (rec) => !playedSet.has(rec.slug) && !dismissedSet.has(rec.slug)
    );
  }, [allRecommendations, playedSet, dismissedSet]);

  const hiddenLocalItems = useMemo(() => {
    const bySlug = new Map(allRecommendations.map((r) => [r.slug, r]));
    const items = [];
    for (const slug of prefs.played) {
      const rec = bySlug.get(slug);
      items.push({ slug, title: rec?.title || slug, reason: 'played' });
    }
    for (const slug of prefs.dismissed) {
      if (playedSet.has(slug)) continue;
      const rec = bySlug.get(slug);
      items.push({ slug, title: rec?.title || slug, reason: 'dismissed' });
    }
    return items;
  }, [allRecommendations, prefs.played, prefs.dismissed, playedSet]);

  const filteredRecs = useMemo(() => {
    const q = recSearch.trim().toLowerCase();
    const list = activeCatalogRecs.filter((rec) => {
      if (recPillar !== 'all' && rec.primary_pillar_id !== recPillar) {
        return false;
      }
      if (recPlatform !== 'All') {
        if (recPlatform === 'Game Pass') {
          if (!hasGamePassTag(rec)) return false;
        } else if (!(rec.platforms || []).includes(recPlatform)) {
          return false;
        }
      }
      if (coopOnly && !rec.coop) return false;
      const salePrice = Number(rec.sale_typical_usd ?? rec.price_usd ?? 99);
      if (under20Only && salePrice > 20) return false;
      if (q) {
        const haystack = [
          rec.title,
          rec.why_it_fits,
          rec.watch_out,
          rec.primary_pillar_name,
          ...(rec.dna_matches || []),
          ...(rec.platforms || []),
          ...(rec.tags || []),
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (recSort === 'sale') {
        return (a.sale_typical_usd ?? a.price_usd) - (b.sale_typical_usd ?? b.price_usd);
      }
      if (recSort === 'title') {
        return a.title.localeCompare(b.title);
      }
      return (b.match_pct ?? 0) - (a.match_pct ?? 0) || a.title.localeCompare(b.title);
    });
  }, [activeCatalogRecs, recPillar, recPlatform, coopOnly, under20Only, recSearch, recSort]);

  const filteredGames = useMemo(() => {
    const q = libSearch.trim().toLowerCase();
    const list = allGames.filter((g) => {
      if (libPlatform !== 'all' && g.platform !== libPlatform) return false;
      if (libPillar !== 'all' && !(g.pillars || []).includes(libPillar)) return false;
      if (q) {
        const haystack = `${g.title} ${g.device_type} ${g.platform}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (libSort === 'recent') {
        const da = a.last_played_date || '';
        const db = b.last_played_date || '';
        return db.localeCompare(da) || (b.total_minutes ?? 0) - (a.total_minutes ?? 0);
      }
      if (libSort === 'title') {
        return a.title.localeCompare(b.title);
      }
      if (libSort === 'metacritic') {
        const ma = typeof a.metacritic_score === 'number' ? a.metacritic_score : -1;
        const mb = typeof b.metacritic_score === 'number' ? b.metacritic_score : -1;
        return (
          mb - ma ||
          (b.total_minutes ?? 0) - (a.total_minutes ?? 0) ||
          a.title.localeCompare(b.title)
        );
      }
      return (b.total_minutes ?? 0) - (a.total_minutes ?? 0) || a.title.localeCompare(b.title);
    });
  }, [allGames, libPlatform, libPillar, libSearch, libSort]);

  const visibleGames = useMemo(
    () => filteredGames.slice(0, libVisibleCount),
    [filteredGames, libVisibleCount]
  );

  const wishlistedRecs = useMemo(
    () => allRecommendations.filter((rec) => wishlistedSet.has(rec.slug)),
    [allRecommendations, wishlistedSet]
  );

  const wishlistTotals = useMemo(() => {
    const msrp = wishlistedRecs.reduce((acc, r) => acc + Number(r.price_usd || 0), 0);
    const sale = wishlistedRecs.reduce(
      (acc, r) => acc + Number(r.sale_typical_usd ?? r.price_usd ?? 0),
      0
    );
    return {
      msrp,
      sale,
      savings: Math.max(0, msrp - sale),
    };
  }, [wishlistedRecs]);

  const hasRecFilters =
    recSearch.trim().length > 0 ||
    recPlatform !== 'All' ||
    recPillar !== 'all' ||
    coopOnly ||
    under20Only ||
    recSort !== 'match';

  const hasLibFilters =
    libSearch.trim().length > 0 ||
    libPlatform !== 'all' ||
    libPillar !== 'all' ||
    libSort !== 'hours';

  const togglePillarFilter = (pillarId) => {
    setRecPillar((prev) => (prev === pillarId ? 'all' : pillarId));
    setLibPillar((prev) => (prev === pillarId ? 'all' : pillarId));
    setLibVisibleCount(LIBRARY_PAGE_SIZE);
  };

  const toggleRecDetails = (slug) => {
    setExpandedRecs((prev) => ({ ...prev, [slug]: !prev[slug] }));
  };

  const toggleWishlist = (slug) => {
    setPrefs((prev) => {
      const exists = prev.wishlisted.includes(slug);
      return {
        ...prev,
        wishlisted: exists ? prev.wishlisted.filter((s) => s !== slug) : [...prev.wishlisted, slug],
      };
    });
  };

  const markPlayed = (slug) => {
    setPrefs((prev) => ({
      ...prev,
      played: prev.played.includes(slug) ? prev.played : [...prev.played, slug],
      wishlisted: prev.wishlisted.filter((s) => s !== slug),
    }));
  };

  const dismissRec = (slug) => {
    setPrefs((prev) => ({
      ...prev,
      dismissed: prev.dismissed.includes(slug) ? prev.dismissed : [...prev.dismissed, slug],
    }));
  };

  const restoreHidden = (slug) => {
    setPrefs((prev) => ({
      ...prev,
      played: prev.played.filter((s) => s !== slug),
      dismissed: prev.dismissed.filter((s) => s !== slug),
    }));
  };

  const resetAllOverrides = () => {
    setPrefs((prev) => ({
      ...prev,
      played: [],
      dismissed: [],
    }));
    setShowHiddenDrawer(false);
  };

  const clearRecFilters = () => {
    setRecSearch('');
    setRecPlatform('All');
    setRecPillar('all');
    setCoopOnly(false);
    setUnder20Only(false);
    setRecSort('match');
  };

  const clearLibFilters = () => {
    setLibSearch('');
    setLibPlatform('all');
    setLibPillar('all');
    setLibSort('hours');
    setLibVisibleCount(LIBRARY_PAGE_SIZE);
  };

  const excludedCount =
    (catalogStats.owned_excluded_count ?? 0) +
    allRecommendations.filter((r) => playedSet.has(r.slug) || dismissedSet.has(r.slug)).length;

  return (
    <div className="gaming-dna-page">
      {/* ================================================================= */}
      {/* EXECUTIVE PAGE HERO & 4-CARD KPI STRIP                            */}
      {/* ================================================================= */}
      <section className="exec-page-hero" aria-label="Gaming DNA Overview">
        <div className="exec-container">
          <div className="d-flex justify-content-between align-items-start flex-wrap gap-2">
            <div>
              <span className="exec-eyebrow">
                Quantified Self &bull; Cross-Platform Telemetry &amp; Discovery Engine
              </span>
              <h1 className="exec-page-title">Gaming DNA &amp; Discovery Lab</h1>
            </div>
            <span
              className="exec-hero-badge mb-0"
              data-snapshot-mask
              title="Sanitized Nintendo Store & Xbox Live lifetime playtime telemetry"
            >
              Synced {connections.nintendo?.last_sync_date || gamingData.exported_at_ct}
            </span>
          </div>

          <p className="exec-page-lead">
            Playtime-weighted preference modeling across Nintendo and Xbox Live lifetime histories,
            paired with an anti-bloat discovery engine that filters out owned titles, passive
            auto-shooters, and stamina-heavy chores.
          </p>

          <div className="exec-metrics-grid">
            <div className="exec-metric-card">
              <div className="exec-metric-value" data-snapshot-mask>
                {summary.total_hours ?? 0}h
              </div>
              <div className="exec-metric-label">Total Lifetime Logged</div>
              <div className="small gdna-subtle-text mt-1" data-snapshot-mask>
                across {summary.total_games ?? allGames.length} titles
              </div>
            </div>

            <div className="exec-metric-card" style={{ borderTopColor: '#9d174d' }}>
              <div className="exec-metric-value" data-snapshot-mask>
                {summary.nintendo_hours ?? 0}h
              </div>
              <div className="exec-metric-label" style={{ color: '#9d174d' }}>
                Nintendo Lifetime
              </div>
              <div className="small gdna-subtle-text mt-1" data-snapshot-mask>
                {summary.nintendo_count ?? 0} Switch 2 / Switch / 3DS / Wii U titles
              </div>
            </div>

            <div className="exec-metric-card" style={{ borderTopColor: '#065f46' }}>
              <div className="exec-metric-value" data-snapshot-mask>
                {summary.xbox_hours ?? 0}h
              </div>
              <div className="exec-metric-label" style={{ color: '#065f46' }}>
                Xbox Live
              </div>
              <div className="small gdna-subtle-text mt-1" data-snapshot-mask>
                {summary.xbox_count ?? 0} Series X|S / One / 360 titles
              </div>
            </div>

            <div className="exec-metric-card" style={{ borderTopColor: '#5b21b6' }}>
              <div className="exec-metric-value" data-snapshot-mask>
                {activeCatalogRecs.length}
              </div>
              <div className="exec-metric-label" style={{ color: '#5b21b6' }}>
                Unplayed Curated Picks
              </div>
              <div className="small gdna-subtle-text mt-1" data-snapshot-mask>
                matches from {catalogStats.catalog_total ?? allRecommendations.length} vetted &bull;{' '}
                {excludedCount} owned/played filtered
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* PLAYTIME-WEIGHTED DNA PILLARS & ANTI-BLOAT GUARDRAILS             */}
      {/* ================================================================= */}
      <section className="exec-section gdna-section-compact" aria-label="Gaming DNA Pillars">
        <div className="exec-container">
          <div className="d-flex justify-content-between align-items-end flex-wrap gap-2 mb-3">
            <div>
              <span className="exec-eyebrow">Playtime-Weighted Taste Profile</span>
              <h2 className="h4 fw-bold mb-0" style={{ color: '#0b2545' }}>
                4 Core Gaming DNA Pillars
              </h2>
            </div>
            {recPillar !== 'all' && (
              <Button
                variant="outline-primary"
                size="sm"
                onClick={() => togglePillarFilter(recPillar)}
              >
                Clear Pillar Filter
              </Button>
            )}
          </div>

          <div className="gdna-pillar-grid">
            {pillars.map((pillar) => {
              const isSelected = recPillar === pillar.id;
              const badgeCls = PILLAR_META[pillar.id]?.badgeClass || 'gdna-badge-neutral';
              return (
                <button
                  key={pillar.id}
                  type="button"
                  aria-pressed={isSelected}
                  className={`gdna-pillar-card pillar-${pillar.id} ${isSelected ? 'is-selected' : ''}`}
                  onClick={() => togglePillarFilter(pillar.id)}
                >
                  <div className="gdna-pillar-header">
                    <div className="gdna-pillar-title-row">
                      <span aria-hidden="true">{pillar.icon}</span>
                      <h3 className="gdna-pillar-name">{pillar.name}</h3>
                    </div>
                    <span className={`gdna-pillar-pct ${badgeCls}`} data-snapshot-mask>
                      {pillar.percentage}%
                    </span>
                  </div>

                  <div
                    className="gdna-progress-track"
                    role="progressbar"
                    aria-label={`${pillar.name} share`}
                    aria-valuenow={Math.round(pillar.percentage || 0)}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  >
                    <div
                      className={`gdna-progress-fill pillar-${pillar.id}`}
                      style={{ width: `${Math.min(100, Math.max(0, pillar.percentage || 0))}%` }}
                    />
                  </div>

                  <div className="gdna-pillar-stats" data-snapshot-mask>
                    {pillar.hours}h logged &bull; {pillar.game_count} synced games
                  </div>

                  <p className="gdna-pillar-desc">{pillar.description}</p>

                  <div className="gdna-pillar-meta-block">
                    {Array.isArray(pillar.anchors) && pillar.anchors.length > 0 && (
                      <div className="mb-1">
                        <strong>Anchors:</strong> {pillar.anchors.slice(0, 3).join(' • ')}
                      </div>
                    )}
                    {Array.isArray(pillar.top_titles) && pillar.top_titles.length > 0 && (
                      <div data-snapshot-mask>
                        <strong>Top Synced:</strong>{' '}
                        {pillar.top_titles
                          .slice(0, 2)
                          .map((t) => `${t.title} (${t.hours}h)`)
                          .join(' • ')}
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="gdna-guardrails-box">
            <div className="gdna-guardrails-header">
              <div>
                <span className="fw-bold small text-uppercase" style={{ color: '#991b1b' }}>
                  5 Anti-Bloat Guardrails Active
                </span>
                <span className="small gdna-subtle-text ms-2">
                  Patterns automatically penalized or screened out of recommendations
                </span>
              </div>
              <Button
                variant="outline-secondary"
                size="sm"
                aria-expanded={showGuardrails}
                onClick={() => setShowGuardrails((prev) => !prev)}
              >
                {showGuardrails ? 'Hide Guardrails' : 'Show Guardrails'}
              </Button>
            </div>

            {showGuardrails && (
              <div className="gdna-guardrails-grid">
                {negativeSignals.map((sig) => (
                  <div key={sig.id} className="gdna-guardrail-item">
                    <div className="gdna-guardrail-title">{sig.label}</div>
                    <div className="gdna-guardrail-example">e.g. {sig.example}</div>
                    <div className="gdna-guardrail-reason">{sig.reason}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* INTERACTIVE 3-TAB WORKSPACE                                       */}
      {/* ================================================================= */}
      <section
        className="exec-section-alt gdna-section-compact"
        aria-label="Interactive Gaming Workspace"
      >
        <div className="exec-container">
          <div className="gdna-tabs-bar" role="tablist" aria-label="Gaming DNA Workspace Tabs">
            <button
              type="button"
              role="tab"
              id="tab-discovery"
              aria-selected={activeTab === 'discovery'}
              aria-controls="panel-discovery"
              className={`gdna-tab-btn ${activeTab === 'discovery' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('discovery')}
            >
              <span>🎯 Discovery Picks</span>
              <span className="small" data-snapshot-mask>
                ({filteredRecs.length})
              </span>
            </button>

            <button
              type="button"
              role="tab"
              id="tab-library"
              aria-selected={activeTab === 'library'}
              aria-controls="panel-library"
              className={`gdna-tab-btn ${activeTab === 'library' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('library')}
            >
              <span>📚 Lifetime Library</span>
              <span className="small" data-snapshot-mask>
                ({summary.total_games ?? allGames.length})
              </span>
            </button>

            <button
              type="button"
              role="tab"
              id="tab-wishlist"
              aria-selected={activeTab === 'wishlist'}
              aria-controls="panel-wishlist"
              className={`gdna-tab-btn ${activeTab === 'wishlist' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('wishlist')}
            >
              <span>⭐ Wishlist</span>
              <span className="small" data-snapshot-mask>
                ({wishlistedRecs.length})
              </span>
            </button>
          </div>

          {/* --------------------------------------------------------------- */}
          {/* TAB 1: DISCOVERY PICKS                                          */}
          {/* --------------------------------------------------------------- */}
          {activeTab === 'discovery' && (
            <div role="tabpanel" id="panel-discovery" aria-labelledby="tab-discovery">
              <div
                className="gdna-filter-panel"
                role="region"
                aria-label="Filter game recommendations"
              >
                <Row className="g-3 align-items-end">
                  <Col xs={12} md={4}>
                    <Form.Label
                      htmlFor="gaming-rec-search"
                      className="fw-semibold small mb-1 text-dark"
                    >
                      Search Curated Picks
                    </Form.Label>
                    <Form.Control
                      id="gaming-rec-search"
                      type="search"
                      size="sm"
                      aria-label="Search game recommendations"
                      placeholder="Title, anchor (Dead Cells, Hades), or tag..."
                      value={recSearch}
                      onChange={(e) => setRecSearch(e.target.value)}
                    />
                  </Col>

                  <Col xs={12} sm={4} md={3}>
                    <Form.Label
                      htmlFor="gaming-rec-platform"
                      className="fw-semibold small mb-1 text-dark"
                    >
                      Platform
                    </Form.Label>
                    <Form.Select
                      id="gaming-rec-platform"
                      size="sm"
                      value={recPlatform}
                      onChange={(e) => setRecPlatform(e.target.value)}
                    >
                      <option value="All">All Platforms</option>
                      <option value="Switch 2">Switch 2</option>
                      <option value="Nintendo Switch">Nintendo Switch</option>
                      <option value="Xbox">Xbox</option>
                      <option value="Game Pass">Game Pass</option>
                    </Form.Select>
                  </Col>

                  <Col xs={12} sm={4} md={3}>
                    <Form.Label
                      htmlFor="gaming-rec-pillar"
                      className="fw-semibold small mb-1 text-dark"
                    >
                      DNA Pillar
                    </Form.Label>
                    <Form.Select
                      id="gaming-rec-pillar"
                      size="sm"
                      value={recPillar}
                      onChange={(e) => setRecPillar(e.target.value)}
                    >
                      <option value="all">All Pillars</option>
                      {pillars.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </Form.Select>
                  </Col>

                  <Col xs={12} sm={4} md={2}>
                    <Form.Label
                      htmlFor="gaming-rec-sort"
                      className="fw-semibold small mb-1 text-dark"
                    >
                      Sort By
                    </Form.Label>
                    <Form.Select
                      id="gaming-rec-sort"
                      size="sm"
                      value={recSort}
                      onChange={(e) => setRecSort(e.target.value)}
                    >
                      <option value="match">Best DNA Match</option>
                      <option value="sale">Lowest Typical Sale</option>
                      <option value="title">Title A–Z</option>
                    </Form.Select>
                  </Col>
                </Row>

                <div className="gdna-chip-row mt-3 pt-2 border-top">
                  <button
                    type="button"
                    aria-pressed={coopOnly}
                    className={`gdna-chip-btn ${coopOnly ? 'is-active' : ''}`}
                    onClick={() => setCoopOnly((v) => !v)}
                  >
                    Couch Co-op
                  </button>
                  <button
                    type="button"
                    aria-pressed={under20Only}
                    className={`gdna-chip-btn ${under20Only ? 'is-active' : ''}`}
                    onClick={() => setUnder20Only((v) => !v)}
                  >
                    Under $20 Sale
                  </button>
                  {hasRecFilters && (
                    <Button variant="outline-primary" size="sm" onClick={clearRecFilters}>
                      Reset Filters
                    </Button>
                  )}
                  <span className="ms-auto small fw-semibold gdna-subtle-text" data-snapshot-mask>
                    Showing {filteredRecs.length} of {activeCatalogRecs.length} picks
                  </span>
                </div>
              </div>

              {hiddenLocalItems.length > 0 && (
                <div className="gdna-hidden-bar">
                  <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
                    <span className="small fw-semibold text-dark">
                      Hidden Locally ({hiddenLocalItems.length})
                    </span>
                    <div className="d-flex flex-wrap gap-2">
                      <Button
                        variant="outline-secondary"
                        size="sm"
                        aria-expanded={showHiddenDrawer}
                        onClick={() => setShowHiddenDrawer((v) => !v)}
                      >
                        {showHiddenDrawer ? 'Hide Overrides' : 'Manage Hidden'}
                      </Button>
                      <Button variant="outline-danger" size="sm" onClick={resetAllOverrides}>
                        Reset All Overrides
                      </Button>
                    </div>
                  </div>
                  {showHiddenDrawer && (
                    <div className="d-flex flex-wrap gap-2 mt-2 pt-2 border-top">
                      {hiddenLocalItems.map((item) => (
                        <div
                          key={item.slug}
                          className="d-inline-flex align-items-center gap-2 bg-white border rounded px-2 py-1 small"
                        >
                          <span className="fw-semibold text-dark">{item.title}</span>
                          <span className="gdna-badge gdna-badge-neutral">
                            {item.reason === 'played' ? 'Played' : 'Dismissed'}
                          </span>
                          <Button
                            variant="outline-primary"
                            size="sm"
                            onClick={() => restoreHidden(item.slug)}
                          >
                            Restore {item.title}
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {filteredRecs.length === 0 ? (
                <div className="bg-white border rounded-3 p-4 text-center">
                  <p className="fw-semibold mb-2 text-dark">
                    No curated picks match your active filters.
                  </p>
                  <Button variant="primary" size="sm" onClick={clearRecFilters}>
                    Reset Filters
                  </Button>
                </div>
              ) : (
                <div className="gdna-rec-grid" data-snapshot-mask>
                  {filteredRecs.map((rec) => {
                    const isWishlisted = wishlistedSet.has(rec.slug);
                    const isExpanded = Boolean(expandedRecs[rec.slug]);
                    const pillarMeta = PILLAR_META[rec.primary_pillar_id] || {
                      label: rec.primary_pillar_name,
                      badgeClass: 'gdna-badge-neutral',
                    };
                    const showGamePass = hasGamePassTag(rec);
                    const hasInlineGamePass = (rec.platforms || []).some((p) =>
                      p.toLowerCase().includes('game pass')
                    );
                    return (
                      <article
                        key={rec.slug}
                        className={`gdna-rec-card pillar-${rec.primary_pillar_id}`}
                      >
                        <div className="gdna-rec-top">
                          <h3 className="gdna-rec-title">{rec.title}</h3>
                          <span className="gdna-match-badge">{rec.match_pct}% Match</span>
                        </div>

                        <div className="small fw-semibold gdna-subtle-text mb-1">
                          {pillarMeta.label} &bull; {(rec.platforms || []).join(', ')}
                          {showGamePass && !hasInlineGamePass ? ' • Game Pass' : ''}
                          {rec.coop ? ' • 2–4P Co-op' : ''}
                        </div>

                        <div
                          className="small gdna-subtle-text mb-3"
                          style={{ fontVariantNumeric: 'tabular-nums' }}
                        >
                          <strong className="text-dark">
                            Typical Sale ${Number(rec.sale_typical_usd ?? rec.price_usd).toFixed(2)}
                          </strong>
                          {rec.sale_typical_usd < rec.price_usd && (
                            <span className="ms-2 text-decoration-line-through">
                              ${Number(rec.price_usd).toFixed(2)} MSRP
                            </span>
                          )}
                          {rec.session && <span> &bull; {rec.session}</span>}
                        </div>

                        {isExpanded && (
                          <div className="mb-3">
                            <p className="gdna-rec-copy">{rec.why_it_fits}</p>
                            {Array.isArray(rec.dna_matches) && rec.dna_matches.length > 0 && (
                              <p className="small gdna-subtle-text mb-2">
                                <strong>DNA Anchors:</strong> {rec.dna_matches.join(' • ')}
                              </p>
                            )}
                            {rec.watch_out && (
                              <div className="gdna-watchout-box mb-0">
                                <strong>Watch-Out:</strong> {rec.watch_out}
                              </div>
                            )}
                          </div>
                        )}

                        <div className="gdna-rec-footer">
                          <button
                            type="button"
                            aria-expanded={isExpanded}
                            className="gdna-action-btn"
                            onClick={() => toggleRecDetails(rec.slug)}
                          >
                            {isExpanded ? 'Hide details ▴' : 'Why it fits ▾'}
                          </button>

                          <button
                            type="button"
                            aria-pressed={isWishlisted}
                            className={`gdna-action-btn ${isWishlisted ? 'is-wishlisted' : ''}`}
                            onClick={() => toggleWishlist(rec.slug)}
                          >
                            {isWishlisted ? '★ Wishlisted' : '⭐ Wishlist'}
                          </button>

                          <button
                            type="button"
                            className="gdna-action-btn"
                            aria-label={`Mark Played: ${rec.title}`}
                            onClick={() => markPlayed(rec.slug)}
                          >
                            ✅ Played
                          </button>

                          <button
                            type="button"
                            className="gdna-action-btn"
                            aria-label={`Dismiss ${rec.title}`}
                            onClick={() => dismissRec(rec.slug)}
                          >
                            ✕ Dismiss
                          </button>

                          {rec.links?.deku_deals && (
                            <a
                              href={rec.links.deku_deals}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="gdna-action-link"
                              aria-label={`Check ${rec.title} on Deku Deals`}
                            >
                              Deku Deals ↗
                            </a>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* --------------------------------------------------------------- */}
          {/* TAB 2: LIFETIME LIBRARY                                         */}
          {/* --------------------------------------------------------------- */}
          {activeTab === 'library' && (
            <div role="tabpanel" id="panel-library" aria-labelledby="tab-library">
              <div
                className="gdna-filter-panel"
                role="region"
                aria-label="Filter synced game library"
              >
                <Row className="g-3 align-items-end">
                  <Col xs={12} md={4}>
                    <Form.Label
                      htmlFor="gaming-lib-search"
                      className="fw-semibold small mb-1 text-dark"
                    >
                      Search Synced Library
                    </Form.Label>
                    <Form.Control
                      id="gaming-lib-search"
                      type="search"
                      size="sm"
                      aria-label="Search synced game library"
                      placeholder="Search 500+ Nintendo & Xbox games..."
                      value={libSearch}
                      onChange={(e) => {
                        setLibSearch(e.target.value);
                        setLibVisibleCount(LIBRARY_PAGE_SIZE);
                      }}
                    />
                  </Col>

                  <Col xs={12} sm={4} md={3}>
                    <Form.Label
                      htmlFor="gaming-lib-platform"
                      className="fw-semibold small mb-1 text-dark"
                    >
                      Platform
                    </Form.Label>
                    <Form.Select
                      id="gaming-lib-platform"
                      size="sm"
                      value={libPlatform}
                      onChange={(e) => {
                        setLibPlatform(e.target.value);
                        setLibVisibleCount(LIBRARY_PAGE_SIZE);
                      }}
                    >
                      <option value="all">All Platforms</option>
                      <option value="nintendo">Nintendo</option>
                      <option value="xbox">Xbox</option>
                      <option value="pc">PC / Riot</option>
                    </Form.Select>
                  </Col>

                  <Col xs={12} sm={4} md={3}>
                    <Form.Label
                      htmlFor="gaming-lib-pillar"
                      className="fw-semibold small mb-1 text-dark"
                    >
                      DNA Pillar
                    </Form.Label>
                    <Form.Select
                      id="gaming-lib-pillar"
                      size="sm"
                      value={libPillar}
                      onChange={(e) => {
                        setLibPillar(e.target.value);
                        setLibVisibleCount(LIBRARY_PAGE_SIZE);
                      }}
                    >
                      <option value="all">All Pillars</option>
                      {pillars.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </Form.Select>
                  </Col>

                  <Col xs={12} sm={4} md={2}>
                    <Form.Label
                      htmlFor="gaming-lib-sort"
                      className="fw-semibold small mb-1 text-dark"
                    >
                      Sort By
                    </Form.Label>
                    <Form.Select
                      id="gaming-lib-sort"
                      size="sm"
                      value={libSort}
                      onChange={(e) => {
                        setLibSort(e.target.value);
                        setLibVisibleCount(LIBRARY_PAGE_SIZE);
                      }}
                    >
                      <option value="hours">Most Hours Played</option>
                      <option value="recent">Recently Played</option>
                      <option value="metacritic">Metacritic Score</option>
                      <option value="title">Title A–Z</option>
                    </Form.Select>
                  </Col>
                </Row>

                <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mt-3 pt-2 border-top">
                  <span className="small fw-semibold gdna-subtle-text" data-snapshot-mask>
                    Showing {visibleGames.length} of {filteredGames.length} matching titles
                  </span>
                  {hasLibFilters && (
                    <Button variant="outline-primary" size="sm" onClick={clearLibFilters}>
                      Reset Filters
                    </Button>
                  )}
                </div>
              </div>

              {visibleGames.length === 0 ? (
                <div className="bg-white border rounded-3 p-4 text-center">
                  <p className="fw-semibold mb-2 text-dark">
                    No synced games match your current search or filter.
                  </p>
                  <Button variant="primary" size="sm" onClick={clearLibFilters}>
                    Reset Filters
                  </Button>
                </div>
              ) : (
                <>
                  <div className="gdna-lib-list">
                    {visibleGames.map((game) => {
                      const isNin = game.platform === 'nintendo';
                      const isPc = game.platform === 'pc';
                      const platBadge = isNin
                        ? 'gdna-badge-nintendo'
                        : isPc
                          ? 'gdna-badge-pc'
                          : 'gdna-badge-xbox';
                      const platLabel = isNin ? 'Nintendo' : isPc ? 'PC / Riot' : 'Xbox';
                      return (
                        <article key={game.id} className="gdna-lib-row">
                          <div className="gdna-lib-rank" data-snapshot-mask>
                            #{game.rank}
                          </div>

                          <div style={{ minWidth: 0 }}>
                            <div className="fw-bold text-dark" style={{ overflowWrap: 'anywhere' }}>
                              {game.title}
                            </div>
                            <div className="d-flex flex-wrap gap-1 mt-1">
                              <span className={`gdna-badge ${platBadge}`}>
                                {platLabel} &bull; {game.device_type}
                              </span>
                              {typeof game.metacritic_score === 'number' &&
                                (() => {
                                  const mcClass =
                                    game.metacritic_score >= 75
                                      ? 'gdna-badge-mc-high'
                                      : game.metacritic_score >= 50
                                        ? 'gdna-badge-mc-mid'
                                        : 'gdna-badge-mc-low';
                                  return game.metacritic_url ? (
                                    <a
                                      href={game.metacritic_url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className={`gdna-badge ${mcClass} text-decoration-none`}
                                      aria-label={`MC ${game.metacritic_score} on Metacritic for ${game.title}`}
                                    >
                                      MC {game.metacritic_score}
                                    </a>
                                  ) : (
                                    <span
                                      className={`gdna-badge ${mcClass}`}
                                      aria-label={`MC ${game.metacritic_score} on Metacritic for ${game.title}`}
                                    >
                                      MC {game.metacritic_score}
                                    </span>
                                  );
                                })()}
                              {(game.pillar_badges || []).map((pb) => (
                                <span
                                  key={pb.id}
                                  className={`gdna-badge ${
                                    PILLAR_META[pb.id]?.badgeClass || 'gdna-badge-neutral'
                                  }`}
                                >
                                  <span aria-hidden="true">{pb.icon}</span>
                                  <span>{pb.short}</span>
                                </span>
                              ))}
                            </div>
                          </div>

                          <div>
                            <div className="small fw-bold text-dark" data-snapshot-mask>
                              {game.duration_label}
                            </div>
                            <div
                              className="gdna-lib-bar-track"
                              role="progressbar"
                              aria-label={`${game.title} playtime relative to #1`}
                              aria-valuenow={Math.round(game.bar_pct || 0)}
                              aria-valuemin={0}
                              aria-valuemax={100}
                            >
                              <div
                                className="gdna-lib-bar-fill"
                                style={{
                                  width: `${Math.min(100, Math.max(0, game.bar_pct || 0))}%`,
                                }}
                              />
                            </div>
                          </div>

                          <div className="small gdna-subtle-text text-md-end" data-snapshot-mask>
                            {game.last_played_date
                              ? `Last: ${game.last_played_date}`
                              : 'No recent date'}
                          </div>
                        </article>
                      );
                    })}
                  </div>

                  {filteredGames.length > visibleGames.length && (
                    <div className="text-center mt-3">
                      <Button
                        variant="outline-primary"
                        onClick={() => setLibVisibleCount((c) => c + LIBRARY_PAGE_SIZE)}
                      >
                        Load 30 More
                      </Button>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* --------------------------------------------------------------- */}
          {/* TAB 3: SAVED WISHLIST                                           */}
          {/* --------------------------------------------------------------- */}
          {activeTab === 'wishlist' && (
            <div role="tabpanel" id="panel-wishlist" aria-labelledby="tab-wishlist">
              <div className="gdna-wishlist-summary">
                <div className="gdna-wishlist-stat">
                  <div className="small fw-semibold gdna-subtle-text">Saved Titles</div>
                  <div className="h4 fw-bold mb-0" style={{ color: '#0b2545' }} data-snapshot-mask>
                    {wishlistedRecs.length}
                  </div>
                </div>
                <div className="gdna-wishlist-stat">
                  <div className="small fw-semibold gdna-subtle-text">Typical Sale Total</div>
                  <div className="h4 fw-bold mb-0" style={{ color: '#065f46' }} data-snapshot-mask>
                    ${wishlistTotals.sale.toFixed(2)}
                  </div>
                </div>
                <div className="gdna-wishlist-stat">
                  <div className="small fw-semibold gdna-subtle-text">
                    Est. Sale Savings vs MSRP
                  </div>
                  <div className="h4 fw-bold mb-0" style={{ color: '#0052a3' }} data-snapshot-mask>
                    ${wishlistTotals.savings.toFixed(2)} (MSRP ${wishlistTotals.msrp.toFixed(2)})
                  </div>
                </div>
              </div>

              {wishlistedRecs.length === 0 ? (
                <div className="bg-white border rounded-3 p-4 text-center">
                  <p className="fw-semibold mb-2 text-dark">
                    Your wishlist is empty. Save picks from the Discovery tab to track target sale
                    prices.
                  </p>
                  <Button variant="primary" size="sm" onClick={() => setActiveTab('discovery')}>
                    Browse Discovery Picks
                  </Button>
                </div>
              ) : (
                <div className="gdna-rec-grid">
                  {wishlistedRecs.map((rec) => {
                    const isExpanded = Boolean(expandedRecs[rec.slug]);
                    const pillarMeta = PILLAR_META[rec.primary_pillar_id] || {
                      label: rec.primary_pillar_name,
                      badgeClass: 'gdna-badge-neutral',
                    };
                    return (
                      <article
                        key={rec.slug}
                        className={`gdna-rec-card pillar-${rec.primary_pillar_id}`}
                      >
                        <div className="gdna-rec-top">
                          <h3 className="gdna-rec-title">{rec.title}</h3>
                          <span className="gdna-match-badge">{rec.match_pct}% Match</span>
                        </div>

                        <div className="small fw-semibold gdna-subtle-text mb-1">
                          {pillarMeta.label} &bull; {(rec.platforms || []).join(', ')}
                        </div>

                        <div
                          className="small gdna-subtle-text mb-3"
                          style={{ fontVariantNumeric: 'tabular-nums' }}
                        >
                          <strong className="text-dark">
                            Typical Sale ${Number(rec.sale_typical_usd ?? rec.price_usd).toFixed(2)}
                          </strong>
                          {rec.sale_typical_usd < rec.price_usd && (
                            <span className="ms-2 text-decoration-line-through">
                              ${Number(rec.price_usd).toFixed(2)} MSRP
                            </span>
                          )}
                          {rec.session && <span> &bull; {rec.session}</span>}
                        </div>

                        {isExpanded && <p className="gdna-rec-copy">{rec.why_it_fits}</p>}

                        <div className="gdna-rec-footer">
                          <button
                            type="button"
                            aria-expanded={isExpanded}
                            className="gdna-action-btn"
                            onClick={() => toggleRecDetails(rec.slug)}
                          >
                            {isExpanded ? 'Hide details ▴' : 'Why it fits ▾'}
                          </button>

                          <button
                            type="button"
                            className="gdna-action-btn"
                            aria-label={`Remove ${rec.title} from wishlist`}
                            onClick={() => toggleWishlist(rec.slug)}
                          >
                            Remove
                          </button>

                          <button
                            type="button"
                            className="gdna-action-btn"
                            aria-label={`Mark Played: ${rec.title}`}
                            onClick={() => markPlayed(rec.slug)}
                          >
                            ✅ Mark Played
                          </button>

                          {rec.links?.deku_deals && (
                            <a
                              href={rec.links.deku_deals}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="gdna-action-link"
                              aria-label={`Check ${rec.title} on Deku Deals`}
                            >
                              Deku Deals ↗
                            </a>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default GamingDnaLab;
