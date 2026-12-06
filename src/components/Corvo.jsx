import React, { useEffect, useId, useRef, useState } from 'react';
import './Corvo.css';

/**
 * Corvo, Scrivo's crow (from brand/corvo-kit). An animated SVG with these states:
 *   idle · wave · talking · thinking · pointing · celebrate · sleeping
 *
 * Props
 *   state      starting state (default "idle")
 *   then       state to settle into after `holdMs` (e.g. wave hello, then idle)
 *   size       width in px (he is square)
 *   label      accessible name; leave empty when he is decoration next to text that says the same
 *   follow     his eyes follow the pointer (idle only, fine pointers only)
 *   hop        clicking him makes him hop (renders him as a button)
 *
 * All motion stops for people who prefer reduced motion.
 */
export default function Corvo({ state = 'idle', then, holdMs = 2600, size = 120, label = '', follow = false, hop = false, className = '' }) {
  const uid = useId().replace(/:/g, '');
  const svgRef = useRef(null);
  const [hopping, setHopping] = useState(false);

  // show `state`, then settle into `then` after a moment (restarts whenever either changes)
  const key = `${state}>${then ?? ''}`;
  const [settledKey, setSettledKey] = useState(null);
  const current = then && settledKey === key ? then : state;
  useEffect(() => {
    if (!then || then === state) return undefined;
    const t = setTimeout(() => setSettledKey(key), holdMs);
    return () => clearTimeout(t);
  }, [key, state, then, holdMs]);

  // eyes follow the pointer
  useEffect(() => {
    const svg = svgRef.current;
    if (!follow || !svg) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !window.matchMedia('(pointer: fine)').matches) return undefined;
    let frame = 0;
    let last = null;
    const update = () => {
      frame = 0;
      if (!last) return;
      const r = svg.getBoundingClientRect();
      const dx = last.x - (r.left + r.width / 2);
      const dy = last.y - (r.top + r.height * 0.45);
      const dist = Math.hypot(dx, dy) || 1;
      const reach = Math.min(1, dist / 400) * 10; // up to 10 units, as the kit suggests (±12)
      svg.style.setProperty('--lx', `${((dx / dist) * reach).toFixed(1)}px`);
      svg.style.setProperty('--ly', `${((dy / dist) * reach).toFixed(1)}px`);
    };
    const onMove = (e) => {
      last = { x: e.clientX, y: e.clientY };
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(frame);
    };
  }, [follow]);

  const doHop = () => {
    if (hopping) return;
    setHopping(true);
    setTimeout(() => setHopping(false), 720);
  };

  const svg = (
    <svg
      ref={svgRef}
      className={['corvo', hopping ? 'cv-hopping' : '', className].filter(Boolean).join(' ')}
      data-state={current}
      data-follow={follow ? '' : undefined}
      viewBox="0 0 512 512"
      width={size}
      height={size}
      role={label ? 'img' : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      <defs>
        <clipPath id={`cv-l-${uid}`}>
          <ellipse cx="206" cy="232" rx="38" ry="42" />
        </clipPath>
        <clipPath id={`cv-r-${uid}`}>
          <ellipse cx="306" cy="232" rx="38" ry="42" />
        </clipPath>
      </defs>
      <ellipse className="cv-shadow" cx="256" cy="472" rx="110" ry="11" fill="#1E2A3B" opacity=".14" />
      <g className="cv-char">
        <g className="cv-tuft">
          <path d={TUFT} fill="#131B28" transform="translate(242 122) rotate(-24) scale(0.8)" />
          <path d={TUFT} fill="#131B28" transform="translate(270 122) rotate(24) scale(0.8)" />
          <path d={TUFT} fill="#131B28" transform="translate(256 122)" />
        </g>
        <g>
          <rect x="216" y="430" width="12" height="24" rx="5" fill="#D9A84E" />
          <path d={FOOT} fill="#F2C76E" transform="translate(222 450)" />
          <rect x="284" y="430" width="12" height="24" rx="5" fill="#D9A84E" />
          <path d={FOOT} fill="#F2C76E" transform="translate(290 450)" />
        </g>
        <g>
          <path d="M256 104 C356 104 412 190 412 300 C412 392 344 452 256 452 C168 452 100 392 100 300 C100 190 156 104 256 104 Z" fill="#1E2A3B" />
          <ellipse cx="256" cy="356" rx="110" ry="90" fill="#2E3D55" />
          {CHEVRONS.map((d) => (
            <path key={d} d={d} fill="none" stroke="#3E5170" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          ))}
        </g>
        <g className="cv-face">
          <g className="cv-eyes cv-eyes-open">
            <ellipse cx="206" cy="232" rx="38" ry="42" fill="#FFFFFF" />
            <g clipPath={`url(#cv-l-${uid})`}>
              <g className="cv-pupil">
                <circle cx="210" cy="238" r="17" fill="#1E2A3B" />
                <circle cx="217.1" cy="229.8" r="5.6" fill="#FFFFFF" />
              </g>
              <rect className="cv-lid" x="166" y="188" width="80" height="88" fill="#1E2A3B" style={{ transformOrigin: '206px 188px' }} />
            </g>
            <ellipse cx="306" cy="232" rx="38" ry="42" fill="#FFFFFF" />
            <g clipPath={`url(#cv-r-${uid})`}>
              <g className="cv-pupil">
                <circle cx="310" cy="238" r="17" fill="#1E2A3B" />
                <circle cx="317.1" cy="229.8" r="5.6" fill="#FFFFFF" />
              </g>
              <rect className="cv-lid" x="266" y="188" width="80" height="88" fill="#1E2A3B" style={{ transformOrigin: '306px 188px' }} />
            </g>
          </g>
          <g className="cv-eyes cv-eyes-happy">
            <path d="M176 242 Q206 206 236 242" fill="none" stroke="#FFFFFF" strokeWidth="10" strokeLinecap="round" />
            <path d="M276 242 Q306 206 336 242" fill="none" stroke="#FFFFFF" strokeWidth="10" strokeLinecap="round" />
          </g>
          <g className="cv-eyes cv-eyes-closed">
            <path d="M176 236 Q206 254 236 236" fill="none" stroke="#FBF8F1" strokeWidth="8" strokeLinecap="round" />
            <path d="M276 236 Q306 254 336 236" fill="none" stroke="#FBF8F1" strokeWidth="8" strokeLinecap="round" />
          </g>
          <g>
            <circle cx="206" cy="232" r="48" fill="none" stroke="#FF8F75" strokeWidth="9" />
            <circle cx="306" cy="232" r="48" fill="none" stroke="#FF8F75" strokeWidth="9" />
            <path d="M248 222 Q256 212 264 222" fill="none" stroke="#FF8F75" strokeWidth="7" strokeLinecap="round" />
            <path d="M158 226 L118 216" stroke="#FF8F75" strokeWidth="6" strokeLinecap="round" />
            <path d="M354 226 L394 216" stroke="#FF8F75" strokeWidth="6" strokeLinecap="round" />
            <path d="M178 202 Q192 192 206 192" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" opacity=".35" />
            <path d="M278 202 Q292 192 306 192" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" opacity=".35" />
          </g>
          <g className="cv-beak">
            <path className="cv-mouth" d="M236 288 L276 288 L256 340 Z" fill="#0B111B" />
            <path className="cv-beak-lower" d="M234 292 L278 292 L256 330" fill="#D9A84E" />
            <path d="M226 284 Q256 264 286 284 L256 322 Z" fill="#F2C76E" />
            <path d="M240 280 Q256 272 272 280" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" opacity=".5" />
          </g>
        </g>
        <g className="cv-wing-l">
          <path d={WING} fill="#131B28" />
          <path d={WING_LINES} stroke="#2E3D55" strokeWidth="4" strokeLinecap="round" opacity=".7" />
        </g>
        <g transform="translate(512 0) scale(-1 1)">
          <g className="cv-wing-r">
            <path d={WING} fill="#131B28" />
            <path d={WING_LINES} stroke="#2E3D55" strokeWidth="4" strokeLinecap="round" opacity=".7" />
          </g>
        </g>
        <g className="cv-sparkles">
          <path d={SPARK} fill="#F2C76E" transform="translate(80 150) scale(22)" />
          <path d={SPARK} fill="#FF8F75" transform="translate(440 130) scale(7.3)" />
          <path d={SPARK} fill="#F2C76E" transform="translate(430 250) scale(4.6)" />
          <path d={SPARK} fill="#FF8F75" transform="translate(70 260) scale(2.6)" />
        </g>
        <g className="cv-thought">
          <circle cx="370" cy="150" r="8" fill="#2346A8" opacity="0.15" />
          <circle cx="398" cy="118" r="11" fill="#2346A8" opacity="0.15" />
          <circle cx="432" cy="80" r="15" fill="#2346A8" opacity="0.15" />
        </g>
        <g className="cv-zzz">
          <text x="360" y="143" fontFamily="Georgia, serif" fontWeight="700" fontSize="28" fill="#2346A8">z</text>
          <text x="392" y="100.3" fontFamily="Georgia, serif" fontWeight="700" fontSize="36" fill="#2346A8" opacity="0.5">z</text>
          <text x="430" y="63.7" fontFamily="Georgia, serif" fontWeight="700" fontSize="44" fill="#2346A8" opacity="0.5">z</text>
        </g>
      </g>
    </svg>
  );

  if (!hop) return svg;
  return (
    <button type="button" className="cv-button" onClick={doHop} aria-label={label ? `${label}. Say hi` : 'Say hi to Corvo'}>
      {svg}
    </button>
  );
}

const TUFT = 'M0 0 C-11 -20 -9 -46 0 -60 C9 -46 11 -20 0 0 Z';
const FOOT = 'M-26 0 Q-32 15 -17 15 Q-8 21 0 15 Q8 21 17 15 Q32 15 26 0 Z';
const WING = 'M134 248 C96 266 76 330 90 392 C94 406 108 406 116 396 C138 362 150 312 152 264 C150 254 142 246 134 248 Z';
const WING_LINES = 'M104 366 L128 334 M112 384 L136 350';
const SPARK = 'M0 -1 Q0.18 -0.18 1 0 Q0.18 0.18 0 1 Q-0.18 0.18 -1 0 Q-0.18 -0.18 0 -1 Z';
const CHEVRONS = [
  'M214 342 L226 351 L238 342',
  'M274 342 L286 351 L298 342',
  'M244 374 L256 383 L268 374',
  'M214 404 L226 413 L238 404',
  'M274 404 L286 413 L298 404',
];
