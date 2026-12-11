# HyprLabs: design direction

How the website should look, read and feel. Tags follow CONTEXT.md: **[Confirmed]**, **[Proposed]**, **[Open]**.

The **logo is final** (December 2026). The exact palette hex codes and the typography are still working choices, so build everything on design tokens (CSS custom properties) so a colour or font swap is a one-file change.

---

## 1. The feel

Premium, artistic, contemporary, refined [Confirmed]. Youthful creativity with mature business execution.

- Feels like an editorial studio, not a SaaS startup and not a "growth hacker" agency.
- Light, warm and calm, with confident type doing most of the work.
- Generous whitespace. Few elements per screen. Let one idea land at a time.
- Avoid: corporate stiffness, childish or loud visuals, neon gradients, glassmorphism, trend-of-the-month effects, and stock imagery of laptops, handshakes, rockets, megaphones or rising charts.

References: the approved logo (`public/brand/`) and our first Instagram carousel (December 2026). The colours and components below come from them. The site should feel like the same brand.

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

Supporting graphics [Proposed]: elegant orbital lines, flowing waves or minimal abstract shapes that sit behind or beside content, never over the logo. The carousel uses two tilted ellipses and a faint circle in terracotta with a maroon centre dot. Reuse that orbit motif for the hero and the final call to action. The terracotta dot from the logo is a natural recurring accent (bullets, separators, progress markers).

Light backgrounds first [Confirmed].

## 3. Colour [Current direction: cream, maroon, terracotta]

The logo uses the cream / maroon / terracotta palette, so this is now the working palette for the site. The exact hex codes still need the designer's sign-off: the values sampled from the logo file are maroon about `#7E162C` and terracotta about `#CA8165`, a little different from the tokens below because of image compression. `{{TODO: exact brand hex codes from the logo source file}}`. Until then, use the tokens below.

### Core

| Token | Hex | Use |
|---|---|---|
| `--cream` | `#FFF0E2` | Main background |
| `--maroon` | `#761D35` | Headings, primary buttons, dark sections |
| `--terracotta` | `#C37D69` | Lines, dots, borders, illustration. **Decorative only.** |

### Supporting tones (already used in the carousel)

| Token | Hex | Use |
|---|---|---|
| `--cream-2` | `#F6E1CD` | Alternate section background, cards |
| `--ink` | `#4A2A30` | Body text |
| `--terracotta-ink` | `#9A5240` | Small text in terracotta tone: eyebrows, labels, italic accents |
| `--blush` | `#E8B4A0` | Accent text on maroon backgrounds |
| `--line` | `#E2C3AE` | Hairlines and dividers |

### Contrast (checked, WCAG)

| Text on background | Ratio | Verdict |
|---|---|---|
| maroon on cream | 9.4 : 1 | Any size |
| ink on cream | 11.3 : 1 | Any size |
| terracotta-ink on cream | 5.2 : 1 | Body text OK |
| terracotta-ink on cream-2 | 4.5 : 1 | Just passes for body text |
| `#F6DCCD` on maroon | 8.0 : 1 | Any size |
| blush on maroon | 5.7 : 1 | Body text OK |
| **terracotta `#C37D69` on cream** | **2.9 : 1** | **Fails. Never use for text.** |
| cream on terracotta | 2.9 : 1 | Fails. No buttons with cream text on terracotta. |

The alternative palettes explored earlier (Rosewood, Soft Sage, Editorial Red) and the original butter yellow / brown / maroon palette are set aside now that the logo is final. Do not build theme switching for them.

## 4. Typography

Direction [Confirmed]: an editorial serif paired with a minimal modern sans, matching the logo. Quality and creative confidence, not generic tech startup.

Working pair [Proposed: chosen to sit close to the logo]:

- **Display: DM Serif Display** (Google Fonts, OFL, regular and italic). Its high contrast, sharp serifs and ball terminals are the closest free match to the wordmark, so headlines feel like part of the same family as the logo. Use it for H1 to H3, big numbers in infographics, and pull quotes. Tracking about -0.01em at large sizes. Italic for the second half of a headline, in terracotta-ink, to add voice: *"Marketing in India changed this year. Most brands didn't."*
- **Body and UI: DM Sans** (variable, 400–700). Same design family as DM Serif, so the pairing is coherent.
- **Eyebrows, labels and the descriptor:** DM Sans 500, uppercase, letter-spacing 0.18–0.3em, echoing the descriptor under the logo. Use the terracotta dot `•` as the separator, as in the logo.
- Fallback if DM Serif Display feels too heavy in long headings: **Fraunces** (used in the first Instagram carousel), optical size high, weight 400–500.

Self-host the fonts as woff2 with `font-display: swap` and preload the display font. Keep font families in tokens so a final brand font can replace them in one place. Final licensed brand fonts [Open].

Suggested fluid scale: hero 56–120px, section heading 36–72px, big infographic numbers 64–160px, body 17–20px with line-height about 1.55. Keep line length around 60–75 characters.

## 5. Layout and components

- Wide margins and a calm grid. Content max-width around 1200px, text blocks narrower.
- Sections alternate cream, cream-2 and an occasional full maroon section for emphasis (the "so what" moment).
- Cards: flat, 8px radius, no heavy shadows. Highlighted card in maroon with cream text.
- Lists and processes: thin hairlines between rows; numbered steps with terracotta dots joined by a thin terracotta line (as in the carousel's "scroll to sale" flow).
- Pill tags with a 2px terracotta border for service chips.
- Buttons: primary is maroon with cream text; secondary is a maroon outline or text link with an arrow (→).
- Imagery: real, art-directed work or abstract brand graphics. No stock photos of people at laptops.

## 6. Motion

Subtle and slow. Fades and short upward reveals on scroll, a gentle drift on the orbit graphic. Nothing that bounces, spins or loops for attention. Respect `prefers-reduced-motion` by turning motion off.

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
