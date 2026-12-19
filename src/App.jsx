import { Suspense, lazy } from 'react';
import { HashRouter as Router, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import './App.css';
import './components/EnduranceLab/MetroTiles.css';
import './styles/MetroSystem.css';
import './styles/ExecutiveTheme.css';

const About = lazy(() => import('./pages/About'));
const Blog = lazy(() => import('./pages/Blog'));
const InteractiveHub = lazy(() => import('./pages/InteractiveHub'));
const ClueTracker = lazy(() => import('./pages/projects/ClueTracker'));
const KidsCorner = lazy(() => import('./pages/projects/KidsCorner'));
const MosesBrownTrack = lazy(() => import('./pages/projects/MosesBrownTrack'));
const PlaylistConverter = lazy(() => import('./pages/projects/PlaylistConverter'));
const StoryTime = lazy(() => import('./pages/projects/StoryTime'));
const MocktailRecipes = lazy(() => import('./pages/projects/MocktailRecipes'));
const GitHubProjects = lazy(() => import('./pages/projects/GitHubProjects'));
const Murdoku = lazy(() => import('./pages/projects/Murdoku'));
const EnduranceLab = lazy(() => import('./pages/projects/EnduranceLab'));
const FhirRadar = lazy(() => import('./pages/projects/FhirRadar'));
const FhirRadarDetail = lazy(() => import('./pages/projects/FhirRadarDetail'));
const GamingDnaLab = lazy(() => import('./pages/projects/GamingDnaLab'));
const AiDlcStudio = lazy(() => import('./pages/projects/AiDlcStudio'));

const RouteFallback = () => (
  <div className="container py-5 text-center text-secondary small" role="status">
    Loading…
  </div>
);

function App() {
  return (
    <Router>
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="about" element={<About />} />
            <Route path="blog" element={<Blog />} />
            <Route path="blog/:postId" element={<Blog />} />
            <Route path="hub" element={<InteractiveHub />} />
            <Route path="projects">
              <Route index element={<GitHubProjects />} />
              <Route path="clue" element={<ClueTracker />} />
              <Route path="kids-corner" element={<KidsCorner />} />
              <Route path="quakers-track" element={<MosesBrownTrack />} />
              <Route path="endurance-lab" element={<EnduranceLab />} />
              <Route path="fitness" element={<EnduranceLab />} />
              <Route path="gaming-dna" element={<GamingDnaLab />} />
              <Route path="games" element={<GamingDnaLab />} />
              <Route path="aidlc-studio" element={<AiDlcStudio />} />
              <Route path="fhir-radar" element={<FhirRadar />} />
              <Route path="fhir-radar/:ruleId" element={<FhirRadarDetail />} />
              <Route path="convert" element={<PlaylistConverter />} />
              <Route path="story-time" element={<StoryTime />} />
              <Route path="mocktail-recipes" element={<MocktailRecipes />} />
              <Route path="murdoku" element={<Murdoku />} />
            </Route>
          </Route>
        </Routes>
      </Suspense>
    </Router>
  );
}

export default App;
