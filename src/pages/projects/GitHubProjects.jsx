import React from 'react';
import { Container } from 'react-bootstrap';
import { useMetroPreferences } from '../../context/MetroThemeContext';
import LiveTile from '../../components/Metro/LiveTile';

const GitHubProjects = () => {
  const { lightCanvas, toggleLightCanvas } = useMetroPreferences();

  const projects = [
    {
      name: "drtootsie.github.io",
      description: "Personal website, Windows 8 Live Tiles portfolio, Endurance Lab telemetry cockpit, interactive deduction games (Clue & Murdoku), kids corner, and automated Moses Brown track stats tracker.",
      url: "https://github.com/drtootsie/drtootsie.github.io",
      status: "Public",
      color: "cobalt",
      size: "wide",
      tech: ["React", "Vite", "Bootstrap", "Vitest", "Playwright"]
    },
    {
      name: "turn-based-besties",
      description: "Official podcast companion hub for Turn-Based Besties with daily GitHub Actions RSS sync, episode search, and Playwright CI.",
      url: "https://github.com/turnbasedbesties/turn-based-besties",
      liveUrl: "https://turnbasedbesties.github.io/turn-based-besties/",
      status: "Public",
      color: "teal",
      size: "wide",
      tech: ["React", "Vite", "GitHub Actions", "Playwright"]
    },
    {
      name: "antigravity-bedtime-bridge",
      description: "Android bedtime & sleep telemetry companion app featuring offline audio loops, wake-time visual cues, and automated JUnit + APK CI.",
      url: null,
      status: "Private Repo",
      color: "purple",
      size: "wide",
      tech: ["Kotlin", "Jetpack Compose", "Android", "GitHub Actions"]
    },
    {
      name: "monarch-view-poa",
      description: "Community-first neighborhood POA portal with resident FAQs, ARC requests, neighborhood bulletins, and a hardened board admin dashboard.",
      url: null,
      status: "Local Prototype",
      color: "emerald",
      size: "wide",
      tech: ["Next.js", "TypeScript", "Tailwind CSS"]
    },
    {
      name: "ebook-scout",
      description: "Curated Mystery, Sci-Fi, Time Travel & Crime e-book discovery dashboard integrating Gutendex and Open Library APIs.",
      url: null,
      status: "Local Prototype",
      color: "orange",
      size: "wide",
      tech: ["Python", "Gutendex API", "Open Library"]
    }
  ];

  return (
    <Container className="py-4 py-md-5 px-0 px-md-2">
      <section
        className={`metro-shell ${lightCanvas ? 'is-light-canvas' : ''}`}
        aria-label="GitHub Projects Live Tile Wall"
      >
        <div className="metro-header">
          <div>
            <div className="tile-kicker" style={{ color: 'var(--metro-canvas-subtext)' }}>
              Developer Showcase • {projects.length} Repositories
            </div>
            <h1 className="metro-title">
              GitHub <strong>Projects</strong>
            </h1>
            <p className="metro-subtitle">
              A showcase of open-source work, family apps, and AI-assisted side projects.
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

        <div className="metro-grid">
          {projects.map((project) => (
            <LiveTile
              key={project.name}
              as="div"
              size={project.size}
              color={project.color}
              ariaLabel={`${project.name} repository`}
            >
              <div className="tile-top-row">
                <span className="tile-kicker">{project.tech.slice(0, 3).join(' • ')}</span>
                <span className="tile-badge-pill">{project.status}</span>
              </div>
              <div className="tile-body">
                <div className="tile-kpi-sm" style={{ fontSize: '1.25rem' }}>{project.name}</div>
                <div className="tile-detail">{project.description}</div>
              </div>
              <div className="tile-footer">
                <div className="d-flex flex-wrap gap-2">
                  {project.url ? (
                    <a
                      className="metro-tile-cta-btn is-solid"
                      href={project.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      View on GitHub ↗
                    </a>
                  ) : (
                    <span className="tile-badge-pill">Private / Internal Build</span>
                  )}
                  {project.liveUrl && (
                    <a
                      className="metro-tile-cta-btn"
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Visit Live Site ↗
                    </a>
                  )}
                </div>
              </div>
            </LiveTile>
          ))}
        </div>
      </section>
    </Container>
  );
};

export default GitHubProjects;
