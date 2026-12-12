# AGENTS.md

Instructions for every AI coding agent working in this repository. **Claude Code and OpenAI Codex may work here at the same time**, and everyone works on a single branch, `main`, so the rules under "Working on main" are mandatory.

Codex reads this file directly. Claude Code reads it through `CLAUDE.md`, which only imports this file. Put every shared rule here, never in CLAUDE.md, so both agents follow the same instructions.

## Read first

1. **CONTEXT.md**: what HyprLabs is, who the site is for, and what is confirmed versus still open.
2. **DESIGN.md**: palette, type, layout, motion, voice and the accessibility bar.
3. **TASKS.md**: who is working on what right now. Check it before you touch anything.

If something you are about to build or write is tagged **[Open]** in those files, do not decide it yourself. Use a placeholder and list it in your summary.

## What this repo is

The marketing website and portfolio for HyprLabs, a premium Marketing · Strategy · Tech agency in India. The repo is public, so never commit secrets, private client material or personal phone numbers.

## Stack (in use)

- **Astro 7** with TypeScript (`strictest`), static output. Needs **Node 22.23.4 or newer**; `.nvmrc` pins Node 24 (`fnm use` or `nvm use`).
- Styling: plain CSS. Every design token lives in `src/styles/tokens.css`; `src/styles/global.css` imports it and holds fonts, base type, utilities and the reveal/cursor styles.
- Fonts: DM Serif Display and DM Sans, self-hosted woff2 in `public/fonts/` with metric-matched fallbacks.
- Logo: the approved artwork in `public/brand/`, served through `src/components/Logo.astro` (maroon or cream, wordmark or full). Never retype the wordmark in a font.
- Content: Astro content collections in `src/content.config.ts` (pillars, services, work) and page copy in `src/data/*.json`, so copy changes never touch components.
- One dependency beyond Astro: `@astrojs/sitemap`. Add others only when a task truly needs them, and say why in the commit message.
- Forms: the contact form posts through one adapter (`src/scripts/contact-form.ts`) to `PUBLIC_CONTACT_ENDPOINT`. The provider is **[Open]**.
- Hosting: **[Open]**. Do not deploy anything without being asked.

## Project structure

```
src/
  components/      Logo, Orbit, InkShape, MiniRoom, Button, SectionHeading, CtaBand, SiteHeader, SiteFooter, MobileMenu, ContactForm
    home/          Hero, HeroRoom, Marquee, Positioning, Pillars, BriefBuilder, WorkTeaser
    infographics/  Journey, Connected, IndiaShifts, StrategyOrbits, HowWeWork
    cards/         PillarCard, ServiceCard, StatCard, WorkCard
  content/         pillars.json, services.json, work/*.md (see content/README.md)
  data/            site.json and one JSON file of copy per page or feature
  layouts/         BaseLayout (SEO head, share images, JSON-LD, header, footer)
  lib/             content.ts (collection helpers), brief.ts, placeholder.ts
  pages/           index, services, work/, about, contact, 404, styleguide, robots.txt
  scripts/         motion.ts (reveal, magnetic buttons, cursor dot), contact-form.ts
  styles/          tokens.css, global.css
public/            fonts/, brand/, og/ (share images), favicons, site.webmanifest
scripts/           generate-og.py (regenerates public/og/)
```

## Rules

- **Never invent facts.** No fake clients, logos, testimonials, results, stats, team size, years in business, prices or packages. If a section needs them and none exist, leave it out or show a labelled placeholder.
- **Placeholders** use the form `{{TODO: what is needed}}` in content files so they are easy to find with a search. Keep a running list in your final summary.
- The tagline is open. Do not hard-code "Good at what we do. Weird in how we do it." as the official tagline.
- Brand name is always **HyprLabs** in copy. The descriptor is always `Marketing · Strategy · Tech` with Strategy in the middle.
- No generic agency clichés (see the list in DESIGN.md section 7).
- Use design tokens, never raw hex values in components.
- Indian English spelling in copy.

## Quality bar

- Mobile first; test at 360px, 768px, 1280px and 1600px wide.
- WCAG 2.1 AA. Never use terracotta `#C37D69` for text (2.9:1 on cream).
- Lighthouse 90+ on all four scores. Optimised images (AVIF/WebP), lazy loading, no layout shift from fonts.
- SEO basics: unique title and description per page, Open Graph and Twitter tags, `sitemap.xml`, `robots.txt`, canonical URLs, and Organization schema in JSON-LD (no address or phone until confirmed).
- Respect `prefers-reduced-motion`.
- No heavy JS libraries for effects that CSS can do.

## Working on main

There is one branch: **`main`**. There are no feature branches and no pull requests unless a founder asks for one for a particular change. Because every push lands on `main` directly (and will go live automatically once hosting is connected), `main` must build and work after every push.

### 1. Who you are

Each agent uses a fixed ID in commit messages and TASKS.md:

| Agent | ID |
|---|---|
| Claude Code | `claude` |
| OpenAI Codex | `codex` |
| A human founder | their first name, e.g. `aryan` |

### 2. Claim before you code: TASKS.md

`TASKS.md` in the repo root is the single task board, with three sections: **In progress**, **Backlog** and **Done**. Claiming still matters on a single branch: it is how two agents avoid editing the same files at once.

Before starting any task:

1. `git pull --rebase origin main`
2. Read TASKS.md. If the task, or any file it needs, is already **In progress** under someone else, do not start it. Pick something else, or stop and tell the founder.
3. Move the task to **In progress** with your ID, the date and the files or folders you expect to touch.
4. Commit only that change with the message `tasks: claim T-007 (claude)` and push at once.
5. If the push is rejected, someone else pushed first. Pull with rebase, re-read TASKS.md, and claim again only if the task is still free.

Task IDs are `T-` plus a three-digit number. Take the next free number when you add a task.

### 3. Committing

- Commit in small, working steps. Start every message with the task ID: `T-007: Add the FAQ accordion`.
- Before every push: `git pull --rebase origin main`, then run the build. Push only when it passes.
- **Never force-push `main`** and never rewrite its history (no `reset --hard` on pushed commits, no `rebase` of pushed commits).
- Never commit `dist/`, `node_modules/`, `.env` files or anything from the brand's private files.
- If you are partway through and must stop, leave `main` building: commit what works, and note what is left in your TASKS.md entry.

### 4. Shared files need a lock

Some files are used everywhere, so two agents editing them at once causes conflicts every time. Only **one** agent may change them at a time, and that agent must list them in its TASKS.md claim:

- `package.json` and `package-lock.json`
- `astro.config.mjs`, `tsconfig.json`, `src/content.config.ts`, any other root config
- `src/styles/tokens.css` and `src/styles/global.css`
- `src/layouts/BaseLayout.astro`, `src/components/SiteHeader.astro`, `src/components/SiteFooter.astro`, `src/components/MobileMenu.astro`
- `src/scripts/motion.ts`
- `src/data/site.json`
- `AGENTS.md`, `CLAUDE.md`, `CONTEXT.md`, `DESIGN.md`

If you need a shared file that someone else has claimed, wait until their task is Done, or finish what you can without it and note the dependency in TASKS.md.

Prefer adding new files over editing shared ones. A new component in its own file never conflicts.

### 5. Staying in sync

- Pull with rebase before you start, before every push, and whenever a push is rejected.
- On a rebase conflict in code you did not write, stop and tell the founder rather than guessing.
- On a lockfile conflict, never hand-edit it. Take `main`'s version, re-run `npm install`, and commit the regenerated lockfile.
- Use npm (the lockfile is `package-lock.json`). Never add a second lockfile.

### 6. Handoff notes

When you finish a task, move it to **Done** in TASKS.md with a short handoff under it:

```
Handoff (claude, 2026-12-11)
Done: what changed
Not done / next: what's left
Placeholders added: {{TODO: ...}} items
Watch out: anything the other agent must know (renamed components, changed tokens, new deps)
```

If you rename or remove something other code may use (a component, a token, a content field), say so under "Watch out", and search the repo for uses before you finish.

### 7. Before you push a finished task

- `npm run build` passes: it runs `astro check` first, so type errors fail the build.
- `grep -r "{{TODO" dist` prints nothing: placeholders must never reach the built site.
- Check the pages you changed in a browser at the widths in "Quality bar", including no horizontal scroll.
- Check accessibility (axe or Lighthouse) on the pages you changed.
- Move the task to Done with its handoff, and end with a short summary: what you built, what you assumed, and every open placeholder.
- When a founder confirms something tagged [Open] or [Proposed], update CONTEXT.md or DESIGN.md (claim them first; they are shared files).

## Project conventions and gotchas

Learned while building the first version. They will save you an hour each.

- **Colour means a discipline.** Put `data-ink="strategy|creative|marketing|technology"` on an element and use `var(--hue)` and `var(--hue-on)` inside it; use the `.on-*` field classes for whole sections. Marigold is never text on cream. See DESIGN.md section 3.
- **Copy lives in JSON.** Page copy is in `src/data/*.json`; services and pillars in `src/content/`. Components should read copy, not contain it.
- **Unfilled values** are written `{{TODO: …}}`. Use `isPlaceholder()` from `src/lib/placeholder.ts` to hide them in production and show them as dashed chips in `npm run dev`.
- **Never import `site.json` (or any JSON holding `{{TODO}}` values) inside a client-side `<script>`.** It bundles the whole file into the page's JavaScript. Pass what the script needs through `data-` attributes instead.
- **Read pillars through `getPillars()`** in `src/lib/content.ts`. Astro only logs broken references between collections; that helper makes them fail the build.
- **Services show only with `"launch": true`** in `services.json`. Do not flip any without a founder.
- **Motion hooks** come from `src/scripts/motion.ts`: `data-reveal`, `data-reveal="clip"`, `data-reveal-stagger`, `data-inview`, `data-magnetic`. Everything must stay visible without JS and under reduced motion.
- **In a component `<style>`, write the `<html>` class as `:global(.js)`.** Astro scopes every part of a selector, so a bare `.js` never matches.
- **Strict optional props:** with `exactOptionalPropertyTypes`, an optional prop that may receive `undefined` must be typed `?: T | undefined`.
- **Statistics** live only in `src/data/stats.json`, each with a citable source. Add none without a founder's approval.
- **Share images** are generated: after changing a page title, run `python3 scripts/generate-og.py`.
- **Case studies** go in `src/content/work/` (copy `_TEMPLATE.md`). Self-initiated work must set `concept: true` so it is labelled honestly. Case 00's result line quotes measured numbers; re-measure before editing it.
