import React, { useState } from 'react';
import { Container, Row, Col, Card, Badge } from 'react-bootstrap';
import { useMetroPreferences } from '../../context/MetroThemeContext';

export const MOCKTAIL_RECIPES = [
  {
    title: "Tart Cherry Runner's Spritz",
    category: 'Citrus & Bright',
    prepTime: '3 min',
    description:
      'Crisp, antioxidant-rich recovery spritz with bright lime and a touch of pure maple.',
    ingredients: [
      '3 oz 100% pure tart cherry juice',
      '0.5 oz fresh lime juice',
      '1 tsp pure maple syrup',
      '4 oz chilled plain sparkling water',
      'Fresh mint sprig & lime wheel',
    ],
    method:
      'Build over pebble ice in a tall glass, stir gently, and top with sparkling water and slapped mint.',
  },
  {
    title: 'Cucumber Rosemary Tonic',
    category: 'Herbal & Crisp',
    prepTime: '4 min',
    description:
      'Spa-clean botanical refresher balancing muddled cucumber, piney rosemary, and dry citrus.',
    ingredients: [
      '4 fresh English cucumber slices',
      '1 fresh rosemary sprig',
      '0.75 oz fresh lemon juice',
      '0.5 oz agave nectar',
      '4 oz gluten-free tonic water',
    ],
    method:
      'Lightly muddle cucumber and rosemary with lemon and agave, strain over fresh ice, and top with tonic.',
  },
  {
    title: 'Ginger Peach Porch Fizz',
    category: 'Spiced & Cozy',
    prepTime: '5 min',
    description:
      'Bright orchard peach paired with fiery certified gluten-free ginger beer and bright lime.',
    ingredients: [
      '2 oz 100% peach nectar (no additives)',
      '0.5 oz fresh lime juice',
      '4 oz certified gluten-free ginger beer',
      'Pinch of flaky sea salt',
      'Fresh peach slice or candied ginger',
    ],
    method:
      'Shake peach nectar and lime with ice, pour into a chilled copper mug or rocks glass, and top with ginger beer.',
  },
  {
    title: 'Hibiscus Blood Orange Cooler',
    category: 'Citrus & Bright',
    prepTime: '5 min',
    description:
      'Ruby-red brewed hibiscus tea layered with juicy citrus and a crisp sparkling finish.',
    ingredients: [
      '3 oz chilled brewed hibiscus tea (certified GF)',
      '2 oz fresh blood orange or navel orange juice',
      '0.5 oz honey syrup (1:1 honey & warm water)',
      '3 oz club soda',
      'Dehydrated or fresh orange wheel',
    ],
    method:
      'Combine tea, orange juice, and honey syrup over large ice cubes, stir, and float club soda on top.',
  },
  {
    title: 'Blackberry Basil Smash',
    category: 'Herbal & Crisp',
    prepTime: '4 min',
    description: 'Deep berry richness lifted by sweet garden basil and bright lemon acidity.',
    ingredients: [
      '6 fresh blackberries',
      '4 fresh basil leaves',
      '0.75 oz fresh lemon juice',
      '0.5 oz simple syrup (sugar & water)',
      '3 oz sparkling mineral water',
    ],
    method:
      'Muddle blackberries, basil, lemon, and simple syrup, double-strain over ice, and lengthen with sparkling water.',
  },
  {
    title: 'Spiced Apple Cinnamon Mule',
    category: 'Spiced & Cozy',
    prepTime: '3 min',
    description: 'Crisp Midwest orchard cider brightened with fresh lemon and warm cinnamon aroma.',
    ingredients: [
      '3 oz 100% pressed apple cider',
      '0.5 oz fresh lemon juice',
      '3 oz certified gluten-free ginger beer',
      '1 whole cinnamon stick',
      'Thin Honeycrisp apple fan',
    ],
    method:
      'Stir apple cider and lemon over ice, top with ginger beer, and garnish with a cinnamon stick and apple slices.',
  },
];

const CATEGORIES = ['All', 'Citrus & Bright', 'Herbal & Crisp', 'Spiced & Cozy'];

const CATEGORY_ACCENT = {
  'Citrus & Bright': '#006b5e',
  'Herbal & Crisp': '#0b6a0b',
  'Spiced & Cozy': '#b03200',
};

const MocktailRecipes = () => {
  const [activeCategory, setActiveCategory] = useState('All');
  const { lightCanvas, toggleLightCanvas } = useMetroPreferences();

  const filteredRecipes =
    activeCategory === 'All'
      ? MOCKTAIL_RECIPES
      : MOCKTAIL_RECIPES.filter((r) => r.category === activeCategory);

  return (
    <Container className="py-4 py-md-5 px-0 px-md-2">
      <section
        className={`metro-shell mb-4 ${lightCanvas ? 'is-light-canvas' : ''}`}
        aria-label="Mocktail Recipes Filter Bar"
      >
        <div className="metro-header">
          <div>
            <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
              <span className="metro-readiness-pill tier-green">
                100% Gluten-Free &amp; Zero-Proof
              </span>
            </div>
            <h1 className="metro-title">
              Mocktail <strong>Recipes</strong>
            </h1>
            <p className="metro-subtitle">
              Craft non-alcoholic blends built from naturally gluten-free juices, fresh herbs, and
              sparkling mixers.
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
        <div
          className="d-flex flex-wrap gap-2"
          role="group"
          aria-label="Filter mocktail recipes by flavor category"
        >
          {CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              className={`metro-ctrl-btn ${activeCategory === category ? 'is-active' : ''}`}
              onClick={() => setActiveCategory(category)}
              aria-pressed={activeCategory === category}
            >
              {category}
            </button>
          ))}
        </div>
      </section>

      <Row className="g-3">
        {filteredRecipes.map((recipe) => {
          const accent = CATEGORY_ACCENT[recipe.category] || '#005a9e';
          return (
            <Col key={recipe.title} md={6} lg={4}>
              <Card
                className="h-100 shadow-sm metro-flat-card"
                style={{ borderTop: `5px solid ${accent}` }}
              >
                <Card.Body className="d-flex flex-column">
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <Badge bg="" style={{ backgroundColor: accent, color: '#ffffff' }}>
                      {recipe.category}
                    </Badge>
                    <small className="text-muted">⏱ {recipe.prepTime}</small>
                  </div>
                  <Card.Title className="fw-bold">{recipe.title}</Card.Title>
                  <Card.Text className="text-muted small">{recipe.description}</Card.Text>
                  <h2 className="h6 fw-semibold mt-2">Ingredients</h2>
                  <ul className="small mb-3">
                    {recipe.ingredients.map((ing, i) => (
                      <li key={i}>{ing}</li>
                    ))}
                  </ul>
                  <div className="mt-auto pt-2 border-top small text-secondary">
                    <strong>Method:</strong> {recipe.method}
                  </div>
                </Card.Body>
              </Card>
            </Col>
          );
        })}
      </Row>
    </Container>
  );
};

export default MocktailRecipes;
