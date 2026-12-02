import os
"""Render GIF + MP4 previews of Corvo's core animations."""
import math, os, subprocess, tempfile, shutil
from PIL import Image
import corvo as C

K = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'animations'))
FPS = 24
SIZE = 400
BG = '#FBF8F1'


def ease(x):
    return 0.5 - 0.5 * math.cos(math.pi * x)


def blink(f, at, eyes='open'):
    d = f - at
    return {0: 'half', 1: 'closed', 2: 'closed', 3: 'half'}.get(d, eyes)


def idle(f, n):
    t = f / n
    return dict(bob=-5 * ease(abs(math.sin(math.pi * t))), squash=1 + 0.012 * math.sin(2 * math.pi * t),
                tuft=4 * math.sin(2 * math.pi * t), eyes=blink(f, 30), wl=3 * math.sin(2 * math.pi * t), wr=-3 * math.sin(2 * math.pi * t))


def wave(f, n):
    t = f / n
    return dict(wr=142 + 20 * math.sin(4 * math.pi * t), eyes='happy', tuft=5 * math.sin(4 * math.pi * t),
                bob=-3 * abs(math.sin(2 * math.pi * t)), tilt=3 * math.sin(2 * math.pi * t))


def celebrate(f, n):
    t = f / n
    air = math.sin(math.pi * t)
    land = max(0.0, math.cos(math.pi * t)) ** 10
    return dict(bob=-46 * air, squash=1 + 0.05 * air - 0.08 * land, shadow=1 - 0.35 * air,
                wl=140 + 22 * math.sin(4 * math.pi * t), wr=140 + 22 * math.sin(4 * math.pi * t + math.pi),
                eyes='happy', beak=1.0, tuft=-8 * air, props_front=C.sparkles(t))


def thinking(f, n):
    t = f / n
    return dict(wl=-50, look=(9, -9), tilt=-5 + 2 * math.sin(2 * math.pi * t), tuft=-6,
                eyes=blink(f, 36), props_front=C.thought_dots(t), bob=-2 * math.sin(2 * math.pi * t))


def talking(f, n):
    t = f / n
    return dict(beak=abs(math.sin(6 * math.pi * t)) * (0.4 + 0.6 * abs(math.sin(math.pi * t))),
                wr=30 + 18 * math.sin(2 * math.pi * t), tilt=2 * math.sin(2 * math.pi * t),
                eyes=blink(f, 40), bob=-2 * abs(math.sin(2 * math.pi * t)))


def sleeping(f, n):
    t = f / n
    return dict(eyes='closed', tilt=8, tuft=12, squash=1 + 0.025 * math.sin(2 * math.pi * t),
                bob=-2 * math.sin(2 * math.pi * t), props_front=C.zzz(t))


ANIMS = {'idle': (idle, 48), 'wave': (wave, 36), 'celebrate': (celebrate, 30),
         'thinking': (thinking, 48), 'talking': (talking, 48), 'sleeping': (sleeping, 72)}

os.makedirs(K, exist_ok=True)
for name, (fn, n) in ANIMS.items():
    tmp = tempfile.mkdtemp()
    frames = []
    for f in range(n):
        svg = C.corvo(fn(f, n), size=SIZE, bg=BG)
        p = f'{tmp}/{f:03d}.svg'
        open(p, 'w').write(svg)
        subprocess.run(['rsvg-convert', '-w', str(SIZE), p, '-o', p[:-4] + '.png'], check=True)
        frames.append(Image.open(p[:-4] + '.png').convert('RGB'))
    pal = [fr.quantize(colors=64, method=Image.Quantize.MEDIANCUT) for fr in frames]
    pal[0].save(f'{K}/corvo-{name}.gif', save_all=True, append_images=pal[1:], duration=int(1000 / FPS), loop=0, optimize=True)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(FPS), '-i', f'{tmp}/%03d.png',
                    '-vf', 'loop=2:{}:0'.format(n), '-c:v', 'libx264', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-crf', '20',
                    f'{K}/corvo-{name}.mp4'], check=True)
    shutil.rmtree(tmp)
    print(name, n)
