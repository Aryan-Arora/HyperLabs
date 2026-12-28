# HyprLabs: design direction

How the website should look, read and feel. Tags follow CONTEXT.md: **[Confirmed]**, **[Proposed]**, **[Open]**.

The **logo is final** (December 2026). Palette, type and art direction come from Aryan's website brief and pitch deck (28 December 2026). They live as tokens in `src/styles/foundations.css`.

---

## 1. The feel

Premium, artistic, contemporary, refined [Confirmed]. A burgundy photo studio: warm cream paper, lacquer, brass, one key light.

- Real objects with real materials. Every device, card and screen stays upright and parallel to the page, even on hover.
- Generous whitespace. Let one idea land at a time.
- Avoid: tilted layouts, neon, glass panels, blobs, particles, constant bobbing, carousels that move by themselves, stock photos.

## 2. Logo [Confirmed, December 2026]

The founders have approved the logo. Files are in `public/brand/`:

| File | Use |
|---|---|
| `hyprlabs-logo-transparent.png` | Header, footer, anywhere on a light background (cream, cream-2, white) |
| `hyprlabs-logo-cream-tight.png` | Logo on its own cream panel, tightly cropped |
| `hyprlabs-logo-cream.png` | Original upload with generous margins, for social and press |

What the logo is:

- The **full name "HyprLabs"** in a high-contrast editorial serif with ball terminals (see the tail of the y, the r and the a), maroon on warm cream.
- Below it, the descriptor **MARKETING • STRATEGY • TECH** in a light geometric sans, all caps, very wide tracking, maroon, with the two separators as small **terracotta dots**.
- No monogram, no icon [Confirmed].

Rules:

- Use the image files. Never retype the wordmark in a web font as the logo.
- Keep clear space around it of at least the height of the "H".
- Minimum width: about 120px with the descriptor, 88px without. Below 160px wide (for example the mobile header), use a version without the descriptor line, cropped from the same artwork.
- On maroon backgrounds, use a cream version of the logo (recolour the artwork; do not place the maroon logo on maroon).
- Never stretch, outline, add shadows or effects, rotate, or change its colours outside the palette.
- `{{TODO: vector SVG master of the logo from the designer}}`. The current files are raster PNGs traced from one upload, so they will look soft at very large sizes. Use them at 2x for retina and do not scale them beyond the source width (1875px).
- Favicon and app icons: use the "H" from the wordmark on cream or maroon as a **small-size icon only**. This is not a monogram logo and must not appear anywhere else.

Light backgrounds first [Confirmed].

## 3. Colour [Confirmed, website brief]

| Token | Hex | Use |
|---|---|---|
| `--cream` | `#FFF1DF` | Light background, text on dark |
| `--wine` | `#751D34` | Headings, primary buttons, links |
| `--merlot` | `#35090F` | Dark sections |
| `--ink` | `#351A21` | Body text on cream |
| `--apricot` | `#FFCA93` | Italic phrases and accents on dark. **Never text on cream.** |
| `--clay` | `#944437` | Small secondary text on cream |
| `--rule` | `#D8AE93` | Hairlines |

`--clicks` and `--impressions` are only for the Search Console charts. The logo's own terracotta stays in the logo.

## 4. Typography [Confirmed, website brief]

- **Lora Regular** for headings, with one phrase in **Lora Italic**. In `src/data/site.ts`, `*asterisks*` mark that phrase. Lora Bold for small headings.
- **DM Sans** 400 and 700 for body and controls, 16 to 18px.
- Fonts are self-hosted woff2. Licences are beside them in `public/fonts/`.

## 5. Layout

- 1280px: 60px gutters, 25px gaps, about 96px of section padding. 390px: 20px gutters, about 56px of section padding.
- Light and dark sections alternate. Photographs run to the page edge.
- Controls are at least 44px. Nothing depends on hover.

## 6. Motion

Each motion happens once, for a reason, and then rests.

- Opening: the light changes over 700ms.
- Megaphone: a highlight travels round the lip. Knight: turns 7 degrees and settles. Cursor: presses 3px when used.
- Reels: the centre phone rises 28px over 650ms, the sides follow 90ms later.
- Websites: one light crosses the three screens, left to right, in 550ms.
- Charts wipe in once. Process steps arrive in reading order. The phone dial catches the light when the form gets focus.
- One owner per property: GSAP moves page elements, the 3D stage moves what is inside a canvas, CSS handles hover and focus.
- Reduced motion shows every finished frame immediately.

## 7. Voice on the page

Tone [Confirmed]: confident not arrogant, creative not confusing, witty not immature, professional not stiff, approachable not inexperienced, premium not pretentious.

Never use agency clichés such as:
- "We are passionate about digital marketing"
- "Take your business to the next level"
- "Your one-stop solution"
- "We turn your dreams into reality"

Write short, specific, slightly unexpected lines that still say something commercial. Pattern that works: a plain statement, then an italic twist. Example structure: *"Most agencies stop at step one. We build all four."*

Indian English spelling (organise, colour) to match the founders.

## 8. Accessibility and quality bar

- WCAG 2.1 AA: contrast as in the table above, visible focus states, keyboard navigation, alt text, semantic headings.
- Mobile first. Most Indian traffic is on phones.
- Fast: aim for Lighthouse 90+ on performance, accessibility, best practices and SEO.
