import os
"""Builds web/corvo-animated.html: a self-contained, CSS-animated Corvo with states."""
import corvo as C

(lx, ly), (rx, ry) = C.EYE_L, C.EYE_R


def open_eye(cx, cy, side):
    return (f'<defs><clipPath id="cv-clip-{side}"><ellipse cx="{cx}" cy="{cy}" rx="{C.EYE_RX}" ry="{C.EYE_RY}"/></clipPath></defs>'
            f'<ellipse cx="{cx}" cy="{cy}" rx="{C.EYE_RX}" ry="{C.EYE_RY}" fill="#FFFFFF"/>'
            f'<g clip-path="url(#cv-clip-{side})">'
            f'<g class="cv-pupil"><circle cx="{cx+4}" cy="{cy+6}" r="{C.PUPIL_R}" fill="{C.NAVY}"/>'
            f'<circle cx="{cx+11.1:.1f}" cy="{cy-2.2:.1f}" r="5.6" fill="#FFFFFF"/></g>'
            f'<rect class="cv-lid" x="{cx-C.EYE_RX-2}" y="{cy-C.EYE_RY-2}" width="{2*C.EYE_RX+4}" height="{2*C.EYE_RY+4}" fill="{C.NAVY}" '
            f'style="transform-origin:{cx}px {cy-C.EYE_RY-2}px"/></g>')


def arc_eyes(kind):
    out = ''
    for cx, cy in (C.EYE_L, C.EYE_R):
        if kind == 'happy':
            out += f'<path d="M{cx-30} {cy+10} Q{cx} {cy-26} {cx+30} {cy+10}" fill="none" stroke="#FFFFFF" stroke-width="10" stroke-linecap="round"/>'
        else:
            out += f'<path d="M{cx-30} {cy+4} Q{cx} {cy+22} {cx+30} {cy+4}" fill="none" stroke="{C.CREAM}" stroke-width="8" stroke-linecap="round"/>'
    return out


feather = 'M0 0 C-11 -20 -9 -46 0 -60 C9 -46 11 -20 0 0 Z'
tuft = ''.join(f'<path d="{feather}" fill="{C.WING}" transform="translate({256+dx} 122) rotate({r}) scale({s})"/>'
               for dx, r, s in ((-14, -24, .8), (14, 24, .8), (0, 0, 1)))

wing = f'<path d="{C.WING_PATH}" fill="{C.WING}"/>{C.WING_LINES}'

svg = f'''<svg class="corvo" viewBox="0 0 512 512" role="img" aria-label="Corvo, the Scrivo crow" xmlns="http://www.w3.org/2000/svg">
  <ellipse class="cv-shadow" cx="256" cy="472" rx="110" ry="11" fill="{C.NAVY}" opacity=".14"/>
  <g class="cv-char">
    <g class="cv-tuft">{tuft}</g>
    {C.feet()}
    {C.body()}
    <g class="cv-face">
      <g class="cv-eyes cv-eyes-open">{open_eye(lx, ly, 'l')}{open_eye(rx, ry, 'r')}</g>
      <g class="cv-eyes cv-eyes-happy">{arc_eyes('happy')}</g>
      <g class="cv-eyes cv-eyes-closed">{arc_eyes('closed')}</g>
      {C.spectacles()}
      <g class="cv-beak">
        <path class="cv-mouth" d="M236 288 L276 288 L256 340 Z" fill="{C.MOUTH}"/>
        <path class="cv-beak-lower" d="M234 292 L278 292 L256 330" fill="{C.GOLD_DARK}"/>
        <path d="M226 284 Q256 264 286 284 L256 322 Z" fill="{C.GOLD}"/>
        <path d="M240 280 Q256 272 272 280" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity=".5"/>
      </g>
    </g>
    <g class="cv-wing-l">{wing}</g>
    <g transform="translate(512 0) scale(-1 1)"><g class="cv-wing-r">{wing}</g></g>
    <g class="cv-sparkles">{C.sparkles(.25)}</g>
    <g class="cv-thought">{C.thought_dots(1)}</g>
    <g class="cv-zzz">{C.zzz(.5)}</g>
  </g>
</svg>'''

css = '''
/* ===== Corvo animation styles (copy with the SVG) ===== */
.corvo { width: 100%; height: auto; display: block; overflow: visible; }
.corvo * { transform-box: view-box; }
.corvo .cv-char   { transform-origin: 256px 460px; }
.corvo .cv-face   { transform-origin: 256px 262px; transition: transform .35s ease; }
.corvo .cv-tuft   { transform-origin: 256px 118px; }
.corvo .cv-wing-l, .corvo .cv-wing-r { transform-origin: 124px 262px; transition: transform .35s cubic-bezier(.2,.8,.2,1); }
.corvo .cv-pupil  { transition: transform .3s ease; }
.corvo .cv-lid    { transform: scaleY(0); }
.corvo .cv-mouth  { opacity: 0; }
.corvo .cv-beak-lower { transform-origin: 256px 292px; }
.corvo .cv-eyes-happy, .corvo .cv-eyes-closed, .corvo .cv-sparkles, .corvo .cv-thought, .corvo .cv-zzz { opacity: 0; }
.corvo .cv-shadow { transform-origin: 256px 472px; }

/* idle (default) */
.corvo .cv-char { animation: cv-breathe 2.4s ease-in-out infinite; }
.corvo .cv-tuft { animation: cv-sway 2.4s ease-in-out infinite; }
.corvo .cv-lid  { animation: cv-blink 4.2s infinite; }
@keyframes cv-breathe { 0%,100% { transform: translateY(0) scale(1,1); } 50% { transform: translateY(-5px) scale(.995,1.012); } }
@keyframes cv-sway    { 0%,100% { transform: rotate(-4deg); } 50% { transform: rotate(4deg); } }
@keyframes cv-blink   { 0%,90%,100% { transform: scaleY(0); } 93%,95% { transform: scaleY(1); } }

/* wave */
.corvo[data-state="wave"] .cv-wing-r { animation: cv-wave .55s ease-in-out infinite alternate; }
.corvo[data-state="wave"] .cv-eyes-open { opacity: 0; }
.corvo[data-state="wave"] .cv-eyes-happy { opacity: 1; }
@keyframes cv-wave { from { transform: rotate(124deg); } to { transform: rotate(160deg); } }

/* celebrate */
.corvo[data-state="celebrate"] .cv-char { animation: cv-jump .7s cubic-bezier(.3,.7,.4,1) infinite; }
.corvo[data-state="celebrate"] .cv-shadow { animation: cv-shadow .7s cubic-bezier(.3,.7,.4,1) infinite; }
.corvo[data-state="celebrate"] .cv-wing-l,
.corvo[data-state="celebrate"] .cv-wing-r { animation: cv-flap .35s ease-in-out infinite alternate; }
.corvo[data-state="celebrate"] .cv-eyes-open { opacity: 0; }
.corvo[data-state="celebrate"] .cv-eyes-happy { opacity: 1; }
.corvo[data-state="celebrate"] .cv-mouth { opacity: 1; }
.corvo[data-state="celebrate"] .cv-beak-lower { transform: translateY(16px); }
.corvo[data-state="celebrate"] .cv-sparkles { animation: cv-twinkle .7s ease-in-out infinite alternate; }
@keyframes cv-jump   { 0%,100% { transform: translateY(0) scale(1.06,.92); } 15% { transform: translateY(0) scale(1,1); } 50% { transform: translateY(-46px) scale(.97,1.05); } 85% { transform: translateY(0) scale(1,1); } }
@keyframes cv-shadow { 0%,100% { transform: scale(1); } 50% { transform: scale(.65); } }
@keyframes cv-flap   { from { transform: rotate(122deg); } to { transform: rotate(162deg); } }
@keyframes cv-twinkle { from { opacity: .35; } to { opacity: 1; } }

/* thinking */
.corvo[data-state="thinking"] .cv-wing-l { transform: rotate(-50deg); }
.corvo[data-state="thinking"] .cv-face { transform: rotate(-5deg); }
.corvo[data-state="thinking"] .cv-pupil { transform: translate(5px, -15px); }
.corvo[data-state="thinking"] .cv-thought { opacity: 1; }
.corvo[data-state="thinking"] .cv-thought circle { animation: cv-dot 1.2s infinite; }
.corvo[data-state="thinking"] .cv-thought circle:nth-child(2) { animation-delay: .2s; }
.corvo[data-state="thinking"] .cv-thought circle:nth-child(3) { animation-delay: .4s; }
@keyframes cv-dot { 0%,100% { opacity: .2; } 40%,60% { opacity: 1; } }

/* talking (coach chat replies) */
.corvo[data-state="talking"] .cv-mouth { opacity: 1; }
.corvo[data-state="talking"] .cv-beak-lower,
.corvo[data-state="talking"] .cv-mouth { animation: cv-talk .22s ease-in-out infinite alternate; }
.corvo[data-state="talking"] .cv-wing-r { animation: cv-gesture 1.6s ease-in-out infinite; }
@keyframes cv-talk { from { transform: translateY(0); } to { transform: translateY(14px); } }
@keyframes cv-gesture { 0%,100% { transform: rotate(20deg); } 50% { transform: rotate(48deg); } }

/* pointing (show a mistake) */
.corvo[data-state="pointing"] .cv-wing-r { transform: rotate(46deg); }
.corvo[data-state="pointing"] .cv-pupil { transform: translate(8px, -4px); }

/* sleeping (streak rest day) */
.corvo[data-state="sleeping"] .cv-char { animation-duration: 3.6s; }
.corvo[data-state="sleeping"] .cv-eyes-open { opacity: 0; }
.corvo[data-state="sleeping"] .cv-eyes-closed { opacity: 1; }
.corvo[data-state="sleeping"] .cv-face { transform: rotate(8deg); }
.corvo[data-state="sleeping"] .cv-zzz { opacity: 1; }
.corvo[data-state="sleeping"] .cv-zzz text { animation: cv-float 2.4s ease-in-out infinite; }
.corvo[data-state="sleeping"] .cv-zzz text:nth-child(2) { animation-delay: .8s; }
.corvo[data-state="sleeping"] .cv-zzz text:nth-child(3) { animation-delay: 1.6s; }
@keyframes cv-float { 0% { opacity: 0; transform: translateY(8px); } 40% { opacity: 1; } 100% { opacity: 0; transform: translateY(-18px); } }

@media (prefers-reduced-motion: reduce) {
  .corvo *, .corvo { animation: none !important; transition: none !important; }
}
'''

states = [('idle', 'Idle'), ('wave', 'Wave hello'), ('talking', 'Talking'), ('thinking', 'Thinking'),
          ('pointing', 'Show a mistake'), ('celebrate', 'Celebrate'), ('sleeping', 'Rest day')]
buttons = ''.join(f'<button type="button" data-set="{k}"{" aria-pressed=\"true\"" if k == "idle" else ""}>{v}</button>' for k, v in states)

html = f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Corvo — animated mascot demo</title>
<link href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@400;700&family=Fraunces:opsz,wght@9..144,600&display=swap" rel="stylesheet">
<style>
body {{ margin: 0; background: #FBF8F1; color: #1E2A3B; font-family: 'Atkinson Hyperlegible', system-ui, sans-serif; }}
main {{ max-width: 720px; margin: 0 auto; padding: 40px 20px; text-align: center; }}
h1 {{ font-family: Fraunces, Georgia, serif; font-weight: 600; font-size: 2rem; margin: 0 0 4px; }}
p {{ color: #4A5568; margin: 0 0 24px; }}
.stage {{ width: min(360px, 80vw); margin: 0 auto 24px; }}
.controls {{ display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }}
.controls button {{ font: inherit; font-weight: 700; min-height: 44px; padding: 0 16px; border-radius: 10px; border: 1.5px solid #2346A8; background: transparent; color: #2346A8; cursor: pointer; }}
.controls button[aria-pressed="true"] {{ background: #2346A8; color: #FFFFFF; }}
.controls button:focus-visible {{ outline: 3px solid #2346A8; outline-offset: 2px; }}
{css}
</style>
</head>
<body>
<main>
  <h1>Corvo</h1>
  <p>Scrivo’s crow. Pick a state to see how he moves.</p>
  <div class="stage">
{svg}
  </div>
  <div class="controls" role="group" aria-label="Corvo state">{buttons}</div>
</main>
<script>
// Corvo API: setCorvoState(svgElement, 'idle' | 'wave' | 'talking' | 'thinking' | 'pointing' | 'celebrate' | 'sleeping')
function setCorvoState(el, state) {{ el.setAttribute('data-state', state); }}
const corvo = document.querySelector('.corvo');
document.querySelectorAll('[data-set]').forEach(function (b) {{
  b.addEventListener('click', function () {{
    setCorvoState(corvo, b.dataset.set);
    document.querySelectorAll('[data-set]').forEach(function (x) {{ x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }});
  }});
}});
</script>
</body>
</html>
'''
open(os.path.join(os.path.dirname(__file__), '..', 'web', 'corvo-animated.html'), 'w').write(html)
open(os.path.join(os.path.dirname(__file__), '..', 'web', 'corvo.css'), 'w').write(css.strip() + '\n')
open(os.path.join(os.path.dirname(__file__), '..', 'web', 'corvo-inline.svg'), 'w').write(svg + '\n')
print('ok')
