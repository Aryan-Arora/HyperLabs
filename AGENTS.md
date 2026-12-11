# AGENTS.md

Instructions for every AI coding agent working in this repository. **Claude Code and OpenAI Codex work here at the same time**, so the rules under "Working alongside another agent" are mandatory.

Codex reads this file directly. Claude Code reads it through `CLAUDE.md`, which only imports this file. Put every shared rule here, never in CLAUDE.md, so both agents follow the same instructions.

## Read first

1. **CONTEXT.md**: what HyprLabs is, who the site is for, and what is confirmed versus still open.
2. **DESIGN.md**: palette, type, layout, motion, voice and the accessibility bar.
3. **TASKS.md**: who is working on what right now. Check it before you touch anything.

If something you are about to build or write is tagged **[Open]** in those files, do not decide it yourself. Use a placeholder and list it in your summary.

## What this repo is

The marketing website and portfolio for HyprLabs, a premium Marketing · Strategy · Tech agency in India. The repo is public, so never commit secrets, private client material or personal phone numbers.

## Stack [Proposed: confirm with the founders before a large build]

- **Astro** (latest stable) with TypeScript, outputting a static site. Chosen because the site is content-led, must be very fast on mobile, and needs good SEO.
- Styling: plain CSS with custom properties for every design token (`src/styles/tokens.css`). Tailwind is acceptable if the founders prefer it, but tokens must still live in one place.
- Fonts: DM Serif Display and DM Sans, self-hosted woff2 in `public/fonts/` (see DESIGN.md section 4).
- Logo: approved image files in `public/brand/`. Use them; never retype the wordmark in a font.
- Content: Markdown or JSON content collections, so copy and services can change without touching components.
- Forms: a provider such as Formspree, Web3Forms or a serverless function [Open].
- Hosting: Vercel or Netlify [Open]. Do not deploy anything without being asked.

If you think another stack is clearly better, say why in your summary instead of switching silently.

## Suggested structure

```
src/
  components/      Logo, Orbit, Button, Section, ServiceCard, ProcessStep, ContactForm
  layouts/         BaseLayout (head, meta, fonts, header, footer)
  pages/           index, services, work, about, contact, 404
  content/
    services.json  every service with pillar, name, one-line summary, launch: true|false
    work/          sample or real projects (empty until founders add them)
  styles/
    tokens.css     colours, fonts, spacing, radii from DESIGN.md
    global.css
public/
  fonts/
  og/              social share images
```

## Pages for a first version [Proposed]

1. **Home:** hero with wordmark, descriptor and orbit motif; one-paragraph positioning; the four pillars; the "scroll to sale" process; a work teaser (hidden if there is no work yet); contact call to action.
2. **Services:** generated from `services.json`, grouped by pillar, showing only `launch: true` items.
3. **Work:** portfolio grid. Shows an honest "first case studies coming soon" state until real work exists.
4. **About:** the philosophy line, how we work, founders by name only (no titles, since roles are open).
5. **Contact:** short form, WhatsApp link and email, all as placeholders until confirmed.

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

## Working alongside another agent

Claude Code and Codex can both be working on this repo at any moment. Most collisions come from two agents editing the same file on different branches, so the rules below are about claiming work before starting, keeping changes small, and leaving a clear trail.

### 1. Who you are

Each agent uses a fixed ID in branch names, commits, TASKS.md and PR titles:

| Agent | ID |
|---|---|
| Claude Code | `claude` |
| OpenAI Codex | `codex` |
| A human founder | their first name, e.g. `aryan` |

### 2. Claim before you code: TASKS.md

`TASKS.md` in the repo root is the single task board. Its sections are **Backlog**, **In progress**, **In review** and **Done**.

Before starting any task:

1. `git fetch origin && git checkout main && git pull --ff-only`
2. Read TASKS.md. If the task, or any file it needs, is already **In progress** under the other agent, do not start it. Pick something else, or stop and tell the founder.
3. Move the task to **In progress** with your ID, your branch name, the date and the files or folders you expect to touch.
4. Commit **only that TASKS.md change** straight to `main` with the message `tasks: claim T-007 (claude)`, and push at once. This claim commit is the **only** kind of direct push to `main` allowed.
5. If the push is rejected, someone else changed TASKS.md first. Pull, re-read it, and claim again only if the task is still free.

When you open the PR, move the task to **In review** inside your branch. After a merge, the founder (or the next agent to claim) moves it to **Done**.

Task IDs are `T-` plus a three-digit number. Take the next free number when you add a task.

### 3. Branches and pull requests

- One task, one branch, one PR. Branch name: `<agent-id>/<task-id>-<short-slug>`, e.g. `claude/T-003-hero-section`, `codex/T-004-services-data`.
- **Never push code to `main`.** Never force-push to a branch you did not create, and never rewrite history on `main`.
- PR title: `[claude] T-003: Hero section` or `[codex] T-004: Services data file`.
- Keep PRs small, ideally under about 400 changed lines. Split bigger work into several tasks.
- Only a founder merges. Agents never merge their own PR, or the other agent's.
- An agent may review the other agent's PR when asked, but leaves comments rather than pushing commits to that branch.

### 4. Shared files need a lock

Some files are used everywhere, so two agents editing them at once causes conflicts every time. Only **one** agent may change them at a time, and that agent must list them in its TASKS.md claim:

- `package.json` and the lockfile (`package-lock.json` / `pnpm-lock.yaml`)
- `astro.config.*`, `tsconfig.json`, any other root config
- `src/styles/tokens.css` and `src/styles/global.css`
- `src/layouts/BaseLayout.astro`
- Header and footer components
- `src/content/config.*` (content collection schemas)
- `AGENTS.md`, `CLAUDE.md`, `CONTEXT.md`, `DESIGN.md`

If you need a shared file that the other agent has locked, either wait until its PR merges, or finish what you can without it and note the dependency in your PR.

Prefer adding new files over editing shared ones. A new component in its own file never conflicts.

### 5. Staying in sync

- Rebase on `main` before you open a PR and again before asking for a merge: `git fetch origin && git rebase origin/main`.
- On a lockfile conflict, never hand-edit it. Take `main`'s version, re-run the install command, and commit the regenerated lockfile.
- Install new dependencies only when a task needs them, and say why in the PR.
- Use the same package manager as the lockfile. Never add a second lockfile.

### 6. Handoff notes

Every PR description, and the task's entry in TASKS.md, ends with a short handoff:

```
Handoff (claude, 2026-12-11)
Done: what changed
Not done / next: what's left
Placeholders added: {{TODO: ...}} items
Watch out: anything the other agent must know (renamed components, changed tokens, new deps)
```

If you rename or remove something other code may use (a component, a token, a content field), say so under "Watch out", and search the repo for uses before you finish.

### 7. Before you finish any task

- Run the build and fix every error and type error.
- Check the pages you changed in a browser at the widths in "Quality bar".
- Rebase on the latest `main`.
- Open the PR, update TASKS.md, and write the handoff.
- End with a short summary: what you built, what you assumed, and every open placeholder.
- When a founder confirms something tagged [Open] or [Proposed], update CONTEXT.md or DESIGN.md (claim them first; they are shared files).
