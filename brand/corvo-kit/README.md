# Corvo: Scrivo's crow, animation kit

Corvo is Scrivo's mascot: a wise, friendly crow with coral reading glasses. ("Corvo" is Italian for crow and rhymes with Scrivo.)
This kit has everything you need to animate him: separate layers with pivot points, expressions, poses, preview animations and a ready-to-use web version.

---

## 1. What's in the kit

```
corvo-kit/
├── README.md                     ← this guide
├── previews/
│   └── corvo-character-sheet.png ← all poses, expressions and colours on one page
├── rig/
│   └── corvo-rig.svg             ← the full character; every part is a named <g> with data-pivot
├── parts/
│   ├── svg/                      ← every body part on its own 512×512 artboard (they line up exactly)
│   └── png/                      ← the same parts as 1024×1024 transparent PNGs
├── expressions/
│   ├── svg/  png/                ← replacement eye sets + beak open/closed
├── poses/
│   ├── svg/  png/                ← 10 finished poses (1024 px PNG, transparent)
├── avatar/
│   ├── corvo-avatar.svg (+ 512/256/128/64 px PNG)   ← round chat avatar
│   └── corvo-app-icon.svg (+ 1024/512/192/180 px PNG) ← app icon
├── animations/                   ← preview loops as GIF and MP4 (24 fps)
│   idle · wave · talking · thinking · celebrate · sleeping
├── web/
│   ├── corvo-animated.html       ← open in a browser: live demo with state buttons
│   ├── corvo-inline.svg          ← the animatable SVG to paste into the site
│   └── corvo.css                 ← all the animation CSS
└── source/                       ← Python that generates everything (edit, re-run, get new poses)
```

---

## 2. Personality

| Corvo is… | Corvo is never… |
| --- | --- |
| Wise, patient, encouraging | Mocking, laughing at mistakes |
| A teacher who loves books | Childish or silly |
| Curious, a little playful | Loud, hyperactive |
| Calm when you make mistakes | Disappointed or angry |

**Signature details** (always keep them): the coral round spectacles, the three-feather tuft, the gold beak and feet, the chevron feather marks on the belly.

---

## 3. Colours

| Part | Hex |
| --- | --- |
| Body | `#1E2A3B` |
| Wings, tuft | `#131B28` |
| Belly | `#2E3D55` (marks `#3E5170`) |
| Beak, feet | `#F2C76E` (shade `#D9A84E`) |
| Spectacles | `#FF8F75` |
| Quill prop | `#C23B22` |
| Book / accents | `#2346A8` (Scrivo blue) |
| Eyes | `#FFFFFF` |

---

## 4. Layers and pivot points (for rigging)

All parts share the **same 512×512 artboard**. Import them on top of each other at position 0,0 and they line up perfectly. Pivots are in artboard pixels (x, y); set each layer's **anchor point / origin** there before animating.

Layer order, back to front:

| # | File (`parts/svg/`) | Pivot | What to animate |
| --- | --- | --- | --- |
| 01 | `01-shadow` | 256, 472 | Scale smaller when Corvo jumps |
| 02 | `02-tuft` | 256, 118 | Sway ±4–8° |
| 03 | `03-foot-left` | 222, 452 | Small lift when walking or tapping |
| 04 | `04-foot-right` | 290, 452 | |
| 05 | `05-body` (incl. belly) | 256, 460 | Breathe (scale ~1.2%), bob, squash and stretch |
| 06–07 | `eye-white-left/right` | 206, 232 / 306, 232 | |
| 08–09 | `pupil-left/right` | same as eyes | Move up to ±12 px to look around |
| 10–11 | `eyelid-left/right` | 206, 190 / 306, 190 (top of eye) | Scale Y 0 → 100 % to blink (mask it with the eye white) |
| 12 | `12-spectacles` | 256, 232 | Follows the face |
| 13 | `13-mouth` | 256, 290 | Show only when the beak opens |
| 14 | `14-beak-lower` | 256, 292 | Move down 0–18 px to talk |
| 15 | `15-beak-upper` | 256, 290 | |
| 16 | `16-wing-left` | 124, 262 | Rotate: + = outward/up, − = across the belly |
| 17 | `17-wing-right` | 388, 262 | Mirror of the left wing |
| — | `prop-book`, `prop-quill-in-right-wing`, `prop-sparkles`, `prop-zzz`, `prop-thought-dots` | — | Extra objects for poses |

**Face group:** eyes, pupils, eyelids, spectacles, mouth and beak together rotate around **256, 262** for head tilts (±5–8°).

**Useful wing angles** (rotation from rest): wave 124–160° · celebrate 120–162° · point at something 46° · hand on chin −50° · hold a book −28°.

**Expressions:** to change expression, swap the eye set (`expressions/svg/eyes-*.svg`): open · half · closed · happy · surprised · sleepy · kind · look-left · look-right · look-up · look-down. Beak: `beak-closed` / `beak-open`.

---

## 5. Where Corvo appears in Scrivo

| App moment | Pose / animation |
| --- | --- |
| Dashboard greeting, onboarding | **wave** |
| "Your teacher is reading…" (while marking) | **thinking** or **reading** |
| Showing a correction | **pointing**, then **encouraging** |
| Coach chat reply | **talking** |
| Writing prompt, empty page | **writing** |
| Word mastered, goal reached, "You fixed 4 of 5!" | **celebrate** |
| Streak rest day | **sleeping** |
| Something unexpected / error page | **surprised** |
| Idle on any page | **idle** (breathing + blink every ~4 s) |

Keep him small and calm in the writing area so he never distracts from the learner's text. The bigger, livelier animations belong in moments of success.

---

## 6. How to animate him

### A. On the website (fastest, no animation software)
`web/` already contains a working animated Corvo (SVG + CSS, no libraries). Open `web/corvo-animated.html` in a browser to try the states. To change state in code:

```js
document.querySelector('.corvo').setAttribute('data-state', 'celebrate');
// idle | wave | talking | thinking | pointing | celebrate | sleeping
```

It respects "reduce motion" settings (animations switch off).

### B. Rive (recommended for interactive app animations)
Import the SVGs from `parts/svg/` (or the whole `rig/corvo-rig.svg`). Set each part's origin to the pivots in section 4, then build a state machine with the same states as the web version.

### C. Figma → Lottie
Place the part SVGs as layers in a 512×512 frame, animate with a Lottie plugin, and export Lottie JSON for web and mobile.

### D. After Effects
Open the part SVGs in Illustrator, copy them onto separate layers of one 512×512 document, save as `.ai`, then import into After Effects as a **Composition (retain layer sizes)**. Move each anchor point to the pivot in section 4.

### Animation timing used in the previews
- Breathing: 2.4 s loop, up 5 px.
- Blink: every ~4 s, about 4 frames at 24 fps (half, closed, closed, half).
- Wave: 0.55 s per swing.
- Celebrate jump: 0.7 s, up 46 px, with squash on landing.
- Talk: beak opens and closes every 0.22 s.

---

## 7. Prompt for Claude Code

Put the `corvo-kit` folder in your project, then paste:

```
Read corvo-kit/README.md. Add Corvo, our mascot, to the Scrivo front end:
1. Create a reusable Corvo component from corvo-kit/web/corvo-inline.svg and corvo-kit/web/corvo.css (keep the class names; scope the CSS if needed). It takes a `state` prop: idle | wave | talking | thinking | pointing | celebrate | sleeping, and a `size` prop.
2. Use it in the places listed in section 5 of the README (dashboard greeting, marking screen, corrections, coach chat, mastered word, rest day).
3. Use corvo-kit/avatar/corvo-avatar.svg as the coach chat avatar.
4. Keep animations off when the user prefers reduced motion, and give the SVG an accessible label.
Show me your plan first, then implement.
```

---

## 8. Making new poses

`source/corvo.py` draws Corvo from code. Add a new entry to `POSES` (wing angles, eye set, look direction, beak open, head tilt) and run `python3 source/export.py` to regenerate all files (needs `rsvg-convert`).
