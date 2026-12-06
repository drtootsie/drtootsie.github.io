import React, { useState, useMemo, useEffect } from 'react';
import { Row, Col, Badge, Button } from 'react-bootstrap';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import blogPosts from '../data/posts.json';

const CATEGORY_GROUPS = [
  { id: 'all', label: 'All Articles' },
  { id: 'ai', label: 'AI & Agentic Systems', match: ['ai', 'agents', 'mcp', 'context', 'llm', 'automation'] },
  { id: 'health', label: 'Healthcare & FHIR', match: ['fhir', 'healthcare', 'interop', 'tefca', 'netsmart', 'regulatory', 'onc', 'cms'] },
  { id: 'engineering', label: 'Architecture & Quality', match: ['architecture', 'testing', 'cloud', 'devops', 'design', 'ui', 'leadership'] },
];

const estimateReadMinutes = (content) => {
  const words = String(content || '').trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
};

const Blog = () => {
  const { postId } = useParams();
  const [searchParams] = useSearchParams();
  const activePostId = postId || searchParams.get('post');
  const selectedPost = useMemo(
    () => (activePostId ? blogPosts.find((p) => String(p.id) === String(activePostId)) || null : null),
    [activePostId]
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');

  useEffect(() => {
    if (activePostId && typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo(0, 0);
    }
  }, [activePostId]);

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const cat = CATEGORY_GROUPS.find((c) => c.id === activeCategory);

    return blogPosts.filter((post) => {
      const haystack = `${post.title} ${post.summary} ${(post.tags || []).join(' ')}`.toLowerCase();
      if (q && !haystack.includes(q)) {
        return false;
      }
      if (cat && cat.match) {
        return cat.match.some((kw) => haystack.includes(kw));
      }
      return true;
    });
  }, [searchQuery, activeCategory]);

  if (activePostId) {
    if (!selectedPost) {
      return (
        <div className="blog-page">
          <section className="exec-section">
            <div className="exec-container text-center py-5">
              <h1 className="h4 fw-bold mb-2">Article not found</h1>
              <p className="text-muted small mb-3">
                That post may have moved or the URL id is invalid.
              </p>
              <Link to="/blog" className="btn btn-outline-primary btn-sm rounded-pill px-3">
                ← Back to Blog
              </Link>
            </div>
          </section>
        </div>
      );
    }

    const postIndex = blogPosts.findIndex((p) => String(p.id) === String(selectedPost.id));
    const newerPost = postIndex > 0 ? blogPosts[postIndex - 1] : null;
    const olderPost = postIndex >= 0 && postIndex < blogPosts.length - 1 ? blogPosts[postIndex + 1] : null;
    const dateLabel = new Date(selectedPost.date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      timeZone: 'UTC',
    });

    return (
      <div className="blog-page">
        <section className="exec-page-hero">
          <div className="exec-container" style={{ maxWidth: '820px' }}>
            <div className="mb-3">
              <Link to="/blog" className="exec-card-link" style={{ textDecoration: 'none' }}>
                ← Back to Blog
              </Link>
            </div>
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-2">
              <span className="exec-eyebrow mb-0">
                {dateLabel} · {estimateReadMinutes(selectedPost.content)} min read
              </span>
              {selectedPost.aiAuthored && (
                <Badge bg="primary-subtle" text="primary-emphasis" className="border border-primary-subtle fw-semibold">
                  AI-Assisted Note
                </Badge>
              )}
            </div>
            <h1 className="exec-page-title" style={{ fontSize: 'clamp(1.65rem, 3vw, 2.35rem)' }}>
              {selectedPost.title}
            </h1>
            <div className="d-flex flex-wrap gap-1 mt-3">
              {(selectedPost.tags || []).map((tag) => (
                <span className="exec-skill-tag" key={tag}>
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </section>

        <section className="exec-section">
          <article className="exec-container" style={{ maxWidth: '820px' }}>
            {selectedPost.aiAuthored && (
              <div
                className="alert alert-light border d-flex align-items-start gap-2 py-2 px-3 mb-4 small text-secondary"
                role="note"
              >
                <span>
                  {selectedPost.aiNote ||
                    'Drafted with AI assistance directly from real engineering architecture sessions and notes.'}
                </span>
              </div>
            )}

            <div style={{ whiteSpace: 'pre-line', lineHeight: 1.8, fontSize: '1.04rem', color: '#1e293b' }}>
              {selectedPost.content}
            </div>

            <hr className="my-5" />

            <nav aria-label="Article navigation" className="d-flex justify-content-between align-items-center flex-wrap gap-3">
              <div>
                {newerPost ? (
                  <Link to={`/blog/${newerPost.id}`} className="exec-card-link" style={{ textDecoration: 'none' }}>
                    ← Newer: {newerPost.title.slice(0, 44)}{newerPost.title.length > 44 ? '…' : ''}
                  </Link>
                ) : (
                  <Link to="/blog" className="exec-card-link" style={{ textDecoration: 'none' }}>
                    ← All Articles
                  </Link>
                )}
              </div>
              <div>
                {olderPost && (
                  <Link to={`/blog/${olderPost.id}`} className="exec-card-link" style={{ textDecoration: 'none' }}>
                    Older: {olderPost.title.slice(0, 44)}{olderPost.title.length > 44 ? '…' : ''} →
                  </Link>
                )}
              </div>
            </nav>
          </article>
        </section>
      </div>
    );
  }

  return (
    <div className="blog-page">
      <section className="exec-page-hero">
        <div className="exec-container">
          <span className="exec-eyebrow">Notes · {blogPosts.length} Articles</span>
          <h1 className="exec-page-title">Latest Thoughts</h1>
          <p className="exec-page-subtitle">
            Notes on healthcare interoperability, cloud architecture, engineering leadership, and practical AI tooling.
          </p>
        </div>
      </section>

      <section className="exec-section">
        <div className="exec-container">
          <div className="exec-blog-controls">
            <input
              type="search"
              className="exec-search-input"
              placeholder="Search articles by topic, standard, or keyword…"
              aria-label="Search blog articles"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <div className="exec-filter-pills" role="group" aria-label="Filter articles by category">
              {CATEGORY_GROUPS.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  className={`exec-filter-btn ${activeCategory === cat.id ? 'is-active' : ''}`}
                  aria-pressed={activeCategory === cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {filteredPosts.length === 0 ? (
            <div className="exec-glance-card text-center py-5">
              <h2 className="h5 fw-bold mb-2">No matching articles found</h2>
              <p className="text-muted small mb-3">
                Try clearing your search filter to browse all {blogPosts.length} engineering notes.
              </p>
              <Button
                variant="outline-primary"
                size="sm"
                className="rounded-pill px-3"
                onClick={() => {
                  setSearchQuery('');
                  setActiveCategory('all');
                }}
              >
                Reset Filters
              </Button>
            </div>
          ) : (
            <Row className="g-4">
              {filteredPosts.map((post, idx) => {
                const dateLabel = new Date(post.date).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                  timeZone: 'UTC',
                });
                const readMins = estimateReadMinutes(post.content);
                const isLead = idx === 0 && activeCategory === 'all' && !searchQuery.trim();

                if (activePostId) {
    if (!selectedPost) {
      return (
        <div className="blog-page">
          <section className="exec-section">
            <div className="exec-container text-center py-5">
              <h1 className="h4 fw-bold mb-2">Article not found</h1>
              <p className="text-muted small mb-3">
                That post may have moved or the URL id is invalid.
              </p>
              <Link to="/blog" className="btn btn-outline-primary btn-sm rounded-pill px-3">
                ← Back to Blog
              </Link>
            </div>
          </section>
        </div>
      );
    }

    const postIndex = blogPosts.findIndex((p) => String(p.id) === String(selectedPost.id));
    const newerPost = postIndex > 0 ? blogPosts[postIndex - 1] : null;
    const olderPost = postIndex >= 0 && postIndex < blogPosts.length - 1 ? blogPosts[postIndex + 1] : null;
    const dateLabel = new Date(selectedPost.date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      timeZone: 'UTC',
    });

    return (
      <div className="blog-page">
        <section className="exec-page-hero">
          <div className="exec-container" style={{ maxWidth: '820px' }}>
            <div className="mb-3">
              <Link to="/blog" className="exec-card-link" style={{ textDecoration: 'none' }}>
                ← Back to Blog
              </Link>
            </div>
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-2">
              <span className="exec-eyebrow mb-0">
                {dateLabel} · {estimateReadMinutes(selectedPost.content)} min read
              </span>
              {selectedPost.aiAuthored && (
                <Badge bg="primary-subtle" text="primary-emphasis" className="border border-primary-subtle fw-semibold">
                  AI-Assisted Note
                </Badge>
              )}
            </div>
            <h1 className="exec-page-title" style={{ fontSize: 'clamp(1.65rem, 3vw, 2.35rem)' }}>
              {selectedPost.title}
            </h1>
            <div className="d-flex flex-wrap gap-1 mt-3">
              {(selectedPost.tags || []).map((tag) => (
                <span className="exec-skill-tag" key={tag}>
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </section>

        <section className="exec-section">
          <article className="exec-container" style={{ maxWidth: '820px' }}>
            {selectedPost.aiAuthored && (
              <div
                className="alert alert-light border d-flex align-items-start gap-2 py-2 px-3 mb-4 small text-secondary"
                role="note"
              >
                <span>
                  {selectedPost.aiNote ||
                    'Drafted with AI assistance directly from real engineering architecture sessions and notes.'}
                </span>
              </div>
            )}

            <div style={{ whiteSpace: 'pre-line', lineHeight: 1.8, fontSize: '1.04rem', color: '#1e293b' }}>
              {selectedPost.content}
            </div>

            <hr className="my-5" />

            <nav aria-label="Article navigation" className="d-flex justify-content-between align-items-center flex-wrap gap-3">
              <div>
                {newerPost ? (
                  <Link to={`/blog/${newerPost.id}`} className="exec-card-link" style={{ textDecoration: 'none' }}>
                    ← Newer: {newerPost.title.slice(0, 44)}{newerPost.title.length > 44 ? '…' : ''}
                  </Link>
                ) : (
                  <Link to="/blog" className="exec-card-link" style={{ textDecoration: 'none' }}>
                    ← All Articles
                  </Link>
                )}
              </div>
              <div>
                {olderPost && (
                  <Link to={`/blog/${olderPost.id}`} className="exec-card-link" style={{ textDecoration: 'none' }}>
                    Older: {olderPost.title.slice(0, 44)}{olderPost.title.length > 44 ? '…' : ''} →
                  </Link>
                )}
              </div>
            </nav>
          </article>
        </section>
      </div>
    );
  }

  return (
                  <Col xs={12} md={isLead ? 12 : 6} lg={isLead ? 12 : 4} key={post.id}>
                    <article className="exec-card">
                      <div>
                        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-2">
                          <span className="exec-card-kicker">{dateLabel}</span>
                          <div className="d-flex align-items-center gap-2">
                            <span className="text-muted small">{readMins} min read</span>
                            {post.aiAuthored && (
                              <span className="exec-pill">AI-Assisted</span>
                            )}
                          </div>
                        </div>

                        <h2
                          className="exec-card-title"
                          style={{ fontSize: isLead ? '1.5rem' : '1.16rem' }}
                        >
                          {post.title}
                        </h2>
                        <p className="exec-card-desc">
                          {isLead
                            ? post.summary
                            : post.summary.length > 155
                              ? `${post.summary.slice(0, 155)}…`
                              : post.summary}
                        </p>
                      </div>

                      <div>
                        <div className="d-flex flex-wrap gap-1 mb-3">
                          {(post.tags || []).slice(0, isLead ? 5 : 3).map((tag) => (
                            <span className="exec-skill-tag" key={tag}>
                              {tag}
                            </span>
                          ))}
                        </div>
                        <Link
                          to={`/blog/${post.id}`}
                          className="exec-card-link"
                          style={{ textDecoration: 'none' }}
                        >
                          Read More →
                        </Link>
                      </div>
                    </article>
                  </Col>
                );
              })}
            </Row>
          )}
        </div>
      </section>
    </div>
  );
};

export default Blog;
