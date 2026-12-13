import { HashRouter as Router, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import About from './pages/About';
import Blog from './pages/Blog';
import InteractiveHub from './pages/InteractiveHub';
import ClueTracker from './pages/projects/ClueTracker';
import KidsCorner from './pages/projects/KidsCorner';
import MosesBrownTrack from './pages/projects/MosesBrownTrack';
import PlaylistConverter from './pages/projects/PlaylistConverter';
import StoryTime from './pages/projects/StoryTime';
import MocktailRecipes from './pages/projects/MocktailRecipes';
import GitHubProjects from './pages/projects/GitHubProjects';
import Murdoku from './pages/projects/Murdoku';
import EnduranceLab from './pages/projects/EnduranceLab';
import FhirRadar from './pages/projects/FhirRadar';
import FhirRadarDetail from './pages/projects/FhirRadarDetail';
import GamingDnaLab from './pages/projects/GamingDnaLab';
import AiDlcStudio from './pages/projects/AiDlcStudio';
import './App.css';
import './components/EnduranceLab/MetroTiles.css';
import './styles/MetroSystem.css';
import './styles/ExecutiveTheme.css';

function App() {
  return (
    <Router>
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
    </Router>
  );
}

export default App;
