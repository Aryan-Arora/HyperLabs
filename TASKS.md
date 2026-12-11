# TASKS

The shared task board for every agent and founder. Rules for using it are in AGENTS.md, under "Working alongside another agent".

Entry format:

```
- [ ] T-000 Title | owner: claude/codex/name | branch: agent/T-000-slug | since: YYYY-MM-DD | touches: files or folders
```

## In progress

- [ ] T-001 Scaffold Astro + TypeScript project, base folders, scripts, .editorconfig | owner: claude | branch: claude/T-001-scaffold | since: 2026-12-11 | touches: package.json, package-lock.json, astro.config.mjs, tsconfig.json, .editorconfig, .nvmrc, .gitignore, src/ (placeholder index page and empty folders only)
- [ ] T-002 Design tokens and global styles from DESIGN.md, self-hosted DM Serif Display + DM Sans | owner: claude | branch: claude/T-002-tokens-fonts (stacked on claude/T-001-scaffold) | since: 2026-12-11 | touches: src/styles/tokens.css, src/styles/global.css, public/fonts/, src/pages/styleguide.astro
- [ ] T-003 BaseLayout with SEO head, header (logo), footer | owner: claude | branch: claude/T-003-base-layout (stacked on claude/T-002-tokens-fonts) | since: 2026-12-11 | touches: src/layouts/BaseLayout.astro, src/components/SiteHeader.astro, src/components/SiteFooter.astro, src/components/MobileMenu.astro, src/components/Logo.astro, src/assets/brand/, src/data/site.json, src/pages/index.astro (placeholder only), src/pages/styleguide.astro
- [ ] T-004 Content collections: services.json (all launch: false), pillars.json, work collection schema | owner: claude | branch: claude/T-004-services-data (stacked on claude/T-003-base-layout) | since: 2026-12-11 | touches: src/content.config.ts, src/content/services.json, src/content/pillars.json, src/lib/content.ts
- [ ] T-005 Orbit component, cream (on-maroon) logo variant, favicon set and web manifest | owner: claude | branch: claude/T-005-orbit-logo-favicons (stacked on claude/T-004-services-data) | since: 2026-12-11 | touches: src/components/Orbit.astro, src/components/Logo.astro, src/assets/brand/, public/ (favicons, site.webmanifest), src/layouts/BaseLayout.astro (icon links only), src/pages/styleguide.astro
- [ ] T-006 Home page: hero, positioning, pillar cards, bento, work teaser, CTA band, reveal motion | owner: claude | branch: claude/T-006-home (stacked on claude/T-005-orbit-logo-favicons) | since: 2026-12-11 | touches: src/pages/index.astro, src/components/home/, src/components/cards/PillarCard.astro, src/components/CtaBand.astro, src/components/Descriptor.astro, src/scripts/motion.ts, src/data/home.json, src/styles/global.css (reveal block), src/layouts/BaseLayout.astro (js class + motion script)
- [ ] T-012 Infographic: From scroll to sale journey (Home) | owner: claude | branch: claude/T-012-journey (stacked on claude/T-006-home) | since: 2026-12-11 | touches: src/components/infographics/Journey.astro, src/pages/index.astro, src/data/home.json
- [ ] T-013 Infographic: In pieces vs connected (Home) | owner: claude | branch: claude/T-013-connected (stacked on claude/T-012-journey) | since: 2026-12-11 | touches: src/components/infographics/Connected.astro, src/pages/index.astro, src/data/home.json
- [ ] T-014 Infographic: India shifts stat strip with sourced stat cards (Home) | owner: claude | branch: claude/T-014-india-stats (stacked on claude/T-013-connected) | since: 2026-12-11 | touches: src/components/infographics/IndiaShifts.astro, src/components/cards/StatCard.astro, src/data/stats.json, src/pages/index.astro

## In review

_Nothing yet._

## Backlog

Suggested first tasks. They are ordered so the shared foundations land first, then the parallel work.

- [ ] T-007 Services page from services.json | touches: src/pages/services* | needs: T-003, T-004
- [ ] T-008 Work page with honest empty state | touches: src/pages/work*, src/content/work/ | needs: T-003
- [ ] T-009 About page | touches: src/pages/about* | needs: T-003
- [ ] T-010 Contact page and form (provider is [Open], so use a placeholder endpoint) | touches: src/pages/contact*, ContactForm | needs: T-003
- [ ] T-011 404, sitemap, robots.txt, OG images, Organization JSON-LD | touches: src/pages/404*, public/ | needs: T-003
- [ ] T-015 Infographic: Strategy in the middle diagram (About) | touches: src/components/infographics/StrategyOrbits.astro | needs: T-005
- [ ] T-016 Infographic: How we work timeline (Services, About) | touches: src/components/infographics/HowWeWork.astro | needs: T-002

After T-003 merges, T-006 to T-011 touch separate files, so Claude and Codex can take them in parallel.

## Done

- [x] T-000 Repo setup: brief docs, agent rules, approved logo in public/brand/, PROMPT.md | owner: claude (with aryan) | 2026-12-11
