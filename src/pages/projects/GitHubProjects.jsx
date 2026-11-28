import React from 'react';
import { Container, Row, Col, Card, Button, Badge } from 'react-bootstrap';

const GitHubProjects = () => {
  const projects = [
    {
      name: "drtootsie.github.io",
      description: "Personal website, portfolio, interactive deduction games (Clue & Murdoku), kids corner, and automated Moses Brown track stats tracker.",
      url: "https://github.com/drtootsie/drtootsie.github.io",
      status: "Public",
      tech: ["React", "Vite", "Bootstrap", "Vitest", "Playwright"]
    },
    {
      name: "turn-based-besties",
      description: "Official podcast companion hub for Turn-Based Besties with daily GitHub Actions RSS sync, episode search, and Playwright CI.",
      url: "https://github.com/turnbasedbesties/turn-based-besties",
      liveUrl: "https://turnbasedbesties.github.io/turn-based-besties/",
      status: "Public",
      tech: ["React", "Vite", "GitHub Actions", "Playwright"]
    },
    {
      name: "antigravity-bedtime-bridge",
      description: "Android bedtime & sleep telemetry companion app featuring offline audio loops, wake-time visual cues, and automated JUnit + APK CI.",
      url: null,
      status: "Private Repo",
      tech: ["Kotlin", "Jetpack Compose", "Android", "GitHub Actions"]
    },
    {
      name: "monarch-view-poa",
      description: "Community-first neighborhood POA portal with resident FAQs, ARC requests, neighborhood bulletins, and a hardened board admin dashboard.",
      url: null,
      status: "Local Prototype",
      tech: ["Next.js", "TypeScript", "Tailwind CSS"]
    },
    {
      name: "ebook-scout",
      description: "Curated Mystery, Sci-Fi, Time Travel & Crime e-book discovery dashboard integrating Gutendex and Open Library APIs.",
      url: null,
      status: "Local Prototype",
      tech: ["Python", "Gutendex API", "Open Library"]
    }
  ];

  return (
    <Container className="py-5">
      <Row className="mb-4">
        <Col>
          <h1 className="display-4 fw-bold">GitHub Projects</h1>
          <p className="lead text-muted">
            A showcase of my open-source work, family apps, and AI-assisted side projects.
          </p>
          <hr />
        </Col>
      </Row>
      <Row className="g-4">
        {projects.map((project, index) => (
          <Col key={index} md={6}>
            <Card className="h-100 border-0 shadow-sm">
              <Card.Body className="d-flex flex-column">
                <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                  <Card.Title className="fw-bold mb-0">{project.name}</Card.Title>
                  <Badge bg={project.status === 'Public' ? 'success' : 'secondary'}>
                    {project.status}
                  </Badge>
                </div>
                <Card.Text>{project.description}</Card.Text>
                <div className="mt-auto">
                  <div className="mb-3">
                    {project.tech.map((t, i) => (
                      <span key={i} className="badge bg-secondary me-1 mb-1">{t}</span>
                    ))}
                  </div>
                  <div className="d-flex flex-wrap gap-2">
                    {project.url ? (
                      <Button
                        variant="outline-dark"
                        href={project.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        View on GitHub
                      </Button>
                    ) : (
                      <Button variant="outline-secondary" disabled>
                        Private / Internal Build
                      </Button>
                    )}
                    {project.liveUrl && (
                      <Button
                        variant="primary"
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Visit Live Site
                      </Button>
                    )}
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>
    </Container>
  );
};

export default GitHubProjects;
