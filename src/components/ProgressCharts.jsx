import React, { useState } from 'react';
import styles from './ProgressCharts.module.css';

const shortDate = (iso) => new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

/** A tooltip that follows the hovered/focused mark. */
function Tip({ tip }) {
  if (!tip) return null;
  return (
    <div className={styles.tip} style={{ left: `${tip.x}%`, top: tip.y }} role="status">
      <strong>{tip.value}</strong>
      <span>{tip.label}</span>
    </div>
  );
}

/**
 * One area's score over time (0–100), one point per piece of writing.
 * Single series: one hue, a 2px line, >=8px markers, the latest value labelled directly.
 */
export function ScoreSparkline({ label, points }) {
  const [tip, setTip] = useState(null);
  const W = 240;
  const H = 64;
  const pad = 6;
  const n = points.length;
  const x = (i) => (n === 1 ? W / 2 : pad + (i * (W - pad * 2)) / (n - 1));
  // Fit the range to the data, but never narrower than 40 points, so small wobbles don't look dramatic.
  const minScore = Math.min(...points.map((p) => p.score), 100);
  const lo = Math.max(0, Math.min(Math.floor((minScore - 10) / 10) * 10, 60));
  const y = (v) => pad + ((100 - v) * (H - pad * 2)) / (100 - lo);
  const path = points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.score).toFixed(1)}`).join(' ');
  const first = points[0]?.score;
  const last = points[n - 1]?.score;
  const change = n > 1 ? last - first : null;

  return (
    <figure className={styles.spark}>
      <figcaption className={styles.sparkHead}>
        <span className={styles.sparkLabel}>{label}</span>
        <span className={styles.sparkValue}>{last ?? '–'}</span>
      </figcaption>
      <div className={styles.sparkPlot} onMouseLeave={() => setTip(null)}>
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className={styles.sparkSvg} aria-hidden="true">
          <line x1="0" x2={W} y1={y(100)} y2={y(100)} className={styles.gridLine} />
          <line x1="0" x2={W} y1={y(lo)} y2={y(lo)} className={styles.gridLine} />
          {n > 1 && <path d={path} className={styles.sparkLine} vectorEffect="non-scaling-stroke" pathLength={1} data-draw />}
        </svg>
        {/* markers are HTML so they stay round when the SVG stretches */}
        {points.map((p, i) => (
          <span
            key={p.id}
            aria-hidden="true"
            className={[styles.dot, i === n - 1 ? styles.dotLast : ''].join(' ')}
            data-pop
            style={{ left: `${(x(i) / W) * 100}%`, top: `${(y(p.score) / H) * 100}%`, '--i': i }}
            onMouseEnter={() =>
              setTip({ x: (x(i) / W) * 100, y: (y(p.score) / H) * 64 - 8, value: p.score, label: shortDate(p.createdAt) })
            }
          />
        ))}
        <span className={styles.axisTop} aria-hidden="true">100</span>
        <span className={styles.axisBottom} aria-hidden="true">{lo}</span>
        <Tip tip={tip} />
      </div>
      <p className="sr-only">
        {label} scores, oldest first: {points.map((p) => `${p.score} on ${shortDate(p.createdAt)}`).join(', ')}.
      </p>
      <p className={styles.sparkFoot}>
        {change === null
          ? 'One piece so far'
          : change === 0
            ? 'Same as your first piece'
            : `${change > 0 ? '+' : '−'}${Math.abs(change)} since your first piece`}
      </p>
    </figure>
  );
}

/** Words written per week: single-hue bars from a zero baseline, 4px rounded tops. */
export function WeekBars({ weeks }) {
  const [tip, setTip] = useState(null);
  const max = Math.max(1, ...weeks.map((w) => w.words));
  const best = weeks.reduce((b, w) => (w.words > (b?.words ?? 0) ? w : b), null);

  return (
    <div className={styles.bars} onMouseLeave={() => setTip(null)}>
      <div className={styles.barsPlot}>
        {weeks.map((w, i) => {
          const h = (w.words / max) * 100;
          const pct = ((i + 0.5) / weeks.length) * 100;
          const show = () => setTip({ x: pct, y: 0, value: `${w.words} words`, label: `${w.label}, ${w.sessions} ${w.sessions === 1 ? 'piece' : 'pieces'}` });
          return (
            <div key={w.weekStart} className={styles.barCol}>
              {w === best && w.words > 0 && <span className={styles.barValue}>{w.words}</span>}
              <span
                className={[styles.bar, w.words === 0 ? styles.barEmpty : ''].join(' ')}
                data-grow="y"
                style={{ height: w.words ? `max(${h}%, 4px)` : '2px', '--i': i }}
                onMouseEnter={show}
              />
            </div>
          );
        })}
        <Tip tip={tip} />
      </div>
      <div className={styles.barsAxis} aria-hidden="true">
        {weeks.map((w, i) => (
          <span key={w.weekStart}>{i === weeks.length - 1 ? 'This week' : shortDate(w.weekStart)}</span>
        ))}
      </div>
      {/* the same numbers as a table, for screen readers */}
      <table className="sr-only">
        <caption>Words written per week</caption>
        <thead>
          <tr>
            <th scope="col">Week</th>
            <th scope="col">Pieces</th>
            <th scope="col">Words</th>
          </tr>
        </thead>
        <tbody>
          {weeks.map((w) => (
            <tr key={w.weekStart}>
              <td>{w.label}</td>
              <td>{w.sessions}</td>
              <td>{w.words}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
