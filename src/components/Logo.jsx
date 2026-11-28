import React, { useId } from 'react';
import wordmarkNavy from '../assets/brand/wordmark-navy.png';
import wordmarkWhite from '../assets/brand/wordmark-white.png';
import styles from './Logo.module.css';

/**
 * The Writewise pen-nib W, drawn as vector geometry (traced from the brand artwork in writewiselogos/).
 * `color` defaults to brand teal; pass "currentColor" to inherit.
 */
export function LogoMark({ size = 32, color = 'var(--brand-teal)', className = '', title }) {
  const maskId = `nib-${useId().replace(/:/g, '')}`;
  return (
    <svg
      className={className}
      viewBox="0 0 810 448"
      width={size}
      height={(size * 448) / 810}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      focusable="false"
    >
      <defs>
        <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="810" height="448">
          <rect width="810" height="448" fill="#fff" />
          <line x1="709" y1="115" x2="796" y2="0" stroke="#000" strokeWidth="15" />
          <circle cx="698" cy="129" r="27" fill="#000" />
        </mask>
      </defs>
      <polygon
        points="0,69 166,69 288,279 346,181 287,69 438,69 543,251 638,73 783,0 809,1 780,163 710,245 596,447 496,447 409,289 317,447 213,447"
        fill={color}
        mask={`url(#${maskId})`}
      />
    </svg>
  );
}

/**
 * Mark + wordmark lockup. tone="ink" for light backgrounds, tone="light" for dark ones.
 * height is the wordmark's cap height area in px; the mark scales with it.
 */
export default function Logo({ height = 22, tone = 'ink', className = '' }) {
  return (
    <span className={[styles.lockup, className].join(' ')} style={{ '--logo-h': `${height}px` }}>
      <LogoMark size={height * 2.05} color={tone === 'light' ? '#fff' : 'var(--brand-teal)'} className={styles.mark} />
      <img
        src={tone === 'light' ? wordmarkWhite : wordmarkNavy}
        alt="Writewise"
        className={styles.wordmark}
        height={height}
        width={Math.round((height * 617) / 96)}
        draggable="false"
      />
    </span>
  );
}
