import { useEffect } from 'react';

const MAX_STAGGER = 8;

/**
 * Site-wide scroll reveal. Inside `rootRef`:
 *  - every [data-reveal] element rises in when it scrolls into view;
 *  - every child of a [data-reveal-children] container does the same, staggered.
 * Content that appears later (after data loads, or on another page) is picked up automatically.
 *
 * Elements are only hidden ("armed") by this script, so pages are complete without JavaScript,
 * and nothing is hidden at all for people who prefer reduced motion.
 * Set `style={{ '--i': n }}` on an element to choose its place in a stagger.
 */
export default function useReveal(rootRef, deps = []) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !('IntersectionObserver' in window) || !('MutationObserver' in window)) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          const el = e.target;
          el.dataset.reveal = 'in';
          io.unobserve(el);
          // once it has arrived, drop the reveal styles so hover effects aren't delayed
          const settle = (ev) => {
            if (ev.target !== el || ev.propertyName !== 'transform') return;
            el.dataset.reveal = 'done';
            el.removeEventListener('transitionend', settle);
          };
          el.addEventListener('transitionend', settle);
          // a safety net in case the transition never fires (e.g. a hidden tab)
          setTimeout(() => {
            if (el.dataset.reveal === 'in') el.dataset.reveal = 'done';
          }, 2500);
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
    );

    const arm = (el) => {
      const state = el.dataset.reveal;
      if (state === 'armed' || state === 'in' || state === 'done') return;
      el.dataset.reveal = 'armed';
      io.observe(el);
    };

    const scan = (scope) => {
      if (!(scope instanceof Element)) return;
      if (scope.matches('[data-reveal-children]')) {
        [...scope.children].forEach((child, i) => {
          if (!child.style.getPropertyValue('--i')) child.style.setProperty('--i', String(Math.min(i, MAX_STAGGER)));
          if (!child.hasAttribute('data-reveal')) child.setAttribute('data-reveal', '');
        });
      }
      if (scope.matches('[data-reveal]')) arm(scope);
      scope.querySelectorAll('[data-reveal-children]').forEach((list) => {
        [...list.children].forEach((child, i) => {
          if (!child.style.getPropertyValue('--i')) child.style.setProperty('--i', String(Math.min(i, MAX_STAGGER)));
          if (!child.hasAttribute('data-reveal')) child.setAttribute('data-reveal', '');
        });
      });
      scope.querySelectorAll('[data-reveal]').forEach(arm);
    };

    scan(root);

    // pick up content that renders later; batch to one scan per frame
    let pending = new Set();
    let frame = 0;
    const mo = new MutationObserver((records) => {
      records.forEach((r) => {
        r.addedNodes.forEach((n) => n instanceof Element && pending.add(n));
        // a list that gained children may need its new children staggered
        if (r.target instanceof Element && r.target.matches('[data-reveal-children]')) pending.add(r.target);
      });
      if (!frame) {
        frame = requestAnimationFrame(() => {
          frame = 0;
          const batch = pending;
          pending = new Set();
          batch.forEach((n) => n.isConnected && scan(n));
        });
      }
    });
    mo.observe(root, { childList: true, subtree: true });

    return () => {
      mo.disconnect();
      io.disconnect();
      cancelAnimationFrame(frame);
    };
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps
}
