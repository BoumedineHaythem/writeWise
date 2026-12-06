import { useEffect, useRef, useState } from 'react';

/** A number that counts up from 0 when it first appears (instant for reduced motion). */
export default function CountUp({ value = 0, duration = 900 }) {
  const target = Number(value) || 0;
  const [shown, setShown] = useState(0);
  const raf = useRef(0);

  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const start = performance.now();
    const tick = (now) => {
      const t = reduced ? 1 : Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setShown(Math.round(target * eased));
      if (t < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [target, duration]);

  return (
    <>
      <span aria-hidden="true">{shown.toLocaleString()}</span>
      <span className="sr-only">{target.toLocaleString()}</span>
    </>
  );
}
