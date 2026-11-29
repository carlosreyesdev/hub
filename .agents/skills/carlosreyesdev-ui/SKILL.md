---
name: carlosreyesdev-ui
description: Use when building, styling, or migrating UI in any project that uses the `@carlosreyesdev/ui` Lit 3 Web Components library (`<cr-*>` custom elements, `--cr-*` CSS design tokens, `@carlosreyesdev/ui/tokens.css`, or `@carlosreyesdev/ui/base.css`). Covers setup, per-component tree-shakeable imports, dark/light theming, Shadow DOM customization, framework integration (React 19+, Vue 3, Angular, Svelte, Astro, Vanilla), and consulting `custom-elements.json` as the source of truth.
---

# @carlosreyesdev/ui Consumer Guide

Framework-agnostic Lit 3 Web Components library (`<cr-*>`) with dark-first CSS design tokens built around the Carlos Reyes visual identity.

## Workflow: Never Guess Component APIs

The installed package ships full machine-readable API metadata. Before using props, slots, events, or `::part()` hooks on a component you haven't checked in this session:

1. **Inspect `node_modules/@carlosreyesdev/ui/custom-elements.json`** (preferred) — union types are pre-expanded (e.g. `'primary' | 'secondary' | ...`) and private members are stripped. Look up the element by `tagName` (`cr-*`) for exact `attributes`, `members`, `slots`, `events`, and `cssParts`.
2. **Or inspect `node_modules/@carlosreyesdev/ui/dist/components/<name>/<name>.d.ts`** for TypeScript types and exported interfaces (`TableColumn`, `CommandItem`, `SelectOption`, `SegmentedOption`, etc.).
3. **Inspect `node_modules/@carlosreyesdev/ui/dist/tokens.css`** before referencing any `--cr-*` token in host stylesheets.

Never invent prop names, slot names, `cr-*` event names, or `--cr-*` custom properties.

## Setup & Imports

### 1. Load Design Tokens (Required)

Import `tokens.css` once at the application root. It defines CSS custom properties with zero global element resets:

```ts
// Required for theming and component styling
import '@carlosreyesdev/ui/tokens.css';

// Optional base layer (box-sizing, canvas background, brand typography, focus/selection)
// Wrapped in `@layer cr-base` so host CSS and Tailwind override it cleanly
import '@carlosreyesdev/ui/base.css';
```

### 2. Load Brand Fonts

Pair **Roboto Mono** (headings, code, metrics, compact metadata) with **Roboto** (body prose and controls):

```html
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link
  href="https://fonts.googleapis.com/css2?family=Roboto+Mono:wght@400;500;700&family=Roboto:wght@300;400;500;700&display=swap"
  rel="stylesheet"
/>
```

### 3. Import Components Individually (Tree-Shakeable)

Prefer per-component entry points over the root barrel (`import '@carlosreyesdev/ui'`):

```ts
import '@carlosreyesdev/ui/button';
import '@carlosreyesdev/ui/card';
import '@carlosreyesdev/ui/input';
```

Each entry point registers its custom element(s) as a side effect and exports its class and public types.

## Component Catalog (42 Modules / 48 Elements)

Reuse existing `<cr-*>` components instead of hand-building equivalent HTML/CSS widgets.

### Brand
- `@carlosreyesdev/ui/logo` — `<cr-logo>` (`horizontal`, `vertical`, `mark`, `mark-outline`, `safe-area`)

### Actions & Navigation
- `@carlosreyesdev/ui/button` — `<cr-button>` (`primary`, `secondary`, `outline`, `ghost`, `danger`, `loading`, anchor via `href`)
- `@carlosreyesdev/ui/icon-button` — `<cr-icon-button>` (square accessible icon button; always set `label`)
- `@carlosreyesdev/ui/copy-button` — `<cr-copy-button>` (copy-to-clipboard with feedback state)
- `@carlosreyesdev/ui/link` — `<cr-link>` (styled anchor with underline and external options)
- `@carlosreyesdev/ui/dropdown` — `<cr-dropdown>` + `<cr-menu-item>` (trigger in `slot="trigger"`, items in default slot)
- `@carlosreyesdev/ui/breadcrumb` — `<cr-breadcrumb>` + `<cr-breadcrumb-item>` (set `current` on last item)
- `@carlosreyesdev/ui/pagination` — `<cr-pagination>` (ellipsis-aware pagination bar)
- `@carlosreyesdev/ui/segmented-control` — `<cr-segmented-control>` (compact option switcher; JS `options` prop)
- `@carlosreyesdev/ui/command` — `<cr-command>` (`⌘K` / `Ctrl+K` command palette; JS `items` prop)

### Forms & Inputs
- `@carlosreyesdev/ui/input` — `<cr-input>` (`label`, `hint`, `error`, `clearable`, `prefix`/`suffix` slots)
- `@carlosreyesdev/ui/textarea` — `<cr-textarea>` (multiline input with counter and resize presets)
- `@carlosreyesdev/ui/select` — `<cr-select>` (native-backed select; JS `options` prop)
- `@carlosreyesdev/ui/checkbox` — `<cr-checkbox>` (`checked`, `indeterminate`, `invalid`)
- `@carlosreyesdev/ui/radio` — `<cr-radio-group>` + `<cr-radio>` (roving tabindex + arrow keys)
- `@carlosreyesdev/ui/switch` — `<cr-switch>` (`role="switch"` toggle)
- `@carlosreyesdev/ui/slider` — `<cr-slider>` (range input with `min`, `max`, `step`, readout)
- `@carlosreyesdev/ui/file-upload` — `<cr-file-upload>` (drag-and-drop dropzone with `max-size` validation)

### Layout, Structure & Typography
- `@carlosreyesdev/ui/card` — `<cr-card>` (`default`, `outlined`, `elevated`, `interactive`, `header`/`footer` slots)
- `@carlosreyesdev/ui/divider` — `<cr-divider>` (horizontal with optional label, or vertical)
- `@carlosreyesdev/ui/accordion` — `<cr-accordion>` + `<cr-accordion-item>` (single or multi-expand)
- `@carlosreyesdev/ui/tabs` — `<cr-tabs>` + `<cr-tab slot="tab" panel="...">` + `<cr-tab-panel name="...">`
- `@carlosreyesdev/ui/empty-state` — `<cr-empty-state>` (`heading`, `description`, `icon`/`actions` slots)
- `@carlosreyesdev/ui/heading` — `<cr-heading>` (semantic `<h1>`–`<h6>` in `Roboto Mono` display scale)
- `@carlosreyesdev/ui/text` — `<cr-text>` (body/supporting copy with `as`, `size`, `tone`, `mono`, `measure`)

### Data Display & Code
- `@carlosreyesdev/ui/avatar` — `<cr-avatar>` (image or initials with status indicator)
- `@carlosreyesdev/ui/badge` — `<cr-badge>` (`default`, `mint`, `violet`, `outline`, `warning`, `danger`, `dot`)
- `@carlosreyesdev/ui/tag` — `<cr-tag>` (removable/selectable chip for filters and categories)
- `@carlosreyesdev/ui/stat` — `<cr-stat>` (KPI/metric card with `label`, `value`, `delta`, `trend`)
- `@carlosreyesdev/ui/table` — `<cr-table>` (sortable table; JS `columns`/`rows` props, `empty` slot)
- `@carlosreyesdev/ui/code` — `<cr-code>` (inline monospace snippet: `accent`, `default`, `violet`)
- `@carlosreyesdev/ui/code-block` — `<cr-code-block>` (code frame with line numbers and copy button)
- `@carlosreyesdev/ui/kbd` — `<cr-kbd>` (keyboard shortcut keycap)

### Feedback & Overlays
- `@carlosreyesdev/ui/alert` — `<cr-alert>` (`info`, `success`, `warning`, `danger`, `dismissible`)
- `@carlosreyesdev/ui/toast` — `<cr-toast>` (auto-dismiss notification; `open`, `show()`, `hide()`)
- `@carlosreyesdev/ui/dialog` — `<cr-dialog>` (native `<dialog>` modal; `heading`, `open`, `show()`, `hide()`, `footer` slot)
- `@carlosreyesdev/ui/drawer` — `<cr-drawer>` (`right`, `left`, `bottom`; `heading`, `open`, `footer` slot)
- `@carlosreyesdev/ui/popover` — `<cr-popover>` (`trigger` slot + rich default slot; `placement`, `align`)
- `@carlosreyesdev/ui/tooltip` — `<cr-tooltip>` (hover/focus tooltip wrapping a trigger)
- `@carlosreyesdev/ui/progress` — `<cr-progress>` (determinate or indeterminate progress bar)
- `@carlosreyesdev/ui/spinner` — `<cr-spinner>` (accessible loading spinner)
- `@carlosreyesdev/ui/skeleton` — `<cr-skeleton>` (`text`, `rect`, `circle` loading placeholder)

## Visual Identity Rules

Stay faithful to the Carlos Reyes design language when writing host-level layout CSS around `<cr-*>` components:

- **Dark-first:** Dark mode is the `:root` default (`#0A0A0A` canvas). Enable light mode globally or on any subtree with `data-theme="light"`.
- **Semantic tokens only:** Use `--cr-bg`, `--cr-surface`, `--cr-surface-elevated`, `--cr-text`, `--cr-text-secondary`, `--cr-text-muted`, `--cr-border`, `--cr-accent`, etc. Avoid hardcoding hex values so both dark and light themes preserve WCAG AA contrast.
- **Color hierarchy:** Mint (`--cr-accent` / `#33DFBD`) is the primary interactive accent. Violet (`--cr-secondary` / `#7F65EF`) is strictly for secondary support details and highlights — never as the primary CTA color.
- **Sharp geometry:** Default rectangular surfaces and controls use `0px` radius (`--cr-radius-control`, `--cr-radius-overlay`). Do not add generic `8px`/`12px` rounded cards unless explicitly overriding `--cr-radius-*`. Reserve `--cr-radius-full` for circular affordances (avatars, dots, switches).
- **Typography split:** Use `--cr-font-display` / `--cr-font-label` (`Roboto Mono`) for headings, code, numbers/KPIs, and uppercase/compact metadata; use `--cr-font-sans` (`Roboto`) for body copy and form inputs. Prefer `<cr-heading>` and `<cr-text>` over unstyled `<h*>` / `<p>`.

## Critical Web Component Gotchas

1. **Custom events are `cr-*`:** All component events bubble and cross Shadow DOM (`{ bubbles: true, composed: true }`). Listen to `cr-click`, `cr-input`, `cr-change`, `cr-select`, `cr-sort`, `cr-open`, `cr-close`, `cr-tab-change`, etc. rather than native DOM events when a `cr-*` event exists.
2. **Complex data must be set as JS properties (not HTML attributes):**
   - `<cr-command>` → `items` (`attribute: false`, JS property only)
   - `<cr-segmented-control>` → `options` (`attribute: false`, JS property only)
   - `<cr-file-upload>` → `files` (`attribute: false`, JS property only)
   - `<cr-table>` → `columns`, `rows` (pass arrays via JS property)
   - `<cr-select>` → `options` (pass array via JS property)
3. **Shadow DOM styling:** Never target internal elements with descendant CSS selectors (e.g. `cr-button button` will not match). Customize via `--cr-*` CSS custom properties (which pierce Shadow DOM) or documented `::part(...)` selectors (e.g. `cr-button::part(base)`).
4. **Named slots on composite components:**
   - `<cr-tabs>` requires `slot="tab"` on `<cr-tab panel="...">` and matching `name="..."` on `<cr-tab-panel>`.
   - `<cr-dropdown>` and `<cr-popover>` require `slot="trigger"` on the trigger element.
   - `<cr-dialog>` and `<cr-drawer>` use `heading="..."` (not `title`) and `slot="footer"` for actions.

## Reference Guides

Load these references as needed for deeper, task-specific guidance:

- `references/frameworks.md` — Framework setup, event binding syntax, passing array/object properties, and TypeScript JSX/template typing for React 19+, Vue 3, Angular, Svelte, Astro, and Vanilla JS.
- `references/tokens-and-theming.md` — Complete semantic token map (`--cr-*`), dark/light scoping, `@layer cr-base` coexistence with Tailwind CSS, and `::part()` customization patterns.
- `references/patterns.md` — Idiomatic multi-component recipes (forms, modals/drawers, KPI dashboards with tables/tabs, dropdowns/popovers, and command palettes).
