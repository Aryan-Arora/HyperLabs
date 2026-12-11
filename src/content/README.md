# Site content

The pages are built from these files. Edit them on GitHub or locally; `npm run build` checks every entry and fails with a clear message if something is wrong.

## Switching a service on

Every service in `services.json` starts as `"launch": false`, so nothing is promised before you are ready. To start selling one, change it to `"launch": true`. The Services page only shows launched services, grouped by pillar.

```json
{ "id": "brand-identity", "pillar": "creative", "name": "Brand identity", "summary": "...", "launch": true }
```

- `id`: lowercase with hyphens. Do not change it once a service is live; other files point to it.
- `pillar`: one of `strategy`, `creative`, `marketing`, `technology`.
- `summary`: one line about the outcome for the client.

## Pillars

`pillars.json` holds the four pillars in display order, the one-line promise on each pillar card, the intro on the Services page, and `featured`: the 3–4 service ids shown as sample pills on the card (these show even before a service launches, as examples of the kind of work).

## Work

Case studies go in `work/` as Markdown files, one per project. Copy `work/_TEMPLATE.md` (files starting with `_` are ignored) and fill it in. Set `concept: true` for self-initiated or sample work so the site labels it honestly. Until a real file exists, the Work page shows its "first case studies are in the making" state.
