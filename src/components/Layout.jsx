import React, { useState, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Navbar, Nav, Container, NavDropdown } from 'react-bootstrap';
import { LinkContainer } from 'react-router-bootstrap';
import { MetroThemeProvider } from '../context/MetroThemeContext';

const Layout = () => {
  const [expanded, setExpanded] = useState(false);
  const location = useLocation();

  // Auto-collapse mobile drawer on any route change
  useEffect(() => {
    setExpanded(false);
  }, [location.pathname, location.hash]);

  const closeMenu = () => setExpanded(false);

  return (
    <MetroThemeProvider>
      <Navbar
        bg="dark"
        variant="dark"
        expand="lg"
        sticky="top"
        expanded={expanded}
        onToggle={setExpanded}
        collapseOnSelect
        className="flex-shrink-0 shadow-sm metro-navbar"
      >
        <Container>
          <LinkContainer to="/" onClick={closeMenu}>
            <Navbar.Brand className="fw-bold">
              <span className="metro-brand-grid" aria-hidden="true">
                <span />
                <span />
                <span />
                <span />
              </span>
              Pancoast Adventures
            </Navbar.Brand>
          </LinkContainer>
          <Navbar.Toggle aria-controls="basic-navbar-nav" aria-label="Toggle navigation" />
          <Navbar.Collapse id="basic-navbar-nav">
            <Nav className="me-auto">
              <LinkContainer to="/" onClick={closeMenu}>
                <Nav.Link>Home</Nav.Link>
              </LinkContainer>
              <LinkContainer to="/projects/endurance-lab" onClick={closeMenu}>
                <Nav.Link>Endurance Lab 👟</Nav.Link>
              </LinkContainer>
              <LinkContainer to="/projects/fhir-radar" onClick={closeMenu}>
                <Nav.Link>FHIR Radar 🩺</Nav.Link>
              </LinkContainer>
              <LinkContainer to="/hub" onClick={closeMenu}>
                <Nav.Link>Family Hub 🚀</Nav.Link>
              </LinkContainer>

              <NavDropdown title="Projects & Tools 🛠️" id="projects-dropdown">
                <LinkContainer to="/projects/clue" onClick={closeMenu}>
                  <NavDropdown.Item>Clue Investigator</NavDropdown.Item>
                </LinkContainer>
                <LinkContainer to="/projects/murdoku" onClick={closeMenu}>
                  <NavDropdown.Item>Murdoku 🧩</NavDropdown.Item>
                </LinkContainer>
                <LinkContainer to="/projects/kids-corner" onClick={closeMenu}>
                  <NavDropdown.Item>Kids Corner 🎈</NavDropdown.Item>
                </LinkContainer>
                <LinkContainer to="/projects/story-time" onClick={closeMenu}>
                  <NavDropdown.Item>AI Story Studio ✨</NavDropdown.Item>
                </LinkContainer>
                <LinkContainer to="/projects/quakers-track" onClick={closeMenu}>
                  <NavDropdown.Item>Quakers Track 🏃‍♂️</NavDropdown.Item>
                </LinkContainer>
                <LinkContainer to="/projects/endurance-lab" onClick={closeMenu}>
                  <NavDropdown.Item>Endurance Lab 👟</NavDropdown.Item>
                </LinkContainer>
                <LinkContainer to="/projects/fhir-radar" onClick={closeMenu}>
                  <NavDropdown.Item>FHIR Regulatory Radar 🩺</NavDropdown.Item>
                </LinkContainer>
                <LinkContainer to="/projects/convert" onClick={closeMenu}>
                  <NavDropdown.Item>Playlist Converter 🎵</NavDropdown.Item>
                </LinkContainer>
                <NavDropdown.Divider />
                <LinkContainer to="/projects/mocktail-recipes" onClick={closeMenu}>
                  <NavDropdown.Item>Mocktail Recipes</NavDropdown.Item>
                </LinkContainer>
                <LinkContainer to="/projects" onClick={closeMenu}>
                  <NavDropdown.Item>GitHub Work</NavDropdown.Item>
                </LinkContainer>
              </NavDropdown>

              <LinkContainer to="/blog" onClick={closeMenu}>
                <Nav.Link>Blog</Nav.Link>
              </LinkContainer>
              <LinkContainer to="/about" onClick={closeMenu}>
                <Nav.Link>About</Nav.Link>
              </LinkContainer>
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>
      <main className="flex-grow-1">
        <Container className="mt-3 mt-md-4 px-3">
          <Outlet />
        </Container>
      </main>
      <footer className="footer mt-auto py-3 bg-dark text-white">
        <Container className="text-center small">
          <span>&copy; {new Date().getFullYear()} Pepper Pancoast</span>
        </Container>
      </footer>
    </MetroThemeProvider>
  );
};

export default Layout;
