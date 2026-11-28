import React, { useState } from 'react';
import { Container, Row, Col, Card, Badge, Button, Modal } from 'react-bootstrap';
import blogPosts from '../data/posts.json';

const Blog = () => {
  const [selectedPost, setSelectedPost] = useState(null);

  const handleClose = () => setSelectedPost(null);
  const handleShow = (post) => setSelectedPost(post);

  return (
    <Container className="py-5">
      <div className="text-center mb-5">
        <h1 className="display-5 fw-bold">Latest Thoughts</h1>
        <p className="lead text-muted">Musings on technology, leadership, and life.</p>
      </div>
      
      <Row className="g-4">
        {blogPosts.map((post) => (
          <Col md={6} lg={4} key={post.id}>
            <Card className="h-100 shadow-sm hover-shadow transition-all">
              <Card.Body className="d-flex flex-column">
                <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-2">
                  <small className="text-muted">{new Date(post.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })}</small>
                  {post.aiAuthored && (
                    <Badge bg="primary-subtle" text="primary-emphasis" className="border border-primary-subtle fw-semibold">
                      🤖 Written by AI
                    </Badge>
                  )}
                </div>
                <Card.Title className="fw-bold mb-3">{post.title}</Card.Title>
                <Card.Text className="flex-grow-1 text-secondary">
                  {post.summary}
                </Card.Text>
                <div className="mb-3">
                  {post.tags.map((tag, idx) => (
                    <Badge bg="light" text="dark" className="me-1 mb-1 border" key={idx}>#{tag}</Badge>
                  ))}
                </div>
                <Button 
                  variant="outline-primary" 
                  size="sm" 
                  className="mt-auto align-self-start"
                  onClick={() => handleShow(post)}
                >
                  Read More
                </Button>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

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