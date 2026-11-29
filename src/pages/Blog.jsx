import React, { useState } from 'react';
import { Container, Badge, Button, Modal } from 'react-bootstrap';
import blogPosts from '../data/posts.json';
import { useMetroPreferences, useLiveTileCycle } from '../context/MetroThemeContext';
import LiveTile from '../components/Metro/LiveTile';

const BLOG_TILE_COLORS = ['cobalt', 'teal', 'purple', 'orange', 'emerald', 'indigo', 'plum', 'slate'];

const BLOG_CYCLE_CONFIG = blogPosts.map((post, idx) => ({
  id: `post-${post.id}`,
  ms: 7500 + (idx % 4) * 2000,
}));

const estimateReadMinutes = (content) => {
  const words = String(content || '').trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
};

const Blog = () => {
  const [selectedPost, setSelectedPost] = useState(null);
  const { lightCanvas, isPaused, toggleLightCanvas, togglePaused } = useMetroPreferences();
  const { flippedTiles, anyTileFlipped, toggleAllTiles } = useLiveTileCycle(BLOG_CYCLE_CONFIG, !selectedPost);

  const handleClose = () => setSelectedPost(null);
  const handleShow = (post) => setSelectedPost(post);

  return (
    <Container className="py-4 py-md-5 px-0 px-md-2">
      <section
        className={`metro-shell ${lightCanvas ? 'is-light-canvas' : ''}`}
        aria-label="Latest Thoughts Blog Live Tiles"
      >
        <div className="metro-header">
          <div>
            <div className="tile-kicker" style={{ color: 'var(--metro-canvas-subtext)' }}>
              Metro News Reader • {blogPosts.length} Posts
            </div>
            <h1 className="metro-title">
              Latest <strong>Thoughts</strong>
            </h1>
            <p className="metro-subtitle">
              Musings on technology, AI systems engineering, leadership, and life — tap any tile to read.
            </p>
          </div>

          <div className="metro-toolbar" role="group" aria-label="Blog live tile controls">
            <button
              type="button"
              className={`metro-ctrl-btn ${isPaused ? 'is-active' : ''}`}
              onClick={togglePaused}
              aria-pressed={isPaused}
            >
              {isPaused ? '▶ Resume Live Tiles' : '⏸ Pause Live Tiles'}
            </button>
            <button
              type="button"
              className={`metro-ctrl-btn ${anyTileFlipped ? 'is-active' : ''}`}
              onClick={toggleAllTiles}
              aria-pressed={anyTileFlipped}
            >
              {anyTileFlipped ? '↺ Front Faces' : '↻ Peek Back Faces'}
            </button>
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

        <div className="metro-grid-3">
          {blogPosts.map((post, idx) => {
            const dateLabel = new Date(post.date).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
              timeZone: 'UTC',
            });
            const readMins = estimateReadMinutes(post.content);
            const isLead = idx === 0;
            const color = BLOG_TILE_COLORS[idx % BLOG_TILE_COLORS.length];

            return (
              <LiveTile
                key={post.id}
                as="button"
                size={isLead ? 'wide' : 'small'}
                color={color}
                flipped={Boolean(flippedTiles[`post-${post.id}`])}
                onClick={() => handleShow(post)}
                ariaLabel={`Read More: ${post.title}`}
                front={
                  <>
                    <div className="tile-top-row">
                      <span className="tile-kicker">{dateLabel}</span>
                      {post.aiAuthored ? (
                        <span className="tile-badge-pill">🤖 Written by AI</span>
                      ) : (
                        <span className="tile-badge-pill">{readMins}m read</span>
                      )}
                    </div>
                    <div className="tile-body">
                      <div className="tile-kpi-sm" style={{ fontSize: isLead ? '1.3rem' : '1.08rem' }}>
                        {post.title}
                      </div>
                      <div className="tile-detail">
                        {post.summary.length > (isLead ? 170 : 110)
                          ? `${post.summary.slice(0, isLead ? 170 : 110)}…`
                          : post.summary}
                      </div>
                    </div>
                    <div className="tile-footer">
                      <span className="tile-label">
                        {post.tags.slice(0, 2).map((t) => `#${t}`).join(' ')}
                      </span>
                      <span className="tile-tap-hint">Read More →</span>
                    </div>
                  </>
                }
                back={
                  <>
                    <div className="tile-top-row">
                      <span className="tile-kicker">Article Tags</span>
                      <span className="tile-badge-pill">{readMins} min read</span>
                    </div>
                    <div className="tile-body">
                      <div className="tile-kpi-sm" style={{ fontSize: '1.02rem' }}>
                        {post.title}
                      </div>
                      <div className="tile-detail">
                        {post.tags.map((tag) => `#${tag}`).join(' • ')}
                      </div>
                    </div>
                    <div className="tile-footer">
                      <span className="tile-label">{dateLabel}</span>
                      <span className="tile-tap-hint">Open Post →</span>
                    </div>
                  </>
                }
              />
            );
          })}
        </div>
      </section>

      {/* Post Modal */}
      <Modal show={!!selectedPost} onHide={handleClose} size="lg" fullscreen="sm-down" scrollable centered>
        {selectedPost && (
          <>
            <Modal.Header closeButton>
              <Modal.Title>{selectedPost.title}</Modal.Title>
            </Modal.Header>
            <Modal.Body tabIndex={0}>
              <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                <span className="text-muted">
                  {new Date(selectedPost.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })}
                </span>
                {selectedPost.aiAuthored && (
                  <Badge bg="primary-subtle" text="primary-emphasis" className="border border-primary-subtle fw-semibold">
                    🤖 Written by AI
                  </Badge>
                )}
              </div>
              {selectedPost.aiAuthored && (
                <div className="alert alert-light border d-flex align-items-start gap-2 py-2 px-3 mb-4 small text-secondary" role="note">
                  <span aria-hidden="true">🤖</span>
                  <span>{selectedPost.aiNote || 'Written by AI from real engineering sessions and project notes.'}</span>
                </div>
              )}
              <div style={{ whiteSpace: 'pre-line' }}>
                {selectedPost.content}
              </div>
            </Modal.Body>
            <Modal.Footer>
              <Button variant="secondary" onClick={handleClose}>
                Close
              </Button>
            </Modal.Footer>
          </>
        )}
      </Modal>
    </Container>
  );
};

export default Blog;
