# HyprLabs: design direction

How the website should look, read and feel. Tags follow CONTEXT.md: **[Confirmed]**, **[Proposed]**, **[Open]**.

The final logo, palette and typography are **not locked**. Build everything on design tokens (CSS custom properties) so a palette or font swap is a one-file change.

---

## 1. The feel

Premium, artistic, contemporary, refined [Confirmed]. Youthful creativity with mature business execution.

- Feels like an editorial studio, not a SaaS startup and not a "growth hacker" agency.
- Light, warm and calm, with confident type doing most of the work.
- Generous whitespace. Few elements per screen. Let one idea land at a time.
- Avoid: corporate stiffness, childish or loud visuals, neon gradients, glassmorphism, trend-of-the-month effects, and stock imagery of laptops, handshakes, rockets, megaphones or rising charts.

Reference: our first Instagram carousel (December 2026) already sets the look, and the colours, fonts and components below are taken from it. The site should feel like the same brand.

## 2. Wordmark and logo

- Always the **full name "HyprLabs"** as the primary mark [Confirmed]. No standalone H monogram as the main logo [Confirmed].
- Title case with capital H and L [Confirmed].
- Final logo [Open]. Until it exists, set the wordmark in the display serif (Fraunces, weight 500, letter-spacing -0.01em) in maroon. Keep it as a single component (`<Wordmark />` or equivalent) so the real logo drops in later.
- Supporting graphics [Proposed]: elegant orbital lines, flowing waves or minimal abstract shapes that sit behind or beside the name, never over it. The carousel uses two tilted ellipses and a faint circle in terracotta with a maroon centre dot. Reuse that orbit motif for the hero and the final call to action.
- Light backgrounds first [Confirmed].

## 3. Colour

### Leading palette [Proposed]

| Token | Hex | Use |
|---|---|---|
| `--cream` | `#FFF0E2` | Main background |
| `--maroon` | `#761D35` | Wordmark, headings, primary buttons, dark sections |
| `--terracotta` | `#C37D69` | Lines, dots, borders, illustration. **Decorative only.** |

### Supporting tones (already used in the carousel) [Proposed]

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

### Alternative palettes the founders explored [Open]

Keep these as swappable themes so the founders can compare them on the real site.

| Theme | Background | Wordmark | Accent |
|---|---|---|---|
| Rosewood | `#F2E0DF` | `#602C3A` | `#B77580` |
| Soft Sage | `#F3F3E8` | `#34483D` | `#9DAB91` |
| Editorial Red | `#FAF5EA` | `#9C272B` | `#594036` |

The original butter yellow / brown / maroon palette has been set aside.

## 4. Typography

Direction [Confirmed]: an editorial serif paired with a minimal modern sans. Quality and creative confidence, not generic tech startup.

Working pair [Proposed, from the carousel]:

- **Display: Fraunces** (variable, 300–700, with italics). Headlines at weight 400, tight tracking (-0.02em). Italic used for the second half of a headline, in terracotta-ink, to add voice: *"Marketing in India changed this year. Most brands didn't."*
- **Body and UI: DM Sans** (400, 500, 700).
- Eyebrows and labels: DM Sans 500, uppercase, letter-spacing about 0.18em, terracotta-ink, small size.
- Descriptor `Marketing · Strategy · Tech`: uppercase, wide tracking (about 0.24em).

Both are free Google Fonts (OFL). Self-host them as woff2 with `font-display: swap`. Final brand fonts [Open], so keep font families in tokens.

Suggested fluid scale: hero 56–112px, section heading 36–64px, body 17–20px with line-height about 1.5. Keep line length around 60–75 characters.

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
