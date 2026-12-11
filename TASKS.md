# TASKS

The shared task board for every agent and founder. Rules for using it are in AGENTS.md, under "Working alongside another agent".

Entry format:

```
- [ ] T-000 Title | owner: claude/codex/name | branch: agent/T-000-slug | since: YYYY-MM-DD | touches: files or folders
```

## In progress

- [ ] T-001 Scaffold Astro + TypeScript project, base folders, scripts, .editorconfig | owner: claude | branch: claude/T-001-scaffold | since: 2026-12-11 | touches: package.json, package-lock.json, astro.config.mjs, tsconfig.json, .editorconfig, .nvmrc, .gitignore, src/ (placeholder index page and empty folders only)
- [ ] T-002 Design tokens and global styles from DESIGN.md, self-hosted DM Serif Display + DM Sans | owner: claude | branch: claude/T-002-tokens-fonts (stacked on claude/T-001-scaffold) | since: 2026-12-11 | touches: src/styles/tokens.css, src/styles/global.css, public/fonts/, src/pages/styleguide.astro

## In review

_Nothing yet._

## Backlog

Suggested first tasks. They are ordered so the shared foundations land first, then the parallel work.

- [ ] T-003 BaseLayout with SEO head, header (logo), footer | touches: src/layouts/, header/footer components | needs: T-002
- [ ] T-004 `services.json` from CONTEXT.md, all `launch: false`, plus content schema | touches: src/content/ | needs: T-001
- [ ] T-005 Logo and Orbit components, favicon set | touches: src/components/Logo*, Orbit* | needs: T-002
- [ ] T-006 Home page sections | touches: src/pages/index*, home section components | needs: T-003, T-005
- [ ] T-007 Services page from services.json | touches: src/pages/services* | needs: T-003, T-004
- [ ] T-008 Work page with honest empty state | touches: src/pages/work*, src/content/work/ | needs: T-003
- [ ] T-009 About page | touches: src/pages/about* | needs: T-003
- [ ] T-010 Contact page and form (provider is [Open], so use a placeholder endpoint) | touches: src/pages/contact*, ContactForm | needs: T-003
- [ ] T-011 404, sitemap, robots.txt, OG images, Organization JSON-LD | touches: src/pages/404*, public/ | needs: T-003

After T-003 merges, T-006 to T-011 touch separate files, so Claude and Codex can take them in parallel.

## Done

- [x] T-000 Repo setup: brief docs, agent rules, approved logo in public/brand/, PROMPT.md | owner: claude (with aryan) | 2026-12-11
