import React from 'react';
import { Link } from 'react-router-dom';

/**
 * Reusable Windows 8 / Metro Live Tile primitive.
 * Supports button, React Router Link, external anchor, or static tile container (for nested controls).
 * Strictly WCAG 2.1 AA calibrated (>= 6.3:1 white text contrast on all tile colors).
 */
const LiveTile = ({
  as = 'button',
  to,
  href,
  onClick,
  size = 'small', // 'small' | 'wide' | 'large' | 'full'
  color = 'cobalt', // 'surface' | 'cobalt' | 'teal' | 'crimson' | 'emerald' | 'purple' | 'orange' | 'slate' | 'indigo' | 'plum'
  accent = '', // Optional subtle top accent stripe for 'surface' tiles
  flipped = false,
  ariaLabel,
  className = '',
  front,
  back,
  children,
}) => {
  const sizeClass = `tile-${size}`;
  const colorClass = `tile-${color}`;
  const accentClass = accent ? `tile-accent-${accent}` : '';
  const flipClass = flipped ? 'is-flipped' : '';
  const hasDualFaces = Boolean(front && back);

  const content = hasDualFaces ? (
    <div className="metro-tile-stage">
      <div className="metro-tile-face face-front" aria-hidden={flipped ? 'true' : undefined}>
        {front}
      </div>
      <div className="metro-tile-face face-back" aria-hidden={flipped ? undefined : 'true'}>
        {back}
      </div>
    </div>
  ) : (
    <div className="metro-tile-static-body">{front || children}</div>
  );

  const baseClass = `metro-tile ${sizeClass} ${colorClass} ${accentClass} ${flipClass} ${className}`.trim();

  if (as === 'link' && to) {
    return (
      <Link to={to} className={`${baseClass} metro-tile-link`}>
        {content}
      </Link>
    );
  }

  if (as === 'a' && href) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={`${baseClass} metro-tile-link`}
      >
        {content}
      </a>
    );
  }

  if (as === 'div') {
    return (
      <div className={`${baseClass} metro-tile-container`}>
        {content}
      </div>
    );
  }

  return (
    <button type="button" className={baseClass} onClick={onClick}>
      {content}
    </button>
  );
};

export default LiveTile;
