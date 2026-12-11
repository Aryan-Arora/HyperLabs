# HyprLabs website

The website and portfolio for **HyprLabs** (pronounced *Hyper Labs*), a premium agency from India working across **Marketing · Strategy · Tech**.

Founded by Aryan Arora, Kiah Tandon and Rudra Chauhan.

## Status

Pre-launch. The brand system (logo, palette, typography, tagline) is still in development, so nothing here is final yet.

## Brand notes (working, not final)

- Personality: premium, artistic, confident, witty. No generic agency clichés.
- Light palette. Leading option: cream `#FFF0E2`, maroon `#761D35`, terracotta `#C37D69`.
- Full-name wordmark, no monogram.

## Stack

Astro 7 + TypeScript (strictest), static output. See AGENTS.md.

## Run locally

Needs Node 22.23.4 or newer (`.nvmrc` pins Node 24). With fnm or nvm installed, `fnm use` / `nvm use` picks it up.

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # astro check (types) + static build to dist/
npm run preview  # serve the built site
```

## For anyone building the site

- [CONTEXT.md](CONTEXT.md): the business, audience and what is confirmed versus open
- [DESIGN.md](DESIGN.md): palette, type, layout, motion and voice
- [AGENTS.md](AGENTS.md): rules for AI coding agents, including how Claude Code and Codex share the single `main` branch (CLAUDE.md points here)
- [TASKS.md](TASKS.md): the shared task board
- [PROMPT.md](PROMPT.md): the prompt to paste into Claude Code to build the site
- `public/brand/`: the approved logo files
