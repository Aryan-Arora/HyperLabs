# AGENTS.md

Instructions for any AI coding agent (Claude Code, Codex, Cursor and others) working in this repository.

## Read first

1. **CONTEXT.md**: what HyprLabs is, who the site is for, and what is confirmed versus still open.
2. **DESIGN.md**: palette, type, layout, motion, voice and the accessibility bar.

If something you are about to build or write is tagged **[Open]** in those files, do not decide it yourself. Use a placeholder and list it in your summary.

## What this repo is

The marketing website and portfolio for HyprLabs, a premium Marketing · Strategy · Tech agency in India. The repo is public, so never commit secrets, private client material or personal phone numbers.

## Stack [Proposed: confirm with the founders before a large build]

- **Astro** (latest stable) with TypeScript, outputting a static site. Chosen because the site is content-led, must be very fast on mobile, and needs good SEO.
- Styling: plain CSS with custom properties for every design token (`src/styles/tokens.css`). Tailwind is acceptable if the founders prefer it, but tokens must still live in one place.
- Fonts: Fraunces and DM Sans, self-hosted woff2 in `public/fonts/`.
- Content: Markdown or JSON content collections, so copy and services can change without touching components.
- Forms: a provider such as Formspree, Web3Forms or a serverless function [Open].
- Hosting: Vercel or Netlify [Open]. Do not deploy anything without being asked.

If you think another stack is clearly better, say why in your summary instead of switching silently.

## Suggested structure

```
src/
  components/      Wordmark, Orbit, Button, Section, ServiceCard, ProcessStep, ContactForm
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

## Workflow

- Work on a branch and open a pull request. Do not push straight to `main` once the site exists.
- Keep commits small with clear messages.
- Before finishing: run the build, fix all errors and type errors, and check the pages in a browser.
- End each task with a short summary: what you built, what you assumed, and every open placeholder.
- When a founder confirms something that is tagged [Open] or [Proposed], update CONTEXT.md or DESIGN.md in the same pull request.
