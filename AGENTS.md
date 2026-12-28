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
- One page plus 404. Styling: plain CSS. Tokens live in `src/styles/foundations.css`; `src/styles/global.css` holds base styles.
- Fonts: Lora and DM Sans, self-hosted woff2 in `public/fonts/`.
- Logo: the approved artwork in `src/assets/brand/` and `public/brand/`. Never retype the wordmark in a font.
- 3D: three.js with React Three Fiber and drei in `src/stage/`. React is used only there and loads on demand. GSAP ScrollTrigger runs the entrances.
- Content: everything editable is in `src/data/site.ts`.
- Forms: `src/scripts/contact.ts` posts JSON to `PUBLIC_CONTACT_ENDPOINT`, or copies the brief when there is none. The provider is **[Open]**.
- Hosting: **[Open]**. Do not deploy anything without being asked.

## Project structure

```
src/
  components/      one file per section, plus Words, Arrow, SiteHeader, SiteFooter
  data/site.ts     all copy, links, figures and image choices
  layouts/         BaseLayout (SEO head, JSON-LD, header, footer)
  pages/           index, 404, robots.txt
  scripts/         studio.ts (loads the 3D, entrances, Reel controls), contact.ts
  stage/           the 3D: Stage, scenes/, geometry/, materials, lighting (studio.ts), poses
  styles/          foundations.css (tokens), global.css
public/            fonts/, brand/, models/ (generated), og/, favicons
scripts/           sculpt-knight.ts, bake-shadows.ts (npm run models), check-site.mjs (npm test)
```

## Rules

- **Never invent facts.** No fake clients, logos, testimonials, results, stats, team size, years in business, prices or packages. If a section needs them and none exist, leave it out or show a labelled placeholder.
- **Placeholders** use the form `{{TODO: what is needed}}` in content files so they are easy to find with a search. Keep a running list in your final summary.
- The tagline is open. Do not hard-code "Good at what we do. Weird in how we do it." as the official tagline.
- Brand name is always **HyprLabs** in copy. The descriptor is always `Marketing · Strategy · Tech` with Strategy in the middle.
- No founder names, personal numbers or agency details on the website.
- No generic agency clichés (see the list in DESIGN.md section 7).
- Use design tokens, never raw hex values in components.
- Indian English spelling in copy.

## Quality bar

- Mobile first; test at 360px, 768px, 1280px and 1600px wide.
- WCAG 2.1 AA. Never use apricot `#FFCA93` for text on cream.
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
- `astro.config.mjs`, `tsconfig.json`, any other root config
- `src/styles/foundations.css` and `src/styles/global.css`
- `src/layouts/BaseLayout.astro`, `src/components/SiteHeader.astro`, `src/components/SiteFooter.astro`
- `src/scripts/studio.ts`, `src/stage/Stage.tsx`
- `src/data/site.ts`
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
- `npm test` passes: it checks overflow, clipped text, blank 3D views, axe, the menu, keyboard order, reduced motion, no WebGL, links and the contact form.
- Look at what you changed in a browser at the widths in "Quality bar".
- Move the task to Done with its handoff, and end with a short summary: what you built, what you assumed, and every open placeholder.
- When a founder confirms something tagged [Open] or [Proposed], update CONTEXT.md or DESIGN.md (claim them first; they are shared files).

## Project conventions and gotchas

Learned while building the first version. They will save you an hour each.

- **One WebGL renderer draws every 3D view.** Each view is a 2D `<canvas data-scene>` that receives a copy of the frame. Browsers limit WebGL contexts, so do not add a second one.
- **A view renders only while it is on screen and dirty.** Send cues with the `stage:*` events in `src/stage/types.ts`; never start a permanent loop.
- **Every view has a still underneath it** for browsers without WebGL. Keep the two composed alike, because one fades into the other.
- **`envMapIntensity` does nothing unless `envMap` is set on the material itself.** Use `useReflections` in `src/stage`.
- **`public/models/` is generated.** Edit the scripts, then run `npm run models`.
- **Devices and cards never tilt**, in 3D or CSS.
- **In a component `<style>`, write page-level classes as `:global(...)`.** Astro scopes every part of a selector.
- **Strict optional props:** with `exactOptionalPropertyTypes`, an optional prop that may receive `undefined` must be typed `?: T | undefined`.
- **Results and clients** come from the founders. Add none without their approval.
