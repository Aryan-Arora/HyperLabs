# HyprLabs website

The website and portfolio for **HyprLabs** (pronounced *Hyper Labs*), a premium agency from India working across **Marketing · Strategy · Tech**. One page: opening, disciplines, Reels, websites, services, clients and search results, process, contact.

## Run it

Needs Node 22.23.4 or newer (`.nvmrc` pins Node 24).

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # type check + static build to dist/
npm run preview  # serve the built site
npm test         # browser checks against dist/ (needs Chrome; set CHROME_PATH if it is not found)
npm run models   # rebuild the knight and the shadows; only after editing their scripts
```

## Edit the content

All copy, links, figures and image choices are in **`src/data/site.ts`**. Images are in `src/assets/`. Components hold no copy.

## Before going live

1. **Domain.** Set `site` in `astro.config.mjs`. It is a placeholder, and canonical links, the sitemap and share images depend on it.
2. **Contact form.** Without an endpoint the button reads "Copy project brief": it copies the brief to the visitor's clipboard, sends nothing, and says so. To send enquiries, set `PUBLIC_CONTACT_ENDPOINT` in `.env` (or `contact.endpoint` in `src/data/site.ts`) and rebuild. The form then sends a JSON `POST` with the fields shown in `src/scripts/contact.ts`, and confirms only after a 2xx response. The endpoint must allow requests from the site's domain. The address is public, so never put a secret key in it.

## The 3D

Built with three.js and React Three Fiber in `src/stage/`.

| View | What it is |
|---|---|
| Megaphone, cursor | Real 3D geometry, built in code (`src/stage/geometry/`) |
| Knight | Real 3D model, sculpted by `scripts/sculpt-knight.ts` into `public/models/knight.glb` |
| Three phones, laptop, two tablets | Real 3D bodies with the supplied screenshots on their screens |
| Red studio, device photo, project folder, rotary phone | Supplied photographs, not 3D |

One hidden WebGL renderer draws every view, only when it is on screen and something changed. The bundle downloads on the visitor's first movement. Without WebGL the supplied stills show instead; with reduced motion the 3D stays still.

## For anyone building the site

- [CONTEXT.md](CONTEXT.md): the business, audience and what is confirmed versus open
- [DESIGN.md](DESIGN.md): palette, type, layout, motion and voice
- [AGENTS.md](AGENTS.md): rules for AI coding agents (CLAUDE.md points here)
- [TASKS.md](TASKS.md): the shared task board
