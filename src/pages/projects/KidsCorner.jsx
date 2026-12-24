import React, { useState } from 'react';
import { Container, Card } from 'react-bootstrap';
import EmojiMatch from '../../components/KidsCorner/EmojiMatch';
import PicturePuzzle from '../../components/KidsCorner/PicturePuzzle';
import SimonSays from '../../components/KidsCorner/SimonSays';
import TreasureMap from '../../components/KidsCorner/TreasureMap';
import BlockFit from '../../components/KidsCorner/BlockFit';
import { useMetroPreferences } from '../../context/MetroThemeContext';
import LiveTile from '../../components/Metro/LiveTile';

const KID_GAMES = [
  { id: 'emoji', title: 'Emoji Match', subtitle: 'Memory card pairs', icon: '😀', color: 'cobalt' },
  { id: 'picture', title: 'Puppy Puzzle', subtitle: 'Slide to solve', icon: '🐶', color: 'teal' },
  { id: 'simon', title: 'Color Copy', subtitle: 'Repeat the pattern', icon: '🎨', color: 'purple' },
  {
    id: 'treasure',
    title: 'Treasure Hunt',
    subtitle: 'Follow map clues',
    icon: '🗺️',
    color: 'orange',
  },
  {
    id: 'blocks',
    title: 'Block Fit',
    subtitle: 'Fit shapes in grid',
    icon: '🧱',
    color: 'emerald',
  },
];

const KidsCorner = () => {
  const [activeTab, setActiveTab] = useState('emoji');
  const { lightCanvas, toggleLightCanvas } = useMetroPreferences();
  const currentGame = KID_GAMES.find((g) => g.id === activeTab) || KID_GAMES[0];

  return (
    <Container className="py-3 py-md-4 px-0 px-md-2">
      <section
        className={`metro-shell mb-4 ${lightCanvas ? 'is-light-canvas' : ''}`}
        aria-label="Kids Corner Game Launcher Tiles"
      >
        <div className="metro-header">
          <div>
            <div className="tile-kicker" style={{ color: 'var(--metro-canvas-subtext)' }}>
              Mini-Games Arcade
            </div>
            <h1 className="metro-title">
              Kids <strong>Corner 🎈</strong>
            </h1>
            <p className="metro-subtitle">Fun puzzles and games for the little investigator!</p>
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

        <div className="metro-grid" role="group" aria-label="Choose a Kids Corner game">
          {KID_GAMES.map((game, idx) => {
            const isSelected = activeTab === game.id;
            return (
              <LiveTile
                key={game.id}
                as="button"
                size={idx === 0 ? 'wide' : 'small'}
                color={game.color}
                onClick={() => setActiveTab(game.id)}
                ariaLabel={`Play ${game.title}: ${game.subtitle}`}
                className={isSelected ? 'border border-3 border-white' : ''}
              >
                <div className="tile-top-row">
                  <span className="tile-kicker">{isSelected ? 'Playing Now' : 'Game'}</span>
                  <span aria-hidden="true" style={{ fontSize: '1.5rem' }}>
                    {game.icon}
                  </span>
                </div>
                <div className="tile-body">
                  <div className="tile-kpi-sm" style={{ fontSize: '1.2rem' }}>
                    {game.title}
                  </div>
                  <div className="tile-detail">{game.subtitle}</div>
                </div>
                <div className="tile-footer">
                  <span className="tile-label">{isSelected ? '● Active' : 'Play'}</span>
                </div>
              </LiveTile>
            );
          })}
        </div>
      </section>

      <Card className="shadow-sm mb-4 metro-flat-card">
        <Card.Header className="bg-dark text-white fw-bold py-2 px-3">
          {currentGame.icon} Now Playing: {currentGame.title}
        </Card.Header>
        <Card.Body className="p-3 p-md-4">
          {activeTab === 'emoji' && <EmojiMatch />}
          {activeTab === 'picture' && <PicturePuzzle />}
          {activeTab === 'simon' && <SimonSays />}
          {activeTab === 'treasure' && <TreasureMap />}
          {activeTab === 'blocks' && <BlockFit />}
        </Card.Body>
      </Card>
    </Container>
  );
};

export default KidsCorner;
