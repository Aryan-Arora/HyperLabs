# Build prompt for Claude Code

Paste everything inside the block below into Claude Code, opened in this repository.

````text
You are the lead designer-engineer building the HyprLabs website: a premium, editorial, award-quality agency site. Work in this repository with full autonomy until the whole first version is built, and stop only for the decisions listed under "Ask before".

## 0. Read first, in this order
1. AGENTS.md: the rules. They are binding, especially "Working alongside another agent". Codex may be working in this repo at the same time as you. Your agent ID is `claude`.
2. CONTEXT.md: the business, the audience, and what is [Confirmed], [Proposed] or [Open].
3. DESIGN.md: logo, palette, type, layout, motion, voice, accessibility.
4. TASKS.md: the task board. Check what is claimed before you touch anything.
5. public/brand/: the approved logo files. Look at them closely. The whole site should feel like it was made by the person who designed that logo.

Then write a short plan (pages, sections, components, infographics, motion) and start building. Do not wait for approval on the plan.

## 1. How to work with the task board
- Work through TASKS.md in order. Claim each task exactly as AGENTS.md describes (a claim commit to `main` that touches only TASKS.md), then build it directly on `main` in small commits that start with the task ID, e.g. `T-0NN: ...`.
- Everyone works on the single branch `main`: no feature branches or pull requests unless a founder asks for one. Pull with rebase before every push, run the build, and never force-push.
- If Codex has claimed a task, skip it, take the next free one, and build against Codex's interfaces as described in its TASKS.md entry.
- Add new tasks to TASKS.md for anything extra you build, with the next free number.
- When a task is finished, move it to Done in TASKS.md with the handoff note from AGENTS.md.

## 2. Stack
Astro (latest stable), TypeScript strict, static output, plain CSS with custom properties (all tokens in src/styles/tokens.css), content collections for services and work, self-hosted DM Serif Display and DM Sans (woff2, preloaded, font-display swap). Keep client-side JS minimal: vanilla TS, or Astro islands only where interaction needs it. No UI kits, no Tailwind, no animation libraries unless you can show a CSS or Web Animations API version cannot do the job. If you strongly believe another stack is better, say why in your first PR and continue with Astro.

## 3. The feel we want
Editorial luxury studio meets sharp strategy firm. Think of a beautifully typeset magazine that happens to be a website: warm cream paper, deep maroon ink, terracotta details, big confident serif headlines, a lot of air, and precise details everywhere. Premium means restraint and craft, not effects.
- Big type is the hero. Headlines in DM Serif Display with an italic second half in terracotta-ink.
- The terracotta dot from the logo is the recurring motif: separators, list bullets, active states, step markers and progress.
- The orbit motif (two tilted ellipses, a faint circle, a maroon centre dot) is the signature graphic: the hero, the CTA band and section transitions. Draw it in SVG.
- A subtle paper grain overlay on cream (a tiny CSS or SVG noise at about 3–4% opacity) adds warmth. It must not hurt performance.
- No stock photos, no 3D blobs, no neon gradients, no glassmorphism, no emoji, and none of the agency clichés listed in DESIGN.md.

## 4. Premium cards (build these as a reusable system)
Make every card flat, precise and tactile: 8px radius, 1px hairline border in --line, no drop shadows at rest.
1. Pillar card (Strategy, Creative & Branding, Marketing, Technology): a large number (01–04) in DM Serif, the pillar name, a one-line promise, 3–4 sample services as pills, and an arrow link. On hover or focus: the border warms to terracotta, the card lifts 2px, a small orbit glyph rotates a few degrees and the arrow slides. Strategy gets the highlighted maroon treatment, because Strategy sits in the middle.
2. Service card (generated from services.json): name, one-line outcome, and a "Part of: Marketing" chip. Only render services with launch: true. Show a tasteful empty state if none are switched on yet.
3. Process step card: step number, title, one sentence, and what the client receives.
4. Insight or stat card: one huge number in DM Serif (64–160px), a short line of context, a "So what" line, and a visible source line under it. Only use stats listed in section 6.
5. Bento grid: a mixed-size grid of cards for the "what we build" overview on Home. Asymmetric and editorial, never a uniform 3x3.
6. Work card: cover image area, client or concept name, discipline tags, and one result line. While the work collection is empty, show a single elegant "First case studies are in the making" card instead of fakes.
7. CTA band: a full-width maroon section with a cream headline, the orbit graphic and primary and secondary buttons.
Every card must be keyboard-focusable where interactive, have a visible focus ring (2px maroon outline with offset), and work at 360px wide.

## 5. Infographics (SVG plus HTML, accessible, animated on scroll)
Build each one as its own component, with real text in the DOM (not text baked into images), a text alternative, and motion that turns off under prefers-reduced-motion.
1. "From scroll to sale" journey (Home): four connected stages. A Reel stops the scroll, a page earns trust, a chat captures the lead, a dashboard shows what worked. A terracotta line draws itself between maroon dots as you scroll, and each stage reveals one line of copy. End line: "Most agencies stop at step one. We build all four." Horizontal on desktop, vertical on mobile.
2. "Strategy in the middle" diagram (Home or About): three overlapping orbits labelled Marketing, Strategy, Tech, with Strategy at the centre where they intersect. On hover or tap, each orbit highlights and shows what it covers.
3. "In pieces vs connected" comparison (Home): on the left, a designer, a freelancer and a developer as disconnected nodes with a broken line and the caption "Nobody connecting the three". On the right, one HyprLabs team with all three connected. It animates from scattered to connected.
4. India shifts strip (Home or a Why-now section): 3–5 stat cards using only the verified figures in section 6, each with its source, as a horizontally scrollable strip on mobile. Numbers count up once when in view.
5. How we work timeline (Services or About): Discover, Define, Design & Build, Launch, Grow. A vertical rail with terracotta dots, and each step shows its deliverables. Do not mention timelines in days or weeks; that is not decided.
6. Optional extra: a small animated orbit "loader" or section divider. Only add it if it stays subtle.

## 6. Facts you may use (with sources shown on the page)
These come from HyprLabs' first Instagram carousel. Cite them in small terracotta-ink text under the stat.
- 59% of India's ad spend was digital in 2025 (₹71,621 crore), up from 12% in 2016, and forecast at about 70% by 2027. Source: dentsu-e4m Digital Advertising Report 2026.
- 588 million Indians watch short video, 61% of everyone online. Source: IAMAI–Kantar, Internet in India 2025.
- 44% of Indian internet users use AI features. Source: IAMAI–Kantar, Internet in India 2025.
- 84% of AI Overview and AI Mode users in India decide faster. Source: Google/Ipsos, December 2025.
- 91% of online adults in India chat with a business every week. Source: Kantar 2025, cited by Meta.
- 62% of creators are getting more regional-language briefs. Source: Kofluence, Decoding Influence 2026.
Use no other statistics. Never invent clients, results, testimonials, team size, years, prices or packages. Use `{{TODO: ...}}` placeholders in content files for anything missing, and list every one in your PR summaries.

## 7. Pages and sections
Home
1. Hero: the logo is already in the header, so the hero leads with a large headline, not a second logo. Write 3 headline options in the brand voice, use the strongest, and list the others in the PR. Add the descriptor line `Marketing · Strategy · Tech` with small terracotta dots as the separators (as in the logo), a one-sentence promise, a primary CTA ("Start a conversation") and a secondary CTA ("See how we work"). The orbit graphic drifts slowly behind.
2. Positioning statement: a large editorial paragraph built on "A creative agency with a technology backbone. A technology agency with a creative soul." Treat this as philosophy, not as the tagline.
3. Four pillar cards.
4. "In pieces vs connected" infographic.
5. "From scroll to sale" journey.
6. India shifts stat strip.
7. Bento "what we build".
8. Work teaser: hidden while there is no work.
9. CTA band.

Services: an intro, the pillar navigation (sticky on desktop), service cards from services.json grouped by pillar, the how-we-work timeline, a FAQ accordion with placeholder Q&As marked TODO, and the CTA band.

Work: the portfolio grid from the work collection, with the honest empty state, and a case study template page (src/pages/work/[slug].astro) ready for real projects: challenge, approach, what we built, outcome, and a gallery.

About: the philosophy, the "Strategy in the middle" diagram, how we work, and the founders as Aryan Arora, Kiah Tandon and Rudra Chauhan, names only, no titles, with photo slots marked TODO. Then values written in the brand voice, and the CTA.

Contact: a short form (name, business, what you need as pillar checkboxes, budget range shown only as a TODO select, message), a WhatsApp button, email, and an Instagram link, all placeholder values. Client-side validation, an accessible error and success state, and no real submission endpoint: leave a clearly marked adapter function.

Also: a 404 page in the brand voice (witty, short), sitemap, robots.txt, OG images for each page (1200x630, cream with the logo and the page title), a favicon set from the "H" glyph, a web manifest, and Organization JSON-LD without address or phone.

Global: a sticky header that becomes more compact on scroll, with the logo, nav and a CTA button; a full-screen mobile menu with a smooth reveal and focus trap; and a footer with the logo, descriptor, nav, socials (TODO), "Made in India" and the year.

## 8. Motion
- Easing cubic-bezier(0.22, 1, 0.36, 1). Durations 400–900ms. Stagger section children by 60–80ms.
- Reveal on scroll with IntersectionObserver: fade plus 16px rise, and a clip-path reveal for big headlines.
- SVG line drawing for the infographics, a slow orbit drift (60s or more per loop), magnetic hover on primary buttons (desktop and fine pointer only), and an underline that draws in on links.
- Use View Transitions for page navigation if Astro supports it cleanly.
- Everything respects prefers-reduced-motion: no movement, content fully visible.
- Never animate layout properties. Use transform and opacity only. No scroll-jacking.

## 9. Copy
Write all copy yourself in the HyprLabs voice from DESIGN.md section 7: confident, witty, premium and specific. Use Indian English spelling. Short sentences. Use the pattern of a plain statement followed by an italic twist. Never use the clichés listed there. Do not use "Good at what we do. Weird in how we do it." as a tagline. Keep copy in content files, not hard-coded in components, so founders can edit it.

## 10. Quality bar (acceptance checks; run them before you call any task done)
- `npm run build` passes with zero errors and zero type errors (`astro check`).
- Lighthouse on mobile for Home, Services and Contact: Performance 95+, Accessibility 100, Best Practices 100, SEO 100. Put the scores in the PR.
- Largest Contentful Paint under 2.0s on a simulated mid-range phone, CLS under 0.05, and total JS on Home under 30 KB gzipped.
- WCAG 2.1 AA: run axe or pa11y with zero violations. Full keyboard navigation, visible focus, skip link, correct heading order, alt text, and form labels and errors announced.
- No text in terracotta #C37D69. No raw hex values outside tokens.css.
- Screenshots at 360, 768, 1280 and 1600px wide for every page, with no horizontal scroll, overlaps or orphaned single words in headlines. Use Playwright to capture them and attach or describe them in the PR.
- The logo is never retyped as text, never stretched, and always has clear space around it.
- `grep -r "{{TODO"` lists every placeholder, and each one appears in your summary.
- No invented facts anywhere (re-read CONTEXT.md section 6 before finishing).

## 11. Ask before (stop and ask the founder)
Choosing a form provider or hosting, deploying anything, buying anything, adding analytics or tracking scripts, publishing a tagline as official, adding any statistic not listed in section 6, and changing the logo artwork.

## 12. When you finish
Post a final summary: what you built, the commits on `main`, Lighthouse scores, screenshots, every {{TODO}} placeholder grouped by page, the decisions you made that founders should review, and the suggested next tasks.
````
