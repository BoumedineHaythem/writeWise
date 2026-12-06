import React, { useState } from 'react';
import styles from './Confetti.module.css';

const COLORS = ['var(--color-primary)', 'var(--color-pen)', 'var(--color-success)', 'var(--color-streak)', 'var(--mark-grammar)'];
const SHAPES = ['piece', 'strip', 'dot'];

function makePieces(count) {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    color: COLORS[i % COLORS.length],
    shape: SHAPES[i % SHAPES.length],
    x: Math.round(Math.random() * 100),
    drift: Math.round((Math.random() - 0.5) * 160),
    spin: Math.round((Math.random() - 0.5) * 900),
    delay: Math.round(Math.random() * 250),
    dur: 1100 + Math.round(Math.random() * 900),
  }));
}

/**
 * A one-off burst of paper confetti in the brand colours, for finishing a round.
 * Purely decorative; renders nothing for people who prefer reduced motion.
 */
export default function Confetti({ count = 46 }) {
  const [reduced] = useState(() => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  // made once when the burst mounts, so re-renders don't reshuffle it
  const [pieces] = useState(() => makePieces(count));
  if (reduced) return null;
  return (
    <div className={styles.layer} aria-hidden="true">
      {pieces.map((p) => (
        <span
          key={p.id}
          className={[styles.bit, styles[p.shape]].join(' ')}
          style={{
            '--x': `${p.x}%`,
            '--drift': `${p.drift}px`,
            '--spin': `${p.spin}deg`,
            '--c': p.color,
            animationDelay: `${p.delay}ms`,
            animationDuration: `${p.dur}ms`,
          }}
        />
      ))}
    </div>
  );
}
