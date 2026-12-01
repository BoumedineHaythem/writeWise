# Scrivo — Brand Identity & UI/UX Guide

> **For Claude Code:** This file is the single source of truth for Scrivo's look, voice and user experience. It replaces the old "WriteWise" brand. When updating the front end:
> 1. First explore the codebase and report how styles are organised today (CSS files, Tailwind, CSS-in-JS, component library) and every place the name "WriteWise"/"Writewise" appears. Do not change anything until you have shown a plan.
> 2. Add the design tokens from **Section 9** in the way that fits the existing setup (CSS variables first; map them into Tailwind/theme config if one exists).
> 3. Update shared components (Section 6) before individual screens (Section 7).
> 4. Never hard-code a colour, font or spacing value in a component — always use a token.
> 5. Keep all existing features and data working. This is a visual and UX update, not a rewrite.
> 6. Check every screen on desktop (1280px) and phone (375px), in light and dark mode, and run the accessibility checks in **Section 8**.

---

## 1. Brand essence

**Name:** Scrivo (always written "Scrivo" — capital S, no accent, never "SCRIVO" in running text, never "Scrivo app").
**Meaning:** Italian for "I write". It puts the learner at the centre: *you* write, Scrivo helps.

**One-line promise:** Your own writing teacher — you write, we mark it like a teacher, you get better.

**What makes Scrivo different:** it never writes for you. It marks your page like a teacher's pen, explains each rule, asks you to fix your own mistakes, and turns them into practice.

**Brand concept: "the teacher's pen on exercise paper".**
Everything visual comes from two objects every learner knows:
- **Exercise paper** — warm off-white page, faint ruled lines, a margin line. Calm, familiar, low-pressure.
- **The teacher's pen** — a warm vermilion ink, handwritten corrections, wavy underlines. Human, caring, precise — not a cold red "X".

**Personality:** encouraging · clear · honest · patient · a little playful.
**Not:** childish · punishing · robotic · corporate · "AI magic".

---

## 2. Voice & tone

Scrivo speaks like a kind, experienced teacher talking to an adult learner whose English is still growing.

| Do | Don't |
| --- | --- |
| Short sentences (aim for under 15 words) | Long, complex sentences |
| Common words (B1 level) | Idioms, slang, jargon ("leverage", "unlock your potential") |
| Name one strength before one improvement | Lists of everything that is wrong |
| "Try…", "Next time…", "You fixed 4 of 5!" | "Wrong", "Error", "Failed", "Bad" |
| Explain *why* in one sentence | Grammar terms without explanation |
| Honest about the AI: "The coach can make mistakes." | "Perfect", "100% accurate", "AI-powered magic" |

**Microcopy examples**

| Place | Old / generic | Scrivo |
| --- | --- | --- |
| Feedback button | Get feedback | Mark my writing |
| Loading | Marking your writing… | Your teacher is reading… |
| Revise step | — | Fix what you can. Then compare. |
| Empty practice list | No words | Nothing to practise yet. Write something and your mistakes become your practice. |
| Streak broken | You lost your streak | Welcome back! Your words are still here. |
| Correction tooltip | Error: verb tense | Past tense: use **went** for something that happened last weekend. |
| Improved version locked | — | Try fixing your mistakes first. Then you can see the improved version. |
| Mastered word | Correct | Learned! You spelled it right on 3 different days. |

---

## 3. Logo

**Wordmark:** "scrivo" in lowercase, set in **Fraunces SemiBold (600)**, ink colour (`--color-text`). A single hand-drawn **wavy underline** in pen colour (`--color-pen`) runs under the word — the same squiggle used to mark mistakes, turned into a sign of care.

**App icon / favicon:** a rounded square in `--color-primary` with a white lowercase "s" (Fraunces 600) and a small pen-coloured squiggle under it.

**Logo files (in the `scrivo-logos/` folder — letters are already converted to shapes, so no font is needed):**

| File | Use |
| --- | --- |
| `scrivo-logo.svg` | Main logo on light backgrounds (header, landing page, emails) |
| `scrivo-logo-dark.svg` | Logo on dark backgrounds / dark mode |
| `scrivo-logo-mono-black.svg` | One-colour printing, documents |
| `scrivo-logo-mono-white.svg` | On photos or the brand blue |
| `scrivo-icon.svg` | App icon (rounded square, "s" + squiggle) |
| `scrivo-icon-maskable.svg` | Android/PWA icon (full-bleed square) |
| `favicon.svg`, `favicon.ico` | Browser tab (simplified "s", no squiggle so it stays sharp at 16px) |
| `png/` | PNG exports: `favicon-16/32/48`, `apple-touch-icon` (180), `scrivo-icon-180/192/512`, `scrivo-icon-maskable-192/512`, `scrivo-logo.png`, `scrivo-logo-dark.png` (1200px wide) |

**Header logo:** use `scrivo-logo.svg` at 28–32px height on desktop and 24px on mobile; swap to `scrivo-logo-dark.svg` when `data-theme="dark"`. Always include `alt="Scrivo"`.

**Install the icons (Claude Code: put the files in the public/static folder and add this to the HTML `<head>`):**

```html
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/manifest.webmanifest">
<meta name="theme-color" content="#2346A8">
```

```json
{
  "name": "Scrivo",
  "short_name": "Scrivo",
  "theme_color": "#2346A8",
  "background_color": "#FBF8F1",
  "display": "standalone",
  "icons": [
    { "src": "/scrivo-icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "/scrivo-icon-512.png", "sizes": "512x512", "type": "image/png" },
    { "src": "/scrivo-icon-maskable-192.png", "sizes": "192x192", "type": "image/png", "purpose": "maskable" },
    { "src": "/scrivo-icon-maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable" }
  ]
}
```

**Rules:** minimum width 96px · clear space = height of the "s" on all sides · on dark backgrounds use `--color-text` (dark mode) and `--color-pen` (dark mode) · never stretch, rotate, add shadows or change the squiggle colour.

---

## 4. Colour

All text colours below pass **WCAG AA (≥ 4.5:1)** against both the page and surface backgrounds, in light and dark mode (checked).

### 4.1 Core palette

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `--color-bg` | `#FBF8F1` | `#14181F` | Page background ("paper") |
| `--color-surface` | `#FFFFFF` | `#1C222B` | Cards, panels, the writing page |
| `--color-text` | `#1E2A3B` | `#EEF1F5` | Main text ("ink") |
| `--color-text-secondary` | `#4A5568` | `#A9B3C1` | Secondary text, labels |
| `--color-text-muted` | `#6B7280` | `#8A94A3` | Hints, placeholders, timestamps |
| `--color-primary` | `#2346A8` | `#9DB4FF` | Brand blue: main buttons, links, focus |
| `--color-primary-hover` | `#1B3787` | `#B8C9FF` | Hover/pressed |
| `--color-on-primary` | `#FFFFFF` | `#14181F` | Text on primary buttons |
| `--color-pen` | `#C23B22` | `#FF8F75` | Teacher's pen: handwritten corrections, logo squiggle |
| `--color-success` | `#2E7D4F` | `#6FD39A` | Correct answers, mastered, "fixed" |
| `--color-warning` | `#8A5A00` | `#F2C162` | Gentle warnings |
| `--color-danger` | `#B3261E` | `#FF8A80` | Destructive actions only (delete) — never for learner mistakes |
| `--color-line` | `#E4DCCB` | `#2A323D` | Ruled lines, dividers (decorative) |
| `--color-margin` | `#F2B8AE` | `#5A2E2A` | The red margin line on the writing page (decorative) |
| `--color-primary-soft` | `#E8EDFA` | `#1F2A44` | Selected states, soft highlights |
| `--color-pen-soft` | `#FBE9E5` | `#3A2420` | Background of an active correction |

### 4.2 Mistake-type colours (marked page)

Each mistake type has a colour **and** a different underline style **and** a text label, so it never depends on colour alone (colour-blind safe).

| Type | Token | Light | Dark | Underline style | Label |
| --- | --- | --- | --- | --- | --- |
| Spelling | `--mark-spelling` | `#C23B22` | `#FF8F75` | wavy | Spelling |
| Grammar | `--mark-grammar` | `#6B3FA0` | `#C9A6FF` | wavy, thicker | Grammar |
| Word choice | `--mark-wordchoice` | `#0F7173` | `#5FD4CF` | dashed | Word choice |
| Punctuation | `--mark-punctuation` | `#A2520A` | `#F5A25C` | dotted | Punctuation |
| Style | `--mark-style` | `#4B5C78` | `#AEBBD4` | double | Style |

**Colour rules**
- Red/pen colour is for *help*, not for *blame*. Never use `--color-danger` on a learner's writing.
- One accent per screen: the primary button is the only strong blue block on a screen.
- Large coloured backgrounds use the `-soft` tokens; strong colours are for text, lines and small elements.

---

## 5. Typography

All fonts are free on Google Fonts.

| Role | Font | Why |
| --- | --- | --- |
| **Headings & logo** | **Fraunces** (600) | Warm, literary serif — feels like writing, not like a tech tool |
| **Interface text** | **Atkinson Hyperlegible** (400, 700) | Designed for maximum legibility; letters that are easy to confuse (I/l/1, O/0) are clearly different — important for language learners |
| **Learner's writing page** | **Literata** (400, 400 italic) | Comfortable long-reading serif; makes the learner's own text feel like real writing |
| **Teacher's corrections** | **Caveat** (600) | Handwriting style for corrections written above mistakes |

Fallbacks: Fraunces → Georgia, serif · Atkinson Hyperlegible → system-ui, sans-serif · Literata → Georgia, serif · Caveat → "Comic Neue", cursive.

### Type scale (rem, base 16px)

| Token | Size / line height | Font | Use |
| --- | --- | --- | --- |
| `--text-display` | 2.5rem / 1.15 | Fraunces 600 | Landing page hero only |
| `--text-h1` | 2rem / 1.2 | Fraunces 600 | Page titles |
| `--text-h2` | 1.5rem / 1.25 | Fraunces 600 | Section titles |
| `--text-h3` | 1.25rem / 1.3 | Atkinson 700 | Card titles |
| `--text-body` | 1rem / 1.6 | Atkinson 400 | All interface text |
| `--text-small` | 0.875rem / 1.5 | Atkinson 400 | Labels, meta |
| `--text-tiny` | 0.75rem / 1.4 | Atkinson 700, letter-spacing 0.04em, uppercase | Badges, overlines (use sparingly) |
| `--text-writing` | 1.125rem / 2rem | Literata 400 | Learner's text (line height matches ruled lines) |
| `--text-correction` | 1.25rem / 1 | Caveat 600 | Handwritten corrections |

**Rules:** minimum interface text 14px; body text 16px; never justify text; max line length 70 characters (`max-width: 68ch`) for reading text.

---

## 6. Layout, spacing & components

### 6.1 Foundations

- **Spacing scale (8px grid):** 4, 8, 12, 16, 24, 32, 48, 64 → tokens `--space-1` … `--space-8`.
- **Radius:** `--radius-sm` 6px (inputs, chips) · `--radius-md` 10px (buttons, cards) · `--radius-lg` 16px (writing page, modals) · `--radius-full` 999px (pills, avatars).
- **Shadows (light only; dark mode uses borders):** `--shadow-1: 0 1px 2px rgba(30,42,59,.06), 0 1px 3px rgba(30,42,59,.08)` (cards) · `--shadow-2: 0 4px 12px rgba(30,42,59,.10)` (popovers, writing page).
- **Content width:** app content max 1120px; reading/writing column max 720px.
- **Breakpoints:** 640 / 768 / 1024 / 1280px. Design mobile first.
- **Touch targets:** at least 44×44px.

### 6.2 Components

**Buttons**
- *Primary* — `--color-primary` background, `--color-on-primary` text, `--radius-md`, height 44px, padding 0 20px, Atkinson 700. One per screen.
- *Secondary* — transparent, 1.5px border `--color-primary`, text `--color-primary`.
- *Quiet* — text only, `--color-text-secondary`, underline on hover.
- *Disabled* — 40% opacity plus `cursor: not-allowed`, and a tooltip saying why ("Write at least 20 words first").
- Focus ring on all interactive elements: `outline: 3px solid var(--color-primary); outline-offset: 2px`. Never remove focus outlines.

**Cards** — `--color-surface`, `--radius-md`, `--shadow-1` (light) / 1px `--color-line` border (dark), padding `--space-5`.

**The writing page (signature component)**
- `--color-surface` sheet, `--radius-lg`, `--shadow-2`, max-width 720px.
- Faint ruled lines every 2rem (`--color-line`) aligned to `--text-writing` line height; a vertical margin line 56px from the left in `--color-margin`.
- Text in Literata. Placeholder: "Start writing here. Mistakes are welcome — they show us what to practise."
- Word meter and suggested words sit *above* the page, not inside it. Timer is **hidden by default** (toggle "Show timer") to reduce pressure.

**Correction mark (signature component)**
- Mistaken text gets the underline style and colour of its type (Section 4.2).
- The correction appears **above** the word in Caveat, `--color-pen`, slightly rotated (−2°) like real handwriting.
- Tap/click or keyboard focus opens a popover: type label (with icon) · the one-sentence rule · "Ask the coach about this" link · "I think this is wrong" link.
- Every mark is a focusable element with `aria-label="Spelling mistake: 'recieve'. Correct: 'receive'. Rule: i before e, except after c."`

**Score display** — shows as a small bar + number and is always placed *after* the written comments (see 7.3). Use `--color-primary` for bars; never red for low scores.

**Chips / badges** — `--radius-full`, `--text-small`, soft background (`-soft` tokens).

**Progress ring / streak** — a calm ring in `--color-primary`; streak count beside it. Includes a weekly "rest day" that does not break the streak.

**Toasts** — bottom-centre on mobile, bottom-right on desktop; auto-dismiss after 4s; never used for errors that need action.

### 6.3 Iconography & illustration

- Icons: rounded, 1.75px stroke, 24px grid (Lucide or Phosphor "regular" fit well). Same set everywhere.
- Illustrations: simple line drawings in ink with one pen-colour accent (a pen, a paper sheet, a tick). No 3D, no robots, no "AI sparkles".
- Mistake-type icons: Spelling = "Aa" · Grammar = puzzle piece · Word choice = swap arrows · Punctuation = comma/quote · Style = feather.

### 6.4 Motion

- Durations: 150ms (hover, press) · 250ms (popover, panel) · 400ms (page transitions). Easing `cubic-bezier(.2,.8,.2,1)`.
- Signature moment: when marking finishes, corrections are "written in" one by one (stagger 60ms, max 1.2s total).
- Respect `prefers-reduced-motion`: show everything instantly.

---

## 7. UX rules by screen (based on learning research)

These rules come from the Scrivo learning research review. Keep every existing feature, but follow these behaviours.

### 7.1 The learning loop (show it consistently)
`Plan → Write → Mark → Fix → Compare → Practise`
Show this as a small 6-step progress indicator at the top of the writing flow so learners always know where they are.

### 7.2 Dashboard
- First thing visible: **Today's prompt** card with one primary button "Start writing".
- Second: **"Due today"** — number of practice items due (spaced review), button "Practise (5 min)".
- Then: 7-day strip, weekly goal, recent writing. Streak is secondary, not the hero.
- The note about the weakest area is phrased positively: "Focus this week: past tense. You're improving (+12)."

### 7.3 Writing flow
1. **Plan (optional, 1 minute):** three small fields — Main idea · 2–3 points · How I'll finish. Skippable with "Skip planning".
2. **Write:** writing page (6.2). Suggested words tick when used. "Mark my writing" enabled at 20+ words.
3. **Mark:** the marked page shows the **top 3 corrections** highlighted first (recurring mistakes and mistakes in the learner's focus area). All others are behind "Show all corrections (12)".
   - For **spelling, punctuation and word choice**: show the mark and type, but **hide the correct form** until the learner tries ("Try to fix it" → input → then reveal).
   - For **grammar**: show the correction and the rule directly.
4. **Feedback panel order (important):**
   1. One real strength
   2. The one most useful thing to improve
   3. "Try this next time"
   4. Corrections list
   5. *Then* the four scores and the level (level shown as a trend over recent pieces, labelled "estimate").
5. **Fix:** the learner edits their own text with the marks visible. Show "You fixed 4 of 5" with `--color-success`.
6. **Compare:** only after the Fix step, unlock "Improved version", shown side by side with the learner's fixed version; differences highlighted.
7. **Practise:** button "Practise these words now (2 min)".

### 7.4 Practice
- One item per screen, large input, the learner's own sentence with the gap.
- After an answer: immediate result + the correct form + the rule (one sentence).
- Mastery = correct on **3 different days**. Show progress dots (●●○) on each word.
- Mix item types in one round (spelling, grammar sentences, saved vocabulary).
- Flashcards ask learners to **type** the word from its meaning (no "I know it" self-rating).

### 7.5 Progress
- Top: words written, pieces written, words mastered.
- Charts: one small line per area with clear labels and the change since the first piece. Use the primary colour; avoid red/green judgement colours.
- "Most common mistakes" list links to the matching course lesson.

### 7.6 Courses
- Course cards: title, level chip, number of lessons, time, progress bar.
- Lesson page sections in this order: Goal · Learn · Model (annotated) · Try it together · Write · Check · Remember.
- The "Write" step opens the normal writing page with the lesson's prompt and checklist.

### 7.7 Coach chat
- Label: "Ask your teacher". Placeholder: "Ask about a rule or a correction…"
- The coach gives hints and explanations; if asked to rewrite the text, it explains how instead.
- Always visible small note: "The coach can make mistakes."

### 7.8 Onboarding & sign-up
- 3 short screens: what Scrivo does (you write → we mark → you fix → you practise) · choose level and goal (school / work / exam / confidence) · first prompt.
- Ask age range at sign-up; under 15 → parental consent flow.
- Clear sentence at sign-up: "To mark your writing, your text is sent to Google's Gemini AI. Don't include personal information in your writing."

---

## 8. Accessibility checklist (must pass)

- [ ] All text meets WCAG AA contrast (tokens above already do — don't introduce new colours).
- [ ] Mistake types use colour **and** underline style **and** a text label.
- [ ] Every interactive element is reachable by keyboard, in a logical order, with a visible focus ring.
- [ ] Correction marks are focusable and have descriptive `aria-label`s; popovers close with Esc.
- [ ] Live regions (`aria-live="polite"`) announce "Marking complete: 5 corrections" and practice results.
- [ ] `prefers-reduced-motion` and `prefers-color-scheme` are respected; users can also switch theme manually.
- [ ] Text can be zoomed to 200% without breaking layout.
- [ ] Form fields have visible labels (not placeholder-only).
- [ ] `lang="en"` on the learner's writing and the interface.

---

## 9. Design tokens (copy into the project)

### 9.1 CSS variables

```css
@import url('https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:ital,wght@0,400;0,700;1,400&family=Caveat:wght@600&family=Fraunces:opsz,wght@9..144,600&family=Literata:ital,opsz,wght@0,7..72,400;1,7..72,400&display=swap');

:root {
  /* Colour — light */
  --color-bg: #FBF8F1;
  --color-surface: #FFFFFF;
  --color-text: #1E2A3B;
  --color-text-secondary: #4A5568;
  --color-text-muted: #6B7280;
  --color-primary: #2346A8;
  --color-primary-hover: #1B3787;
  --color-on-primary: #FFFFFF;
  --color-primary-soft: #E8EDFA;
  --color-pen: #C23B22;
  --color-pen-soft: #FBE9E5;
  --color-success: #2E7D4F;
  --color-warning: #8A5A00;
  --color-danger: #B3261E;
  --color-line: #E4DCCB;
  --color-margin: #F2B8AE;

  --mark-spelling: #C23B22;
  --mark-grammar: #6B3FA0;
  --mark-wordchoice: #0F7173;
  --mark-punctuation: #A2520A;
  --mark-style: #4B5C78;

  /* Type */
  --font-heading: 'Fraunces', Georgia, serif;
  --font-ui: 'Atkinson Hyperlegible', system-ui, sans-serif;
  --font-writing: 'Literata', Georgia, serif;
  --font-hand: 'Caveat', 'Comic Neue', cursive;

  --text-display: 2.5rem;  --lh-display: 1.15;
  --text-h1: 2rem;         --lh-h1: 1.2;
  --text-h2: 1.5rem;       --lh-h2: 1.25;
  --text-h3: 1.25rem;      --lh-h3: 1.3;
  --text-body: 1rem;       --lh-body: 1.6;
  --text-small: 0.875rem;  --lh-small: 1.5;
  --text-tiny: 0.75rem;    --lh-tiny: 1.4;
  --text-writing: 1.125rem; --lh-writing: 2rem;
  --text-correction: 1.25rem;

  /* Space, radius, shadow */
  --space-1: 4px;  --space-2: 8px;  --space-3: 12px; --space-4: 16px;
  --space-5: 24px; --space-6: 32px; --space-7: 48px; --space-8: 64px;
  --radius-sm: 6px; --radius-md: 10px; --radius-lg: 16px; --radius-full: 999px;
  --shadow-1: 0 1px 2px rgba(30,42,59,.06), 0 1px 3px rgba(30,42,59,.08);
  --shadow-2: 0 4px 12px rgba(30,42,59,.10);

  /* Motion */
  --ease: cubic-bezier(.2,.8,.2,1);
  --dur-fast: 150ms; --dur-med: 250ms; --dur-slow: 400ms;
}

[data-theme='dark'] {
  --color-bg: #14181F;
  --color-surface: #1C222B;
  --color-text: #EEF1F5;
  --color-text-secondary: #A9B3C1;
  --color-text-muted: #8A94A3;
  --color-primary: #9DB4FF;
  --color-primary-hover: #B8C9FF;
  --color-on-primary: #14181F;
  --color-primary-soft: #1F2A44;
  --color-pen: #FF8F75;
  --color-pen-soft: #3A2420;
  --color-success: #6FD39A;
  --color-warning: #F2C162;
  --color-danger: #FF8A80;
  --color-line: #2A323D;
  --color-margin: #5A2E2A;

  --mark-spelling: #FF8F75;
  --mark-grammar: #C9A6FF;
  --mark-wordchoice: #5FD4CF;
  --mark-punctuation: #F5A25C;
  --mark-style: #AEBBD4;

  --shadow-1: none;
  --shadow-2: none;
}

@media (prefers-color-scheme: dark) {
  :root:not([data-theme='light']) { /* apply the same values as [data-theme='dark'] */ }
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
}

/* Correction marks */
.mark { text-decoration-line: underline; text-underline-offset: 4px; text-decoration-thickness: 2px; cursor: pointer; border-radius: 2px; }
.mark:focus-visible { outline: 3px solid var(--color-primary); outline-offset: 2px; }
.mark--spelling    { text-decoration-style: wavy;   text-decoration-color: var(--mark-spelling); }
.mark--grammar     { text-decoration-style: wavy;   text-decoration-color: var(--mark-grammar); text-decoration-thickness: 3px; }
.mark--wordchoice  { text-decoration-style: dashed; text-decoration-color: var(--mark-wordchoice); }
.mark--punctuation { text-decoration-style: dotted; text-decoration-color: var(--mark-punctuation); text-decoration-thickness: 3px; }
.mark--style       { text-decoration-style: double; text-decoration-color: var(--mark-style); }
.mark.is-active    { background: var(--color-pen-soft); }
.correction-hand   { font-family: var(--font-hand); font-size: var(--text-correction); color: var(--color-pen); transform: rotate(-2deg); display: inline-block; }

/* Writing page */
.writing-page {
  background-color: var(--color-surface);
  background-image:
    linear-gradient(to right, transparent 55px, var(--color-margin) 55px, var(--color-margin) 57px, transparent 57px),
    repeating-linear-gradient(to bottom, transparent 0, transparent calc(var(--lh-writing) - 1px), var(--color-line) calc(var(--lh-writing) - 1px), var(--color-line) var(--lh-writing));
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-2);
  padding: var(--lh-writing) var(--space-6) var(--lh-writing) 72px;
  font-family: var(--font-writing);
  font-size: var(--text-writing);
  line-height: var(--lh-writing);
  color: var(--color-text);
  max-width: 720px;
}
```

### 9.2 Tailwind (only if the project uses Tailwind)

```js
// tailwind.config.js — extend, don't replace
theme: {
  extend: {
    colors: {
      bg: 'var(--color-bg)', surface: 'var(--color-surface)',
      ink: { DEFAULT: 'var(--color-text)', secondary: 'var(--color-text-secondary)', muted: 'var(--color-text-muted)' },
      primary: { DEFAULT: 'var(--color-primary)', hover: 'var(--color-primary-hover)', soft: 'var(--color-primary-soft)', on: 'var(--color-on-primary)' },
      pen: { DEFAULT: 'var(--color-pen)', soft: 'var(--color-pen-soft)' },
      success: 'var(--color-success)', warning: 'var(--color-warning)', danger: 'var(--color-danger)',
      line: 'var(--color-line)', margin: 'var(--color-margin)',
      mark: { spelling: 'var(--mark-spelling)', grammar: 'var(--mark-grammar)', wordchoice: 'var(--mark-wordchoice)', punctuation: 'var(--mark-punctuation)', style: 'var(--mark-style)' },
    },
    fontFamily: {
      heading: ['Fraunces', 'Georgia', 'serif'],
      ui: ['"Atkinson Hyperlegible"', 'system-ui', 'sans-serif'],
      writing: ['Literata', 'Georgia', 'serif'],
      hand: ['Caveat', '"Comic Neue"', 'cursive'],
    },
    borderRadius: { sm: '6px', md: '10px', lg: '16px' },
    boxShadow: { 1: 'var(--shadow-1)', 2: 'var(--shadow-2)' },
  },
},
darkMode: ['selector', '[data-theme="dark"]'],
```

---

## 10. Rename checklist (WriteWise → Scrivo)

- [ ] Replace every visible "WriteWise"/"Writewise" with "Scrivo" (UI text, page titles, meta tags, emails, error messages, legal pages).
- [ ] Update `<title>`, Open Graph and Twitter card titles/descriptions; new favicon and app icons (16, 32, 180, 192, 512px).
- [ ] Update `manifest.json` (name, short_name, theme_color `#2346A8`, background_color `#FBF8F1`).
- [ ] Do **not** rename database tables, API routes or stored keys unless asked — list them in the report instead.
- [ ] Search the code for old colours and fonts and replace them with tokens.

---

## 11. Suggested order of work for Claude Code

1. Explore and report (no changes).
2. Add fonts and tokens (Section 9); set up light/dark switching.
3. Update shared components: buttons, cards, inputs, chips, popovers, toasts, focus styles.
4. Build the signature components: writing page and correction marks.
5. Apply to screens in this order: writing flow → marked page/feedback panel → practice → dashboard → progress → courses → coach chat → onboarding/sign-up → landing page.
6. Rename (Section 10).
7. Run the accessibility checklist (Section 8), test desktop + mobile + dark mode, and write a short report with screenshots of each screen.
