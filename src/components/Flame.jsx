import React from 'react';
import styles from './Flame.module.css';

/**
 * The streak fire: three flickering layers, a warm glow and rising embers.
 * `lit={false}` shows a grey, still flame (no streak yet). Decorative: label the number beside it instead.
 * Motion stops for people who prefer reduced motion.
 */
export default function Flame({ size = 32, lit = true, embers = false, className = '' }) {
  return (
    <span
      className={[styles.flame, lit ? styles.lit : styles.out, className].join(' ')}
      style={{ '--size': `${size}px` }}
      aria-hidden="true"
    >
      {lit && <span className={styles.glow} />}
      <svg viewBox="0 0 64 80" className={styles.svg}>
        <path
          className={styles.outer}
          d="M32 2C36 16 52 24 52 46C52 64 43 76 32 76C21 76 12 64 12 46C12 34 18 28 22 20C22 30 26 34 30 35C28 24 28 12 32 2Z"
        />
        <path
          className={styles.mid}
          d="M33 24C36 34 44 40 44 52C44 64 39 70 32 70C25 70 20 64 20 54C20 47 24 43 26 39C27 46 29 48 31 48C30 40 30 32 33 24Z"
        />
        <path className={styles.core} d="M32 44C34 50 38 54 38 60C38 66 35 69 32 69C29 69 26 66 26 61C26 56 29 53 32 44Z" />
      </svg>
      {lit && embers && (
        <span className={styles.embers}>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <span key={i} className={styles.ember} style={{ '--e': i }} />
          ))}
        </span>
      )}
    </span>
  );
}
