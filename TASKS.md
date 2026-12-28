# TASKS

The shared task board for every agent and founder. Everyone works on `main`; the rules are in AGENTS.md, under "Working on main". Claim a task here (In progress) before you start, so two agents never edit the same files at once.

Entry format:

```
- [ ] T-000 Title | owner: claude/codex/name | since: YYYY-MM-DD | touches: files or folders
```

## In progress

_Nothing yet._

## Backlog

_Nothing yet._ Add the next task here with the next free number (T-025 onwards).

## Done

- [x] T-024 New one-page website with interactive 3D, from Aryan's brief and pitch deck | owner: claude | since: 2026-12-28 | touches: everything in src/, public/, scripts/, root config and docs
  Handoff (claude, 2026-12-28)
  Done: replaced the four-ink multi-page site with one page (opening, disciplines, Reels, websites, services, clients and results, process, contact) and nine real 3D views. Docs updated to match. `npm test` added.
  Checked: `npm test` at 320, 390, 768, 1280, 1440 and 1600px; Lighthouse 94 mobile and 100 desktop for performance, 100 for the other three. Tested in Chromium with software rendering, not on physical phones or in Safari.
  Not done / next: production domain (astro.config.mjs), contact endpoint, hosting, higher-resolution Reel stills.
  Placeholders added: none on the page. `site` in astro.config.mjs is still a placeholder domain.
  Watch out: the old pages, components, collections, tokens.css, motion.ts and site.json are gone (see git history). Built on a branch with a pull request, so Aryan can review it before it reaches `main`.

- [x] T-023 Visual redesign: four-ink overprint system, colour per discipline, every page restyled | owner: claude | since: 2026-12-12 | touches: src/styles/tokens.css, src/styles/global.css, src/components/ (all), src/pages/ (all), src/layouts/BaseLayout.astro, src/scripts/motion.ts, DESIGN.md, AGENTS.md, scripts/generate-og.py, public/og/, src/content/work/
  Handoff (claude, 2026-12-12)
  Done: Redesign from two colours to four inks on cream paper, one per discipline: maroon Strategy, marigold Creative & Branding, rani Marketing, indigo Technology. New tokens and `data-ink` / `.on-*` field system in tokens.css and global.css. Home hero is "the room" (maroon arch, three inks slide in and overprint with multiply). Crossing tapes, indigo manifesto, solid ink pillar tiles, ink journey, marigold Brief Builder with a printed sketch, maroon numbers, ink-sheet work cards, rani CTA with MiniRoom. Services: ink swatches and one band per discipline with a sticky ink panel. About: overprinted arches, ink orbits and connected diagram, founder plates, ink values. Contact form styled as a printed sheet with ink checkboxes. 404: an empty room with its inks wandering. Header and mobile menu colour-code sections. Case 00 images, text and share images regenerated from the new design. DESIGN.md sections 1, 2, 3, 4, 5 and 6 updated.
  Checked: build clean, axe 0 violations on all 8 pages at 1280 and 360px, no horizontal overflow at 360/768/1280/1600, reduced motion leaves everything visible, Lighthouse mobile 99–100 in all four categories, JS 2–5 KB per page.
  Not done / next: founders to approve the four-ink palette (tagged [Proposed] in DESIGN.md); exact logo hex codes still open.
  Placeholders added: none.
  Watch out: new components InkShape and MiniRoom; new tokens --marigold, --rani, --indigo, their -soft tints, --plum, --hue, --hue-on, --radius-lg; .eyebrow is now sentence case with an ink dot; PillarCard no longer shows numbers or the Orbit; StatCard numbers use var(--hue). Fixed an old bug: the stats scroller's hidden labels widened the page at 360px.

T-001 to T-022 were built as stacked pull requests (#1 to #22) and merged into `main` on 2026-12-11; the `branch:` fields below are history, those branches no longer exist.

- [x] T-001 Scaffold Astro + TypeScript project, base folders, scripts, .editorconfig | owner: claude | branch: claude/T-001-scaffold | since: 2026-12-11 | touches: package.json, package-lock.json, astro.config.mjs, tsconfig.json, .editorconfig, .nvmrc, .gitignore, src/ (placeholder index page and empty folders only) | merged to main in #1 on 2026-12-11 (branch deleted)
  Handoff (claude, 2026-12-11)
  Done: Astro 7.5 + TypeScript strictest, static output, npm scripts (dev, build = astro check + build, preview, check), .editorconfig, .nvmrc (Node 24), @/* path alias, empty folders from AGENTS.md, placeholder index page.
  Not done / next: T-002 tokens + fonts, T-004 services data can start now.
  Placeholders added: {{TODO: final production domain}} in astro.config.mjs.
  Watch out: Astro 7 needs Node >= 22.23.4. Placeholder index page is noindex; T-006 replaces it.
- [x] T-002 Design tokens and global styles from DESIGN.md, self-hosted DM Serif Display + DM Sans | owner: claude | branch: claude/T-002-tokens-fonts | since: 2026-12-11 | touches: src/styles/tokens.css, src/styles/global.css, public/fonts/, src/pages/styleguide.astro | merged to main in #2 on 2026-12-11 (branch deleted)
  Handoff (claude, 2026-12-11)
  Done: tokens.css (colour + role tokens, fluid type scale, space, layout, radii, focus, motion, layers, grain), global.css (self-hosted DM Serif Display 400 + italic and DM Sans variable, latin + latin-ext, metric-matched Georgia/Arial fallbacks, reset, base type, .on-maroon/.on-cream-2 themes, utilities: container, section, eyebrow, descriptor, dot, dot-list, skip-link, visually-hidden, reduced-motion), /styleguide specimen page (noindex).
  Not done / next: T-003 BaseLayout should import global.css once and preload the two fonts listed at the top of global.css. T-005 Logo and Orbit can start.
  Placeholders added: {{TODO: exact brand hex codes from the logo source file}} (tokens.css), {{TODO: decide whether /styleguide ships at launch}}.
  Watch out: components use role tokens (--color-text, --color-heading, --color-accent-text...) so they recolour inside .on-maroon automatically. --maroon-deep is new and [Proposed]. Neither font has an arrow glyph (→); use SVG arrows.
- [x] T-003 BaseLayout with SEO head, header (logo), footer | owner: claude | branch: claude/T-003-base-layout | since: 2026-12-11 | touches: src/layouts/BaseLayout.astro, src/components/SiteHeader.astro, src/components/SiteFooter.astro, src/components/MobileMenu.astro, src/components/Logo.astro, src/assets/brand/, src/data/site.json, src/pages/index.astro (placeholder only), src/pages/styleguide.astro | merged to main in #3 on 2026-12-11 (branch deleted)
  Handoff (claude, 2026-12-11)
  Done: BaseLayout (title/description/canonical/OG/Twitter, noindex prop, font preloads, theme-color, native cross-document view transitions, skip link, <main id="main">), SiteHeader (sticky, compact on scroll via IntersectionObserver, desktop nav with aria-current dot, CTA), MobileMenu (native modal <dialog>: focus trap, Esc, focus return, staggered reveal), SiteFooter (full logo, philosophy line, nav, contact, socials, Made in India, year), Logo (wordmark + full, optimised WebP 1x/2x), Button (primary/secondary/text, SVG arrow), ArrowIcon, src/data/site.json (nav, CTA, footer copy, contact/social placeholders), isPlaceholder helper.
  Not done / next: T-005 cream logo for maroon backgrounds + favicons (add <link rel=icon> in BaseLayout). T-011 passes ogImage per page and adds JSON-LD via the "head" slot. T-006 to T-011 can now run in parallel.
  Placeholders added: {{TODO: public contact email}}, {{TODO: WhatsApp number or wa.me link}}, {{TODO: Instagram profile URL}}, {{TODO: LinkedIn company page URL}} (site.json), {{TODO: swap to the vector SVG master when the designer delivers it}} (Logo.astro).
  Watch out: pages use <BaseLayout title description>. Copy lives in src/data/site.json. {{TODO}} contact/social values are hidden in production and shown as dashed chips in dev. --z-grain moved to 150 (above the header). theme-color meta mirrors --cream as a literal.
- [x] T-004 Content collections: services.json (all launch: false), pillars.json, work collection schema | owner: claude | branch: claude/T-004-services-data | since: 2026-12-11 | touches: src/content.config.ts, src/content/services.json, src/content/pillars.json, src/lib/content.ts | merged to main in #4 on 2026-12-11 (branch deleted)
  Handoff (claude, 2026-12-11)
  Done: src/content.config.ts with pillars (file loader), services (file loader) and work (glob loader, image() covers, concept flag) collections; pillars.json (4 pillars: order, promise, intro, highlight, featured service refs); services.json (all 50 services from CONTEXT.md, launch: false, one-line outcomes); src/lib/content.ts (getPillars, getServices, getServicesByPillar, getWork) with an integrity check that fails the build on broken references; src/content/README.md for founders; work/_TEMPLATE.md.
  Not done / next: T-006 pillar cards read getPillars() + featured; T-007 Services page reads getServicesByPillar() and needs an empty state (nothing is launched yet); T-008 reads getWork().
  Placeholders added: none. Pillar promises and service summaries are new copy for founders to review.
  Watch out: Astro 7 config lives at src/content.config.ts (not src/content/config.ts); it is a shared file. Astro only logs broken references, so always read pillars through getPillars(). Build logs a harmless 'No files found' warning for the empty work folder.
- [x] T-005 Orbit component, cream (on-maroon) logo variant, favicon set and web manifest | owner: claude | branch: claude/T-005-orbit-logo-favicons | since: 2026-12-11 | touches: src/components/Orbit.astro, src/components/Logo.astro, src/assets/brand/, public/ (favicons, site.webmanifest), src/layouts/BaseLayout.astro (icon links only), src/pages/styleguide.astro | merged to main in #5 on 2026-12-11 (branch deleted)
  Handoff (claude, 2026-12-11)
  Done: Orbit.astro (two tilted ellipses, faint ring, travelling terracotta dot, maroon centre; role-token colours so it recolours in .on-maroon; hairline non-scaling strokes; optional 80s drift, off under reduced motion; size/stroke/label props). Logo tone="cream" for maroon backgrounds (recoloured artwork: ink to --cream, dots to --blush). Favicon set from the wordmark H (cream H on maroon): favicon.ico 16/32/48, apple-touch-icon 180, icon-192, icon-512, maskable 512; site.webmanifest; icon links in BaseLayout. Specimen page shows both logo tones and the orbit.
  Not done / next: T-006 uses <Orbit drift> behind the hero and in the CTA band, and <Orbit size="4rem"> on pillar cards (rotate the .orbit element a few degrees on card hover). Use <Logo tone="cream"> on any maroon section.
  Placeholders added: none.
  Watch out: icons and site.webmanifest carry #FFF0E2/#761D35 literals (image and JSON files cannot read CSS variables). Regenerate icons from the vector logo when it arrives.
- [x] T-006 Home page: hero, positioning, pillar cards, bento, work teaser, CTA band, reveal motion | owner: claude | branch: claude/T-006-home | since: 2026-12-11 | touches: src/pages/index.astro, src/components/home/, src/components/cards/PillarCard.astro, src/components/CtaBand.astro, src/components/Descriptor.astro, src/scripts/motion.ts, src/data/home.json, src/styles/global.css (reveal block), src/layouts/BaseLayout.astro (js class + motion script) | merged to main in #6 on 2026-12-11 (branch deleted)
  Handoff (claude, 2026-12-11)
  Done: Home page (Hero with drifting orbit and CSS load-in, Positioning, Pillars from the collection with PillarCard, Bento 'what we build', WorkTeaser hidden until work exists, CtaBand), motion system (src/scripts/motion.ts: reveal on scroll incl. clip headlines, stagger, in-view hook, magnetic primary buttons), Descriptor, SectionHeading, WorkCard (used by T-008), copy in src/data/home.json and site.json ctaBand.
  Not done / next: T-012, T-013, T-014 add their infographics at the marked spots in index.astro.
  Placeholders added: none. Hero headline options listed in home.json for founders to pick.
  Watch out: use data-reveal / data-reveal="clip" / data-reveal-stagger / data-inview for motion; clip reveals are observed through their parent. CtaBand is reusable on every page.
- [x] T-007 Services page from services.json | owner: claude | branch: claude/T-007-services | since: 2026-12-11 | touches: src/pages/services.astro, src/components/services/, src/components/cards/ServiceCard.astro, src/data/services-page.json | merged to main in #11 on 2026-12-11 (branch deleted)
  Handoff (claude, 2026-12-11)
  Done: /services: h1 intro, pillar navigation (chip row on mobile, sticky sidebar on desktop), each pillar's intro and its launched services as ServiceCards ('Part of: Pillar' chip), an honest 'being finalised' panel with example work for pillars with nothing launched (all of them today), How we work timeline, FAQ on native <details> (TODO answers hidden in production) and the CTA band. Copy in src/data/services-page.json. Tested with three services temporarily switched on, then restored.
  Not done / next: founders flip launch: true in services.json; FAQ answers for single-service projects, pricing approach and day-to-day contact.
  Placeholders added: {{TODO: answer once founders decide whether single-service projects are offered}}, {{TODO: pricing approach, without figures until pricing is confirmed}}, {{TODO: who the client deals with day to day}} (services-page.json).
  Watch out: pillar anchors are the pillar ids (#strategy, #creative, #marketing, #technology); Home pillar cards link to them.
- [x] T-008 Work page with honest empty state and case study template | owner: claude | branch: claude/T-008-work | since: 2026-12-11 | touches: src/pages/work/, src/components/cards/WorkCard.astro, src/data/work-page.json | merged to main in #12 on 2026-12-11 (branch deleted)
  Handoff (claude, 2026-12-11)
  Done: /work grid of WorkCards (from T-006) or a single 'First case studies are in the making' card while the collection is empty; /work/[slug] case study template (client or labelled concept, title, summary, disciplines, tags, optional outcome, optimised cover, Markdown body with challenge/approach/what we built/outcome, gallery, back link); drafts noindex and dev-only. Copy in src/data/work-page.json. Tested with a temporary draft entry, then removed.
  Not done / next: founders add real case studies by copying src/content/work/_TEMPLATE.md.
  Placeholders added: none.
  Watch out: concept work must set concept: true; the site labels it.
- [x] T-009 About page | owner: claude | branch: claude/T-009-about | since: 2026-12-11 | touches: src/pages/about.astro, src/components/about/, src/data/about.json | merged to main in #14 on 2026-12-11 (branch deleted)
  Handoff (claude, 2026-12-11)
  Done: /about: h1 intro (three founders, one idea), maroon philosophy section with vision and mission (from CONTEXT.md), Strategy in the middle diagram (T-015), How we work (T-016), founders by name only with initials discs standing in for portraits, four values in the brand voice, CTA band. Copy in src/data/about.json.
  Not done / next: founder portraits.
  Placeholders added: {{TODO: portrait of Aryan Arora}}, {{TODO: portrait of Kiah Tandon}}, {{TODO: portrait of Rudra Chauhan}} (about.json; shown only in dev).
  Watch out: no titles or roles for founders until confirmed (CONTEXT.md section 1).
- [x] T-010 Contact page and form (placeholder adapter, no provider) | owner: claude | branch: claude/T-010-contact | since: 2026-12-11 | touches: src/pages/contact.astro, src/components/ContactForm.astro, src/scripts/contact-form.ts, src/data/contact.json | merged to main in #15 on 2026-12-11 (branch deleted)
  Handoff (claude, 2026-12-11)
  Done: /contact: h1 intro, direct options (WhatsApp, email, Instagram; dashed TODOs in dev, hidden in production until real values exist), ContactForm (name, email, optional phone and business, pillar checkboxes + Not sure yet, budget select hidden until ranges are confirmed, message, honeypot), client-side validation with linked hints and errors, focus to first problem, polite status, Sending state, success state with focus. Submission adapter submitEnquiry() in src/scripts/contact-form.ts: posts FormData to PUBLIC_CONTACT_ENDPOINT if set, simulates success in dev, reports 'not switched on yet' in production. Copy in src/data/contact.json.
  Not done / next: choose a form provider and set PUBLIC_CONTACT_ENDPOINT; budget ranges.
  Placeholders added: {{TODO: choose a form provider ... and set PUBLIC_CONTACT_ENDPOINT}} (contact-form.ts), {{TODO: budget ranges once pricing is confirmed}} (contact.json).
  Watch out: email is a required field (needed to reply), added beyond the PROMPT field list.
- [x] T-011 404, sitemap, robots.txt, OG images, Organization JSON-LD | owner: claude | branch: claude/T-011-seo | since: 2026-12-11 | touches: src/pages/404.astro, src/pages/robots.txt.ts, src/pages/og/, astro.config.mjs, package.json + lockfile (@astrojs/sitemap), src/layouts/BaseLayout.astro (JSON-LD + default OG) | merged to main in #16 on 2026-12-11 (branch deleted)
  Handoff (claude, 2026-12-11)
  Done: 404 page in the brand voice (noindex); @astrojs/sitemap 3.7.7 (excludes /styleguide and /404); robots.txt endpoint (disallows /styleguide, points to the sitemap); 1200x630 share images in public/og/ for home, services, work, about, contact and default, made by scripts/generate-og.py with the real fonts and logo; BaseLayout picks the share image per section with alt text, summary_large_image cards, sitemap link, and Organization JSON-LD on Home (name, url, logo, description, founders, areaServed IN; no address or phone; sameAs only once real social URLs exist).
  Not done / next: final domain in astro.config.mjs; regenerate OG images if titles change (python3 scripts/generate-og.py).
  Placeholders added: none new ({{TODO: final production domain}} already in astro.config.mjs).
  Watch out: new dependency @astrojs/sitemap (needed for sitemap.xml).
- [x] T-012 Infographic: From scroll to sale journey (Home) | owner: claude | branch: claude/T-012-journey | since: 2026-12-11 | touches: src/components/infographics/Journey.astro, src/pages/index.astro, src/data/home.json | merged to main in #7 on 2026-12-11 (branch deleted)
  Handoff (claude, 2026-12-11)
  Done: Journey.astro: four stages as an ordered list with line icons, one line segment per stage drawn in step with scrolling (CSS scroll-driven animation, transition fallback, fully drawn without JS or with reduced motion); horizontal on desktop, vertical on mobile; end line 'Most agencies stop at step one. We build all four.' id=scroll-to-sale (hero secondary CTA target). Copy in home.json → journey.
  Not done / next: none.
  Placeholders added: none.
  Watch out: in component <style>, the html-level .js class must be written :global(.js) (Astro scopes every compound selector).
- [x] T-013 Infographic: In pieces vs connected (Home) | owner: claude | branch: claude/T-013-connected | since: 2026-12-11 | touches: src/components/infographics/Connected.astro, src/pages/index.astro, src/data/home.json | merged to main in #8 on 2026-12-11 (branch deleted)
  Handoff (claude, 2026-12-11)
  Done: Connected.astro: 'The usual way' panel (three suppliers, broken dashed links, 'Nobody connecting the three.') beside a maroon 'With HyprLabs' panel whose three nodes move from scattered into a triangle and whose links then draw in when in view. HTML labels, figcaptions and a visually hidden description per diagram. Copy in home.json → connected.
  Not done / next: none.
  Placeholders added: none.
  Watch out: the diagram is a 300x220 box; SVG lines and HTML labels share percentage positions, so move both together.
- [x] T-014 Infographic: India shifts stat strip with sourced stat cards (Home) | owner: claude | branch: claude/T-014-india-stats | since: 2026-12-11 | touches: src/components/infographics/IndiaShifts.astro, src/components/cards/StatCard.astro, src/data/stats.json, src/pages/index.astro | merged to main in #9 on 2026-12-11 (branch deleted)
  Handoff (claude, 2026-12-11)
  Done: stats.json (only the six verified figures from PROMPT section 6, each with its source; five featured), StatCard (big number, context, So what, source; number counts up once in view, final value for screen readers and no-JS), IndiaShifts strip (snap-scrolling region on mobile, editorial grid from tablet up).
  Not done / next: none.
  Placeholders added: none. 'So what' lines are new copy for founders to review.
  Watch out: never add a statistic to stats.json without a founder-approved, citable source.
- [x] T-015 Infographic: Strategy in the middle diagram (About) | owner: claude | branch: claude/T-015-strategy-orbits | since: 2026-12-11 | touches: src/components/infographics/StrategyOrbits.astro | merged to main in #13 on 2026-12-11 (branch deleted)
  Handoff (claude, 2026-12-11)
  Done: StrategyOrbits.astro: Marketing and Tech orbits overlapping a vertical Strategy orbit with the maroon core at the intersection; the labels are toggle buttons (hover, focus or tap) that highlight their orbit and show what it covers in a polite live region; Strategy active by default; without JS every description is listed. Copy comes in through props.
  Not done / next: used on About (T-009).
  Placeholders added: none.
  Watch out: ids are marketing, strategy, tech (not the pillar ids).
- [x] T-016 Infographic: How we work timeline (Services, About) | owner: claude | branch: claude/T-016-how-we-work | since: 2026-12-11 | touches: src/components/infographics/HowWeWork.astro, src/data/process.json | merged to main in #10 on 2026-12-11 (branch deleted)
  Handoff (claude, 2026-12-11)
  Done: HowWeWork.astro + src/data/process.json: five steps (Discover, Define, Design & Build, Launch, Grow) on a terracotta rail, each with a summary and 'You receive' deliverables; heading props override the defaults; no durations.
  Not done / next: used by T-007 (Services) and T-009 (About).
  Placeholders added: none. Step copy is new for founders to review.
  Watch out: do not add timelines in days or weeks until founders decide them.
- [x] T-017 Hero: interactive orbit "room" (planets orbit a Strategy core, tilt to pointer, link to headline words) | owner: claude | branch: claude/T-017-hero-room | since: 2026-12-11 | touches: src/components/home/Hero.astro, src/components/home/HeroRoom.astro, src/data/home.json | merged to main in #17 on 2026-12-11 (branch deleted)
  Handoff (claude, 2026-12-11)
  Done: HeroRoom.astro: Brand, Marketing and Tech fly in from scattered positions and settle into tilted orbits around a maroon Strategy core (faked depth: smaller and fainter behind the core); the stage leans toward a fine pointer; hovering a planet or its word in the headline (data-word) lights word, orbit and planet together and pauses that planet; pauses off-screen and in hidden tabs; still composition under reduced motion; aria-hidden (the headline carries the meaning). Hero is now two columns on desktop with the headline sized to its column via a container query (always four balanced lines). Planet labels in home.json → hero.room.
  Not done / next: none.
  Placeholders added: none.
  Watch out: the room uses a small rAF loop (about 1 KB); keep it the only always-on animation on Home.
- [x] T-018 Marquee band and scroll-lit manifesto | owner: claude | branch: claude/T-018-marquee-manifesto | since: 2026-12-11 | touches: src/components/home/Marquee.astro, src/components/home/Positioning.astro, src/data/home.json, src/pages/index.astro | merged to main in #18 on 2026-12-11 (branch deleted)
  Handoff (claude, 2026-12-11)
  Done: Marquee.astro: full-bleed, slightly tilted maroon band of the things we make in big italic serif, seamless loop (second copy aria-hidden), pauses on hover, still under reduced motion; items in home.json → marquee. Positioning becomes the manifesto: the philosophy line set large, each word filling with ink as it scrolls through (CSS scroll-driven animation, a slice of the range per word); unlit words are a 58% maroon mix (above 3:1 for large text); fully inked without support or under reduced motion.
  Not done / next: none.
  Placeholders added: none. 'Fewer hand-offs' closes the marquee as a wink; founders may edit the list.
  Watch out: the marquee is wider than the viewport by design (rotated band); its section clips overflow.
- [x] T-019 Brief Builder: interactive plan sketch that prefills the contact form | owner: claude | branch: claude/T-019-brief-builder | since: 2026-12-11 | touches: src/components/home/BriefBuilder.astro, src/scripts/brief-builder.ts, src/data/brief.json, src/scripts/contact-form.ts (prefill), src/pages/index.astro | merged to main in #19 on 2026-12-11 (branch deleted)
  Handoff (claude, 2026-12-11)
  Done: BriefBuilder.astro: three chip questions (real radio groups: I am / I want / Starting from) compose a live 'first sketch' on a printed-brief card: a connected line per pillar, a first move and a note for that kind of business, announced politely; 'Send this sketch to us' opens /contact?sketch=… and contact-form.ts puts the sketch in the message field. Logic in src/lib/brief.ts is shared by the server render (default sketch, works without JS) and the browser. Copy in src/data/brief.json (5 x 5 x 4 combinations).
  Not done / next: founders review every plan line.
  Placeholders added: none.
  Watch out: brief lines must stay advisory (how we would approach it): no prices, timelines or promised results. The sketch in the URL holds no personal data.
- [x] T-020 Finale: maroon footer with giant wordmark, live India time, console note | owner: claude | branch: claude/T-020-finale | since: 2026-12-11 | touches: src/components/SiteFooter.astro, src/components/CtaBand.astro, src/data/site.json, src/layouts/BaseLayout.astro | merged to main in #20 on 2026-12-11 (branch deleted)
  Handoff (claude, 2026-12-11)
  Done: SiteFooter is now a maroon finale that carries on from the CTA band: philosophy line, Explore / Say hello / Follow columns, a giant cream wordmark linking home, and a base row with the year, a live 'It is 9:24 pm in India.' line whose wink changes through the day (hidden without JS), and Made in India. A console greeting for developers in token colours. CTA band bottom padding tightened so band and footer read as one. Copy in site.json → footer.clock and footer.console.
  Not done / next: none.
  Placeholders added: none.
  Watch out: the footer logo is the cream wordmark at up to its 1177px source width; swap in the vector master when it arrives.
- [x] T-021 Home edit, orbit diet, cursor dot; Connected moves to About | owner: claude | branch: claude/T-021-home-edit | since: 2026-12-11 | touches: src/pages/index.astro, src/pages/about.astro, src/components/home/Bento.astro (removed), src/scripts/motion.ts, src/styles/global.css, Orbit usages | merged to main in #21 on 2026-12-11 (branch deleted)
  Handoff (claude, 2026-12-11)
  Done: Home is now Hero (room), Marquee, Manifesto, Pillars, Journey, Brief Builder, India shifts, Work, Finale; Bento removed (the Brief Builder does its job better; restore from git history if wanted) and its copy dropped from home.json; Connected moved to About after the philosophy; section backgrounds alternate on Home and About; orbit removed from the Work empty state (three dots instead) and from Contact, so it now appears only in the hero room, pillar glyphs, CTA band, About diagram and 404. Cursor dot in motion.ts + global.css: the logo's terracotta dot trails a fine pointer and opens into a ring over anything clickable; never under reduced motion or on touch; the system cursor is untouched.
  Not done / next: none.
  Placeholders added: none.
  Watch out: Bento.astro is deleted; WorkTeaser and PillarCard are unchanged.
- [x] T-022 Case 00: this website as the first, honest case study | owner: claude | branch: claude/T-022-case-00 | since: 2026-12-11 | touches: src/content/work/case-00-this-website.md, src/content/work/case-00/, src/data/work-page.json | merged to main in #22 on 2026-12-11 (branch deleted)
  Handoff (claude, 2026-12-11)
  Done: src/content/work/case-00-this-website.md: 'Case 00: the site you are on', labelled Self-initiated, with challenge, approach, what we built and outcome; the result line uses only numbers measured on this build (Lighthouse 99–100 mobile on all main pages, 2–6 KB of JavaScript per page, December 2026). Cover and gallery composed from real screenshots of the site (src/content/work/case-00/). Work label renamed from 'Concept work' to 'Self-initiated' (work-page.json, WorkCard). WorkCard gains a 'feature' layout used when a single project fills the row on Home and /work. Hero orbits widened slightly so planets clear the Strategy label.
  Not done / next: re-measure and update the result line if the site changes a lot; add real client case studies next to it.
  Placeholders added: none.
  Watch out: Case 00 makes Home's Recent work section and /work show content; delete the file to return to the empty state.
- [x] T-000 Repo setup: brief docs, agent rules, approved logo in public/brand/, PROMPT.md | owner: claude (with aryan) | 2026-12-11
