import os, subprocess, shutil
import corvo as C

K = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
for d in ['rig', 'parts/svg', 'parts/png', 'expressions/svg', 'expressions/png', 'poses/svg', 'poses/png', 'avatar', 'previews', 'animations', 'web']:
    os.makedirs(f'{K}/{d}', exist_ok=True)


def wrap(inner, label, vb='0 0 512 512', w=512, h=512, bg=None):
    bgr = f'<rect x="-1000" y="-1000" width="3000" height="3000" fill="{bg}"/>' if bg else ''
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" width="{w}" height="{h}" role="img" aria-label="{label}">'
            f'<title>{label}</title>{bgr}{inner}</svg>')


def save(path, svg, png_w=1024):
    open(path, 'w').write(svg)
    if png_w:
        png = path.replace('/svg/', '/png/').replace('.svg', '.png')
        subprocess.run(['rsvg-convert', '-w', str(png_w), path, '-o', png], check=True)


# ---------- 1. master rig ----------
open(f'{K}/rig/corvo-rig.svg', 'w').write(C.corvo(size=512))

# ---------- 2. parts (each on the shared 512 artboard, so they line up) ----------
(lx, ly), (rx, ry) = C.EYE_L, C.EYE_R


def eye_white(cx, cy, id_):
    return C.g(id_, f'<ellipse cx="{cx}" cy="{cy}" rx="{C.EYE_RX}" ry="{C.EYE_RY}" fill="{C.WHITE}"/>')


def pupil(cx, cy, id_):
    px, py = cx + 4, cy + 6
    return C.g(id_, f'<circle cx="{px}" cy="{py}" r="{C.PUPIL_R}" fill="{C.NAVY}"/>'
                    f'<circle cx="{px + 7.1:.1f}" cy="{py - 8.2:.1f}" r="5.6" fill="{C.WHITE}"/>')


def eyelid(cx, cy, id_):
    # a body-coloured lid shaped like the eye; animate scaleY from the top (origin = top of eye) for blinks
    return C.g(id_, f'<ellipse cx="{cx}" cy="{cy}" rx="{C.EYE_RX + 2}" ry="{C.EYE_RY + 2}" fill="{C.NAVY}"/>',
               extra=f' data-origin="{cx} {cy - C.EYE_RY}"')


parts = {
    '01-shadow': C.shadow(),
    '02-tuft': C.tuft(),
    '03-foot-left': C.foot(222, 'foot-left'),
    '04-foot-right': C.foot(290, 'foot-right'),
    '05-body': C.body(),
    '06-eye-white-left': eye_white(lx, ly, 'eye-white-left'),
    '07-eye-white-right': eye_white(rx, ry, 'eye-white-right'),
    '08-pupil-left': pupil(lx, ly, 'pupil-left'),
    '09-pupil-right': pupil(rx, ry, 'pupil-right'),
    '10-eyelid-left': eyelid(lx, ly, 'eyelid-left'),
    '11-eyelid-right': eyelid(rx, ry, 'eyelid-right'),
    '12-spectacles': C.spectacles(),
    '13-mouth': f'<path id="mouth" d="M236 288 L276 288 L256 340 Z" fill="{C.MOUTH}"/>',
    '14-beak-lower': C.g('beak-lower', f'<path d="M234 292 L278 292 L256 330" fill="{C.GOLD_DARK}"/>'),
    '15-beak-upper': C.g('beak-upper', f'<path d="M226 284 Q256 264 286 284 L256 322 Z" fill="{C.GOLD}"/>'
                                       f'<path d="M240 280 Q256 272 272 280" fill="none" stroke="{C.WHITE}" stroke-width="3" stroke-linecap="round" opacity=".5"/>'),
    '16-wing-left': C.wing_left(),
    '17-wing-right': C.wing_right(),
    'prop-book': C.book(),
    'prop-quill-in-right-wing': C.wing_right(40, C.quill()),
    'prop-sparkles': C.sparkles(.25),
    'prop-zzz': C.zzz(.5),
    'prop-thought-dots': C.thought_dots(1),
}
for name, inner in parts.items():
    save(f'{K}/parts/svg/{name}.svg', wrap(inner, f'Corvo part: {name}'))

# ---------- 3. expressions (replacement eye sets + beak) ----------
for v in ['open', 'half', 'closed', 'happy', 'surprised', 'sleepy', 'kind']:
    save(f'{K}/expressions/svg/eyes-{v}.svg', wrap(C.eyes(v), f'Corvo eyes: {v}'))
for name, look in {'look-left': (-12, 2), 'look-right': (12, 2), 'look-up': (4, -12), 'look-down': (2, 14)}.items():
    save(f'{K}/expressions/svg/eyes-{name}.svg', wrap(C.eyes('open', look), f'Corvo eyes: {name}'))
save(f'{K}/expressions/svg/beak-closed.svg', wrap(C.beak(0), 'Corvo beak closed'))
save(f'{K}/expressions/svg/beak-open.svg', wrap(C.beak(1), 'Corvo beak open'))

# face sheet (full character with each expression) for the README preview
# ---------- 4. poses ----------
for n in C.POSES:
    save(f'{K}/poses/svg/corvo-{n}.svg', C.corvo(C.pose_state(n, .25)), png_w=1024)

# ---------- 5. avatar / icon ----------
face_crop = C.corvo().replace('viewBox="0 0 512 512" width="512" height="512"', 'viewBox="96 76 320 320" width="320" height="320"')
inner = face_crop[face_crop.index('>') + 1: face_crop.rindex('</svg>')]
avatar = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400" role="img" aria-label="Corvo avatar">'
          f'<defs><clipPath id="av"><circle cx="200" cy="200" r="190"/></clipPath></defs>'
          f'<circle cx="200" cy="200" r="194" fill="{C.CREAM}" stroke="{C.BLUE}" stroke-width="10"/>'
          f'<g clip-path="url(#av)"><g transform="translate(-56 -30)">{inner}</g></g></svg>')
open(f'{K}/avatar/corvo-avatar.svg', 'w').write(avatar)
for s in (512, 256, 128, 64):
    subprocess.run(['rsvg-convert', '-w', str(s), f'{K}/avatar/corvo-avatar.svg', '-o', f'{K}/avatar/corvo-avatar-{s}.png'], check=True)
icon = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512" role="img" aria-label="Scrivo app icon with Corvo">'
        f'<defs><clipPath id="ic"><rect width="512" height="512" rx="112"/></clipPath></defs>'
        f'<rect width="512" height="512" rx="112" fill="{C.BLUE}"/>'
        f'<g clip-path="url(#ic)"><g transform="translate(-77 10) scale(1.3)">{inner}</g></g></svg>')
open(f'{K}/avatar/corvo-app-icon.svg', 'w').write(icon)
for s in (1024, 512, 192, 180):
    subprocess.run(['rsvg-convert', '-w', str(s), f'{K}/avatar/corvo-app-icon.svg', '-o', f'{K}/avatar/corvo-app-icon-{s}.png'], check=True)
print('ok')
