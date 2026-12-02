"""Corvo — Scrivo's crow mascot. Generates a layered, animation-ready rig.

All parts share one 512x512 artboard so they line up when imported as layers.
"""
import math

# ---------- palette ----------
NAVY = '#1E2A3B'      # body
WING = '#131B28'      # wings, tuft (slightly darker)
BELLY = '#2E3D55'     # belly
BELLY_MARK = '#3E5170'
GOLD = '#F2C76E'      # beak, feet
GOLD_DARK = '#D9A84E'
CORAL = '#FF8F75'     # spectacles (Scrivo pen colour, light variant)
PEN = '#C23B22'       # quill
BLUE = '#2346A8'
CREAM = '#FBF8F1'
WHITE = '#FFFFFF'
MOUTH = '#0B111B'
SHADOW = '#1E2A3B'

# ---------- geometry / pivots ----------
EYE_L, EYE_R = (206, 232), (306, 232)
EYE_RX, EYE_RY = 38, 42
PUPIL_R = 17
GLASS_R = 48
WING_PIVOT_L = (124, 262)          # right wing pivot is mirrored: (388, 262)
TUFT_PIVOT = (256, 118)
FACE_PIVOT = (256, 262)
BODY_PIVOT = (256, 460)            # squash/stretch + bob origin (between the feet)
BEAK_PIVOT = (256, 290)

PIVOTS = {
    'corvo': BODY_PIVOT, 'body': BODY_PIVOT, 'tuft': TUFT_PIVOT, 'face': FACE_PIVOT,
    'wing-left': WING_PIVOT_L, 'wing-right': (512 - WING_PIVOT_L[0], WING_PIVOT_L[1]),
    'beak-lower': BEAK_PIVOT, 'eye-left': EYE_L, 'eye-right': EYE_R,
    'foot-left': (222, 452), 'foot-right': (290, 452),
}


def g(id_, inner, transform='', extra=''):
    t = f' transform="{transform}"' if transform else ''
    pv = PIVOTS.get(id_)
    p = f' data-pivot="{pv[0]} {pv[1]}"' if pv else ''
    return f'<g id="{id_}"{p}{t}{extra}>{inner}</g>'


# ---------- parts ----------
def shadow(scale=1.0):
    return g('shadow', f'<ellipse cx="256" cy="472" rx="{110*scale:.1f}" ry="{11*scale:.1f}" fill="{SHADOW}" opacity=".14"/>')


def tuft(angle=0):
    feather = 'M0 0 C-11 -20 -9 -46 0 -60 C9 -46 11 -20 0 0 Z'
    parts = ''.join(
        f'<path d="{feather}" fill="{WING}" transform="translate({TUFT_PIVOT[0] + dx} {TUFT_PIVOT[1] + 4}) rotate({r}) scale({s})"/>'
        for dx, r, s in ((-14, -24, .8), (14, 24, .8), (0, 0, 1)))
    return g('tuft', parts, f'rotate({angle} {TUFT_PIVOT[0]} {TUFT_PIVOT[1]})')


def foot(x, id_, lift=0):
    d = 'M-26 0 Q-32 15 -17 15 Q-8 21 0 15 Q8 21 17 15 Q32 15 26 0 Z'
    return g(id_, f'<rect x="{x-6}" y="{430-lift}" width="12" height="24" rx="5" fill="{GOLD_DARK}"/>'
                  f'<path d="{d}" fill="{GOLD}" transform="translate({x} {450-lift})"/>')


def feet(lift_l=0, lift_r=0):
    return g('feet', foot(222, 'foot-left', lift_l) + foot(290, 'foot-right', lift_r))


def body():
    shape = 'M256 104 C356 104 412 190 412 300 C412 392 344 452 256 452 C168 452 100 392 100 300 C100 190 156 104 256 104 Z'
    belly = f'<ellipse cx="256" cy="356" rx="110" ry="90" fill="{BELLY}"/>'
    marks = ''.join(f'<path d="M{x-12} {y} L{x} {y+9} L{x+12} {y}" fill="none" stroke="{BELLY_MARK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'
                    for x, y in ((226, 342), (286, 342), (256, 374), (226, 404), (286, 404)))
    return g('body', f'<path id="body-shape" d="{shape}" fill="{NAVY}"/>' + g('belly', belly + marks))


def eye(center, id_, variant='open', look=(4, 6)):
    cx, cy = center
    clip = f'clip-{id_}'
    px, py = cx + look[0], cy + look[1]
    if variant in ('open', 'half', 'surprised'):
        rx, ry, pr = (EYE_RX, EYE_RY, PUPIL_R) if variant != 'surprised' else (EYE_RX + 4, EYE_RY + 6, 11)
        s = (f'<defs><clipPath id="{clip}"><ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}"/></clipPath></defs>'
             f'<ellipse class="eye-white" cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="{WHITE}"/>'
             f'<g clip-path="url(#{clip})"><circle class="pupil" cx="{px}" cy="{py}" r="{pr}" fill="{NAVY}"/>'
             f'<circle class="highlight" cx="{px + pr*0.42:.1f}" cy="{py - pr*0.48:.1f}" r="{max(3, pr*0.33):.1f}" fill="{WHITE}"/>')
        if variant == 'half':
            s += f'<rect class="eyelid" x="{cx-rx-2}" y="{cy-ry-2}" width="{2*rx+4}" height="{ry+4}" fill="{NAVY}"/>'
        s += '</g>'
    elif variant == 'closed':
        s = f'<path d="M{cx-30} {cy+4} Q{cx} {cy+22} {cx+30} {cy+4}" fill="none" stroke="{CREAM}" stroke-width="8" stroke-linecap="round"/>'
    elif variant == 'happy':
        s = f'<path d="M{cx-30} {cy+10} Q{cx} {cy-26} {cx+30} {cy+10}" fill="none" stroke="{WHITE}" stroke-width="10" stroke-linecap="round"/>'
    elif variant == 'sleepy':
        s = (f'<defs><clipPath id="{clip}"><ellipse cx="{cx}" cy="{cy}" rx="{EYE_RX}" ry="{EYE_RY}"/></clipPath></defs>'
             f'<ellipse cx="{cx}" cy="{cy}" rx="{EYE_RX}" ry="{EYE_RY}" fill="{WHITE}"/>'
             f'<g clip-path="url(#{clip})"><circle cx="{px}" cy="{py+6}" r="{PUPIL_R}" fill="{NAVY}"/>'
             f'<rect x="{cx-EYE_RX-2}" y="{cy-EYE_RY-2}" width="{2*EYE_RX+4}" height="{EYE_RY+14}" fill="{NAVY}"/></g>'
             f'<path d="M{cx-EYE_RX+4} {cy+12} L{cx+EYE_RX-4} {cy+12}" stroke="{CREAM}" stroke-width="3" opacity=".5"/>')
    elif variant == 'kind':   # soft, encouraging (for mistakes)
        s = (f'<defs><clipPath id="{clip}"><ellipse cx="{cx}" cy="{cy}" rx="{EYE_RX}" ry="{EYE_RY}"/></clipPath></defs>'
             f'<ellipse cx="{cx}" cy="{cy}" rx="{EYE_RX}" ry="{EYE_RY}" fill="{WHITE}"/>'
             f'<g clip-path="url(#{clip})"><circle cx="{px}" cy="{py}" r="{PUPIL_R}" fill="{NAVY}"/>'
             f'<circle cx="{px+7}" cy="{py-8}" r="5.6" fill="{WHITE}"/>'
             f'<ellipse cx="{cx}" cy="{cy+ EYE_RY + 14}" rx="{EYE_RX+10}" ry="{EYE_RY-6}" fill="{NAVY}"/></g>')
    else:
        raise ValueError(variant)
    return g(id_, s, extra=f' data-variant="{variant}"')


def eyes(variant='open', look=(4, 6)):
    return g('eyes', eye(EYE_L, 'eye-left', variant, look) + eye(EYE_R, 'eye-right', variant, look))


def spectacles():
    (lx, ly), (rx, ry) = EYE_L, EYE_R
    s = (f'<circle cx="{lx}" cy="{ly}" r="{GLASS_R}" fill="none" stroke="{CORAL}" stroke-width="9"/>'
         f'<circle cx="{rx}" cy="{ry}" r="{GLASS_R}" fill="none" stroke="{CORAL}" stroke-width="9"/>'
         f'<path d="M248 222 Q256 212 264 222" fill="none" stroke="{CORAL}" stroke-width="7" stroke-linecap="round"/>'
         f'<path d="M{lx-GLASS_R} {ly-6} L{lx-GLASS_R-40} {ly-16}" stroke="{CORAL}" stroke-width="6" stroke-linecap="round"/>'
         f'<path d="M{rx+GLASS_R} {ry-6} L{rx+GLASS_R+40} {ry-16}" stroke="{CORAL}" stroke-width="6" stroke-linecap="round"/>'
         f'<path d="M{lx-28} {ly-30} Q{lx-14} {ly-40} {lx} {ly-40}" fill="none" stroke="{WHITE}" stroke-width="4" stroke-linecap="round" opacity=".35"/>'
         f'<path d="M{rx-28} {ry-30} Q{rx-14} {ry-40} {rx} {ry-40}" fill="none" stroke="{WHITE}" stroke-width="4" stroke-linecap="round" opacity=".35"/>')
    return g('spectacles', s)


def beak(open_=0.0):
    """open_ 0..1"""
    dy = 18 * open_
    lower = g('beak-lower', f'<path d="M234 292 L278 292 L256 {330}" fill="{GOLD_DARK}"/>', f'translate(0 {dy:.1f})')
    mouth = f'<path id="mouth" d="M236 288 L276 288 L256 {322 + dy:.1f} Z" fill="{MOUTH}"/>' if open_ > 0 else ''
    upper = g('beak-upper', f'<path d="M226 284 Q256 264 286 284 L256 322 Z" fill="{GOLD}"/>'
                            f'<path d="M240 280 Q256 272 272 280" fill="none" stroke="{WHITE}" stroke-width="3" stroke-linecap="round" opacity=".5"/>')
    return g('beak', mouth + lower + upper)


def face(variant='open', look=(4, 6), beak_open=0.0, tilt=0):
    return g('face', eyes(variant, look) + spectacles() + beak(beak_open), f'rotate({tilt} {FACE_PIVOT[0]} {FACE_PIVOT[1]})')


WING_PATH = 'M134 248 C96 266 76 330 90 392 C94 406 108 406 116 396 C138 362 150 312 152 264 C150 254 142 246 134 248 Z'
WING_LINES = f'<path d="M104 366 L128 334 M112 384 L136 350" stroke="{BELLY}" stroke-width="4" stroke-linecap="round" opacity=".7"/>'


def wing_left(angle=0, holding=''):
    inner = f'<path d="{WING_PATH}" fill="{WING}"/>{WING_LINES}{holding}'
    return g('wing-left', inner, f'rotate({angle} {WING_PIVOT_L[0]} {WING_PIVOT_L[1]})')


def wing_right(angle=0, holding=''):
    inner = f'<path d="{WING_PATH}" fill="{WING}"/>{WING_LINES}{holding}'
    rot = g('wing-right-rotate', inner, f'rotate({angle} {WING_PIVOT_L[0]} {WING_PIVOT_L[1]})')
    return g('wing-right', rot, 'translate(512 0) scale(-1 1)')


# ---------- props ----------
def book():
    return g('prop-book',
             f'<path d="M168 322 L256 340 L344 322 L344 410 L256 428 L168 410 Z" fill="{BLUE}"/>'
             f'<path d="M178 316 L256 332 L334 316 L334 400 L256 416 L178 400 Z" fill="{CREAM}"/>'
             f'<path d="M256 332 L256 416" stroke="#D8CDB8" stroke-width="3"/>'
             + ''.join(f'<path d="M{x1} {y} L{x2} {y + d}" stroke="#C9BDA6" stroke-width="3" stroke-linecap="round"/>'
                       for x1, x2, y, d in ((192, 244, 340, 10), (192, 244, 356, 10), (192, 236, 372, 9),
                                            (268, 320, 350, -10), (268, 320, 366, -10), (268, 312, 382, -9)))
             + f'<path d="M206 392 q6 -5 12 0 t12 0" fill="none" stroke="{PEN}" stroke-width="3" stroke-linecap="round"/>')


def quill():
    # held at the wing tip (wing-local coordinates, near 92,392)
    return g('prop-quill',
             f'<path d="M96 396 C86 350 92 306 112 272 C118 312 114 356 100 398 Z" fill="{PEN}" transform="rotate(-30 98 396)"/>'
             f'<path d="M98 398 C96 360 102 318 112 276" stroke="{CREAM}" stroke-width="2" fill="none" transform="rotate(-30 98 396)"/>')


def sparkles(t=0.0):
    def star(x, y, s, c):
        return (f'<path d="M0 -1 Q0.18 -0.18 1 0 Q0.18 0.18 0 1 Q-0.18 0.18 -1 0 Q-0.18 -0.18 0 -1 Z" fill="{c}" '
                f'transform="translate({x} {y}) scale({s:.1f})"/>')
    k = lambda ph: 0.6 + 0.4 * math.sin(2 * math.pi * (t + ph))
    return g('prop-sparkles', star(80, 150, 22 * k(0), GOLD) + star(440, 130, 18 * k(.33), CORAL)
             + star(430, 250, 12 * k(.66), GOLD) + star(70, 260, 13 * k(.5), CORAL))


def zzz(t=0.0):
    out = ''
    for i, (x, y, s) in enumerate(((360, 150, 28), (392, 112, 36), (430, 66, 44))):
        ph = (t + i / 3) % 1
        op = math.sin(math.pi * ph)
        out += f'<text x="{x}" y="{y - 14*ph:.1f}" font-family="Georgia, serif" font-weight="700" font-size="{s}" fill="{BLUE}" opacity="{op:.2f}">z</text>'
    return g('prop-zzz', out)


def thought_dots(t=0.0):
    out = ''
    for i, (x, y, r) in enumerate(((370, 150, 8), (398, 118, 11), (432, 80, 15))):
        op = 1 if (t * 4) % 4 > i else 0.15
        out += f'<circle cx="{x}" cy="{y}" r="{r}" fill="{BLUE}" opacity="{op}"/>'
    return g('prop-thought', out)


# ---------- assembly ----------
def corvo(state=None, size=512, bg=None):
    s = dict(bob=0, squash=1.0, tuft=0, wl=0, wr=0, eyes='open', look=(4, 6), beak=0.0, tilt=0,
             lift_l=0, lift_r=0, props_back='', props_front='', hold_r='', hold_l='', shadow=1.0)
    if state:
        s.update(state)
    sx = 1 / math.sqrt(s['squash'])
    char = (tuft(s['tuft']) + feet(s['lift_l'], s['lift_r']) + body() + face(s['eyes'], s['look'], s['beak'], s['tilt'])
            + s['props_back'] + wing_left(s['wl'], s['hold_l']) + wing_right(s['wr'], s['hold_r']) + s['props_front'])
    px, py = BODY_PIVOT
    tf = f'translate(0 {s["bob"]:.2f}) translate({px} {py}) scale({sx:.4f} {s["squash"]:.4f}) translate({-px} {-py})'
    bgr = f'<rect width="512" height="512" fill="{bg}"/>' if bg else ''
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="{size}" height="{size}" role="img" aria-label="Corvo, the Scrivo crow">'
            f'{bgr}{shadow(s["shadow"])}{g("corvo", char, tf)}</svg>')


POSES = {
    'idle': {},
    'wave': dict(wr=150, eyes='happy', tuft=6),
    'celebrate': dict(wl=150, wr=150, eyes='happy', beak=1.0, tuft=-6, bob=-18, shadow=.8),
    'thinking': dict(wl=-50, eyes='open', look=(9, -9), tilt=-5, tuft=-8),
    'pointing': dict(wr=46, eyes='open', look=(12, 2), hold_r=''),
    'writing': dict(wr=40, hold_r='QUILL', eyes='open', look=(8, 10)),
    'reading': dict(wl=-28, wr=-28, eyes='open', look=(0, 12), tilt=0),
    'encouraging': dict(wr=34, eyes='kind', look=(2, 4), tilt=4),
    'surprised': dict(wl=40, wr=40, eyes='surprised', beak=0.7, tuft=0, bob=-6),
    'sleeping': dict(eyes='closed', tilt=8, tuft=12),
}


def pose_state(name, t=0.0):
    st = dict(POSES[name])
    if st.get('hold_r') == 'QUILL':
        st['hold_r'] = quill()
    if name == 'reading':
        st['props_back'] = book()
    if name == 'celebrate':
        st['props_front'] = sparkles(t)
    if name == 'sleeping':
        st['props_front'] = zzz(t)
    if name == 'thinking':
        st['props_front'] = thought_dots(1)
    return st
