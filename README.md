# Personal Hub — Carlos Reyes

Static personal hub built with **Astro 7**, **Content Collections**, and **[@carlosreyesdev/ui](https://ui.carlosreyes.me)** Lit 3 Web Components. Combines a project archive, a multi-format microblog (notes, snippets, links, and build logs), a `Things` section (`Now`, `Uses`, `Lab`, `Links`), an RSS feed, and a build-time `⌘K` command deck.

## Stack

- **Framework:** Astro 7 (`output: "static"`, `ClientRouter`, native Fonts API)
- **UI:** [@carlosreyesdev/ui](https://ui.carlosreyes.me) (Lit 3 `<cr-*>` Web Components + dark-first `--cr-*` CSS tokens)
- **Content:** Astro Content Layer (`src/content.config.ts`) with Zod schemas, MDX + GFM, `@astrojs/rss`, and `@astrojs/sitemap`
- **Package manager:** `pnpm` (`12.23.0`)

## Commands

```bash
pnpm install     # Install dependencies (requires GitHub Packages auth for @carlosreyesdev/*)
pnpm dev         # Start local dev server at http://localhost:4321/
pnpm check       # Run Astro + TypeScript diagnostics
pnpm build       # Type-check and build static site into ./dist
pnpm preview     # Preview the production build locally
```

## Configuration & Deployment

`astro.config.mjs` reads two optional environment variables:

| Variable | Default | Purpose |
| --- | --- | --- |
| `SITE_URL` | `https://carlosreyes.me` | Canonical site origin (used for sitemap, RSS, and `<link rel="canonical">`) |
| `BASE_PATH` | `/` | URL base path (`/` for root/custom domains, or `/hub` when hosted under a GitHub Pages project subpath) |

The GitHub Pages workflow (`.github/workflows/deploy.yml`) passes `vars.SITE_URL` and `vars.BASE_PATH` automatically from repository Actions variables (**Settings → Secrets and variables → Actions → Variables**).

- **Root / custom domain (e.g. `carlosreyes.me`):** set `SITE_URL=https://carlosreyes.me` and leave `BASE_PATH` empty (or `/`).
- **GitHub Pages project subpath (`/hub`):** set `BASE_PATH=/hub`.

## Repository Structure

```text
src/
├── assets/                 # Local static assets (e.g. avatar photo)
├── components/             # Astro components (header, footer, command deck, drawers, stream item)
├── constants/
│   └── site.ts             # Site metadata, profile, nav items, and links
├── content/
│   ├── projects/           # Real project entries (<slug>/index.mdx + optional cover/gallery) + ignored `_sample-*` template
│   ├── microblog/          # Microblog posts (<slug>.md or .mdx) + ignored `_sample-*` templates
│   └── things/             # now.md, uses.json, experiments.json + ignored `_sample-*` templates
├── content.config.ts       # Astro Content Collections & Zod schemas (source of truth)
├── layouts/                # BaseLayout.astro (fonts, theme persistence, ClientRouter)
├── lib/                    # Content queries, formatters, and base-path helper
├── pages/                  # Routes (/, /projects/, /microblog/, /things/, /rss.xml, /search-index.json)
└── styles/                 # Global host layout styles (hub.css; Markdown prose comes from @carlosreyesdev/ui/prose.css)
```

---

## Publishing Content

All schemas are validated at build time in `src/content.config.ts`. Sample templates prefixed with `_sample-` live inside `src/content/projects/`, `src/content/microblog/`, and `src/content/things/` and are ignored by Astro builds.

### 1. Projects (`src/content/projects/<slug>/index.mdx`)

Each project lives in its own folder (copy `src/content/projects/_sample-project/` to `src/content/projects/<slug>/`). The folder name becomes the URL slug (`/projects/<slug>/`) and can be referenced from microblog entries via `project: <slug>`.

```mdx
---
name: Project Name
category: Software Product
kind: product # product | client | open-source (default: product)
summary: One-sentence description shown in lists, cards, and the quick inspector.
status: live # live | building | discontinued | replaced
role: Creator & Engineer # optional
stack: [Astro, TypeScript, Lit 3] # optional (default: [])
startDate: 2026-01-01 # optional (YYYY-MM-DD)
endDate: 2026-06-01 # optional (YYYY-MM-DD)
url: https://example.com # optional
repoUrl: https://github.com/carlosreyesdev/example # optional
archiveUrl: https://web.archive.org/... # optional
cover: ./cover.png # optional local image
gallery: # optional (default: [])
  - image: ./shot-1.png
    alt: Dashboard overview
    caption: Optional caption
order: 0 # optional sort order, lower appears first (default: 0)
---

Optional long-form case study or engineering notes in Markdown/MDX.
```

> If the MDX body is empty, the project detail page renders its metadata, links, and a "Case study in progress" empty state automatically.

### 2. Microblog (`src/content/microblog/<slug>.md` or `.mdx`)

Files starting with `_` (such as `_sample-note.md` and `_sample-snippet-link.mdx`) are ignored by the collection loader. To publish a post, create a file without a leading `_` and omit `draft: true`.

Published posts automatically appear on `/`, `/microblog/`, `/microblog/<slug>/`, `/rss.xml`, and in the `⌘K` command deck.

| Field | Required | Values / Notes |
| --- | --- | --- |
| `publishedAt` | Yes | `YYYY-MM-DD` |
| `kind` | No | `note` (default), `snippet`, `link`, `log` |
| `title` | No | Optional (omit for quick untitled notes) |
| `updatedAt` | No | `YYYY-MM-DD` |
| `tags` | No | `string[]` (default `[]`) |
| `language` | No | Used with `kind: snippet` (e.g. `typescript`, `css`) |
| `linkUrl` | No | Used with `kind: link` (renders reference box) |
| `linkTitle` | No | Optional label for `linkUrl` |
| `project` | No | Valid folder ID from `src/content/projects/` (links the log to the project page) |
| `pinned` | No | `boolean` — pins entry to the top of the stream (default `false`) |
| `draft` | No | `boolean` — excludes entry from published lists and RSS (default `false`) |

Example:

```md
---
title: Shipping a new layout
kind: log
publishedAt: 2026-11-29
tags: [astro, ui]
project: carlosreyesdev-ui
pinned: false
---

Short update or field note. For `kind: snippet`, the first fenced code block is displayed directly in the stream card.
```

### 3. Things (`src/content/things/`)

The `/things/` page has four tabs: **Now**, **Uses**, **Lab**, and **Links**.

- **Now (`src/content/things/now.md`)** — Optional. When present, it renders in the Home sidecar and on **Things → Now**. Copy `src/content/things/_sample-now.md` to `src/content/things/now.md`:

  ```md
  ---
  updatedAt: 2026-11-29
  location: Caracas, Venezuela
  status: Building in public
  focus:
    - label: Building
      detail: What you are actively working on
  ---

  Short paragraph about your current focus.
  ```

- **Uses (`src/content/things/uses.json`)** — JSON array of tool categories (see `src/content/things/_sample-uses.json`). Leave as `[]` to display the empty state.

  ```json
  [
    {
      "id": "core-stack",
      "category": "Core Stack",
      "summary": "Tools used day to day.",
      "items": [
        {
          "name": "Astro 7",
          "role": "Framework",
          "note": "Optional note",
          "url": "https://astro.build"
        }
      ]
    }
  ]
  ```

- **Lab (`src/content/things/experiments.json`)** — JSON array of experiments rendered above the interactive scoped-theme sandbox (see `src/content/things/_sample-experiments.json`). Leave as `[]` to display the empty state.

  ```json
  [
    {
      "id": "my-experiment",
      "name": "Experiment Name",
      "description": "What it tests or explores.",
      "status": "prototype",
      "tags": ["lit", "css"],
      "url": "https://example.com",
      "repoUrl": "https://github.com/carlosreyesdev/example"
    }
  ]
  ```
  `status` accepts `"active" | "prototype" | "archived"` (default: `"prototype"`). `url`, `repoUrl`, and `log` (a microblog entry slug) are optional.

- **Links (`src/constants/site.ts`)** — Update `PROFILE` and `PROFILE_LINKS` to change your bio, email, or external links across the Home sidecar, Things → Links, footer, and `⌘K` command deck.

---

## License

All rights reserved © [carlosreyesdev](mailto:contact@carlosreyes.me).

This repository is publicly visible for reference only. It is **not** open source, does not grant permission to copy, modify, redistribute, or use the code, written content, or brand assets, and is not accepting external contributions. See [LICENSE](./LICENSE) for details.
