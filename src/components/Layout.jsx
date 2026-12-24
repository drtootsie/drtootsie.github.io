import React, { useState, useEffect } from 'react';
import { Outlet, Link, NavLink, useLocation } from 'react-router-dom';
import { Navbar, Nav, Container, NavDropdown } from 'react-bootstrap';
import { LinkContainer } from 'react-router-bootstrap';
import { MetroThemeProvider } from '../context/MetroThemeContext';
import resumeData from '../data/resume.json';

const FULL_BLEED_ROUTES = new Set([
  '/',
  '/about',
  '/blog',
  '/hub',
  '/projects',
  '/projects/aidlc-studio',
  '/projects/endurance-lab',
  '/projects/fitness',
  '/projects/quakers-track',
]);

const Layout = () => {
  const [expanded, setExpanded] = useState(false);
  const location = useLocation();

  // Auto-collapse mobile drawer on any route change
  useEffect(() => {
    setExpanded(false);
  }, [location.pathname, location.hash]);

  const closeMenu = () => setExpanded(false);
  const isFullBleed =
    FULL_BLEED_ROUTES.has(location.pathname) ||
    location.pathname.startsWith('/projects/fhir-radar') ||
    location.pathname.startsWith('/projects/gaming-dna') ||
    location.pathname.startsWith('/projects/games');

  return (
    <MetroThemeProvider>
      <a
        className="visually-hidden-focusable position-absolute top-0 start-0 m-2 px-3 py-2 bg-white text-dark rounded shadow-sm z-3"
        href="#main-content"
      >
        Skip to main content
      </a>
      <Navbar
        bg="white"
        variant="light"
        expand="lg"
        sticky="top"
        expanded={expanded}
        onToggle={setExpanded}
        collapseOnSelect
        className="flex-shrink-0 exec-navbar"
      >
        <Container className="exec-container">
          <Navbar.Brand as={Link} to="/" onClick={closeMenu} className="exec-brand">
            <span>Pepper Pancoast</span>
            <span className="exec-brand-role d-none d-xl-inline">Kansas City</span>
          </Navbar.Brand>
          <Navbar.Toggle aria-controls="executive-navbar-nav" aria-label="Toggle navigation" />
          <Navbar.Collapse id="executive-navbar-nav">
            <Nav className="ms-auto align-items-lg-center gap-lg-1">
              <NavLink to="/" end className="nav-link" onClick={closeMenu}>
                Home
              </NavLink>
              <NavLink to="/projects/fhir-radar" className="nav-link" onClick={closeMenu}>
                Interop Tracker
              </NavLink>
              <NavLink to="/projects" end className="nav-link" onClick={closeMenu}>
                Projects
              </NavLink>
              <NavLink to="/blog" className="nav-link" onClick={closeMenu}>
                Blog
              </NavLink>
              <NavLink to="/about" className="nav-link" onClick={closeMenu}>
                About
              </NavLink>

              <NavDropdown title="Labs" id="labs-dropdown" align="end">
                <NavDropdown.Header>Telemetry &amp; Tools</NavDropdown.Header>
                <LinkContainer to="/projects/endurance-lab" onClick={closeMenu}>
                  <NavDropdown.Item>Endurance Telemetry Lab</NavDropdown.Item>
                </LinkContainer>
                <LinkContainer to="/projects/gaming-dna" onClick={closeMenu}>
                  <NavDropdown.Item>Gaming DNA &amp; Discovery Lab</NavDropdown.Item>
                </LinkContainer>
                <LinkContainer to="/projects/quakers-track" onClick={closeMenu}>
                  <NavDropdown.Item>Quakers Track Analytics</NavDropdown.Item>
                </LinkContainer>
                <LinkContainer to="/projects/convert" onClick={closeMenu}>
                  <NavDropdown.Item>Playlist Converter</NavDropdown.Item>
                </LinkContainer>
                <NavDropdown.Divider />
                <NavDropdown.Header>Games &amp; Puzzles</NavDropdown.Header>
                <LinkContainer to="/projects/aidlc-studio" onClick={closeMenu}>
                  <NavDropdown.Item>AI-DLC Game Studio</NavDropdown.Item>
                </LinkContainer>
                <LinkContainer to="/projects/murdoku" onClick={closeMenu}>
                  <NavDropdown.Item>Murdoku Logic Grid</NavDropdown.Item>
                </LinkContainer>
                <LinkContainer to="/projects/clue" onClick={closeMenu}>
                  <NavDropdown.Item>Clue Deduction Engine</NavDropdown.Item>
                </LinkContainer>
                <NavDropdown.Divider />
                <NavDropdown.Header>Family</NavDropdown.Header>
                <LinkContainer to="/hub" onClick={closeMenu}>
                  <NavDropdown.Item>Family Hub</NavDropdown.Item>
                </LinkContainer>
                <LinkContainer to="/projects/story-time" onClick={closeMenu}>
                  <NavDropdown.Item>AI Story Studio</NavDropdown.Item>
                </LinkContainer>
                <LinkContainer to="/projects/kids-corner" onClick={closeMenu}>
                  <NavDropdown.Item>Kids Corner</NavDropdown.Item>
                </LinkContainer>
                <LinkContainer to="/projects/mocktail-recipes" onClick={closeMenu}>
                  <NavDropdown.Item>Gluten-Free Mocktails</NavDropdown.Item>
                </LinkContainer>
              </NavDropdown>

              <div className="ms-lg-2 mt-2 mt-lg-0">
                <a
                  href={`mailto:${resumeData.basics.email}`}
                  className="exec-nav-cta"
                  onClick={closeMenu}
                >
                  Contact
                </a>
              </div>
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>

      <main id="main-content" className="flex-grow-1">
        {isFullBleed ? (
          <Outlet />
        ) : (
          <Container className="mt-3 mt-md-4 px-3">
            <Outlet />
          </Container>
        )}
      </main>

      <footer className="footer mt-auto py-4 exec-footer">
        <Container className="exec-container">
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-center gap-3 small">
            <div>
              <strong className="text-white">Pepper Pancoast</strong>
              <span className="ms-2">• Senior Director of Engineering • Kansas City, MO</span>
            </div>
            <div className="d-flex flex-wrap justify-content-center gap-3">
              <Link to="/projects/fhir-radar">Interop Tracker</Link>
              <Link to="/projects">Projects</Link>
              <Link to="/blog">Blog</Link>
              <Link to="/about">About</Link>
              {resumeData.basics.profiles.map((p) => (
                <a key={p.network} href={p.url} target="_blank" rel="noopener noreferrer">
                  {p.network}
                </a>
              ))}
            </div>
            <div>&copy; {new Date().getFullYear()} Pepper Pancoast</div>
          </div>
        </Container>
      </footer>
    </MetroThemeProvider>
  );
};

export default Layout;
