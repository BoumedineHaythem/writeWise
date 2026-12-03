import React from 'react';
import logoLight from '../assets/brand/scrivo-logo.svg';
import logoDark from '../assets/brand/scrivo-logo-dark.svg';
import logoWhite from '../assets/brand/scrivo-logo-mono-white.svg';
import iconSrc from '../assets/brand/scrivo-icon.svg';
import styles from './Logo.module.css';

// The wordmark's viewBox is 308 x 137.
const RATIO = 308 / 137;

/**
 * The Scrivo app icon: a blue rounded square with a white "s" and a pen squiggle.
 * Decorative unless a title is given.
 */
export function LogoMark({ size = 32, className = '', title }) {
  return (
    <img
      src={iconSrc}
      width={size}
      height={size}
      alt={title || ''}
      aria-hidden={title ? undefined : true}
      className={className}
      draggable="false"
    />
  );
}

/**
 * The "scrivo" wordmark with its wavy pen underline.
 * tone="auto" follows the light/dark theme; tone="light" is the one-colour white version for dark panels.
 */
export default function Logo({ height = 28, tone = 'auto', className = '' }) {
  const width = Math.round(height * RATIO);
  if (tone === 'light') {
    return (
      <img src={logoWhite} alt="Scrivo" height={height} width={width} className={[styles.logo, className].join(' ')} draggable="false" />
    );
  }
  return (
    <span className={[styles.lockup, className].join(' ')}>
      <img src={logoLight} alt="Scrivo" height={height} width={width} className={[styles.logo, styles.light].join(' ')} draggable="false" />
      <img src={logoDark} alt="" aria-hidden="true" height={height} width={width} className={[styles.logo, styles.dark].join(' ')} draggable="false" />
    </span>
  );
}
