# AGENTS.md

Static personal hub built with Astro 7 (`output: "static"`, `ClientRouter`, Content Collections) and `@carlosreyesdev/ui` (Lit 3 Web Components).

## Commands

Package manager is `pnpm@12.23.0` (`devEngines` enforced). No test suite or standalone linter is configured; `astro check` is the primary verification step.

```bash
pnpm dev       # Local dev server at http://localhost:4321/
pnpm check     # Astro + strict TypeScript diagnostics
pnpm build     # Runs `astro check && astro build` -> ./dist
pnpm preview   # Preview built ./dist locally
```

- `pnpm check` / `pnpm build` log `[WARN]` messages for intentionally empty content collections (`now.md`, non-sample microblog entries, `uses.json`, `experiments.json`). These warnings are expected; empty states render by design.

## Dependencies & Auth

- `@carlosreyesdev/ui` is served from GitHub Packages (`@carlosreyesdev:registry=https://npm.pkg.github.com`). Local installs depend on the gitignored `.npmrc` token — never commit `.npmrc`. CI generates `.npmrc` from `GITHUB_TOKEN` in `.github/workflows/deploy.yml`.
- `pnpm-workspace.yaml` pins `minimumReleaseAgeExclude` for `@carlosreyesdev/ui` versions. When bumping `@carlosreyesdev/ui` to a newly published version, update that list if pnpm blocks installation.

## Routing, Config & Deployment

- `astro.config.mjs` sets `trailingSlash: "always"` and reads optional `SITE_URL` (default `https://carlosreyes.me`) and `BASE_PATH` (default `/`). Sitemap `<lastmod>` extraction lives in `src/lib/sitemap-lastmod.mjs`.
- Always wrap internal links, asset paths, and endpoint URLs with `withBase()` from `@/lib/paths`, and include trailing slashes on page routes (e.g. `withBase("/projects/")`).
- `tsconfig.json` uses `astro/tsconfigs/strict`, `verbatimModuleSyntax: true`, and path alias `@/*` -> `./src/*`.
- Static build-time endpoints live in `src/pages/search-index.json.ts` (consumed by `CommandDeck.astro`), `src/pages/rss.xml.ts`, and `src/pages/robots.txt.ts`.
- Pushing to `main` deploys to GitHub Pages via `.github/workflows/deploy.yml` using repository Actions variables `SITE_URL` and `BASE_PATH`.

## UI (`@carlosreyesdev/ui`) & `ClientRouter` Patterns

- Import `<cr-*>` components per-element inside client `<script>` blocks (e.g. `import "@carlosreyesdev/ui/button"`), never via a barrel import.
- Global styles load once in `src/layouts/BaseLayout.astro`: `@carlosreyesdev/ui/tokens.css`, `@carlosreyesdev/ui/base.css`, and `src/styles/hub.css` (which maps Astro's `--font-roboto` / `--font-roboto-mono` onto `--cr-font-*` and defines layout/prose utilities like `.hub-container`, `.page-shell`, `.stack-*`, `.cluster`, `.between`, `.hub-prose`).
- Because `BaseLayout.astro` enables `<ClientRouter />`:
  - Bind interactive DOM behavior in `document.addEventListener("astro:page-load", ...)` and guard elements with `data-bound` (or tear down page-scoped listeners with an `AbortController` on `astro:before-swap`, as in `ProjectInspectorDrawer.astro`) so listeners are not duplicated across navigations.
  - `#hub-command-deck` and `<cr-toaster>` use `transition:persist` and initialize once.
  - Listen for Lit custom events (`cr-click`, `cr-change`, `cr-select`, `cr-tab-change`, `cr-copy`) rather than native `click`/`change` on `<cr-*>` elements.
  - Set non-string/array properties on custom elements (`options`, `columns`, `rows`, `items`) via JS in `<script>`; pass serialized project arrays via `<ProjectsDataScript id="..." projects={projects} />` and read them with `readProjectsData()` from `@/lib/projects-data`.
- Cross-component events (typed bus on `window` in `src/lib/events.ts` via `emitHubEvent` / `onHubEvent`):
  - `hub:open-command`
  - `hub:toggle-theme`
  - `hub:inspect-project` with `{ id }` (or add `data-inspect-project="<project-id>"` on trigger elements).
- Theme state lives on `<html data-theme="dark|light">` and persists in `localStorage["cr-theme"]` (default `dark`). Use `tone="current"` on `<cr-logo>` so it automatically follows `--cr-text` across themes.

## Content Collections & Data

- `src/content.config.ts` is the schema source of truth; query/formatting helpers live in `src/lib/content.ts`. See `README.md` for copyable frontmatter templates.
- Files/directories starting with `_` (`_sample-*`) are ignored by the `projects` (`[^_]*/index.{md,mdx}`) and `microblog` (`**/[^_]*.{md,mdx}`) loaders.
- Project IDs equal their folder name under `src/content/projects/<slug>/index.mdx` and sort by `order` ascending. Microblog `project` frontmatter is a Zod `reference("projects")` and must match an existing project folder ID.
- Microblog posts with `draft: true` are excluded from pages, RSS, and `search-index.json`. For `kind: "snippet"`, `StreamItem.astro` renders the first fenced code block inline via `extractFirstCodeBlock()`.
- `src/constants/site.ts` (`SITE_URL_DEFAULT`, `PROFILE`, `NAV_ITEMS`, `PROFILE_LINKS`, `PAGE_META`) is the single source of truth for site metadata, bio, nav links, Things → Links, RSS metadata, and `⌘K` entries.
