# Tokens, Theming & Shadow DOM Customization

Always verify exact token definitions in `node_modules/@carlosreyesdev/ui/dist/tokens.css` if your host version differs.

## Theme Switching (Dark-First)

Dark mode is active by default on `:root` (`color-scheme: dark`). Enable light mode globally or scoped to any container via `data-theme="light"`:

```html
<!-- Global dark (default) -->
<html data-theme="dark">

<!-- Global light -->
<html data-theme="light">

<!-- Scoped subtree override -->
<section data-theme="light">
  <cr-card variant="outlined">Light card inside a dark page</cr-card>
</section>
```

## Semantic Tokens Reference

Prefer semantic tokens over primitive palette tokens so dark and light themes remain WCAG AA compliant automatically.

### Surfaces & Canvas
- `--cr-bg` — Page canvas (`#0a0a0a` dark / `#ffffff` light)
- `--cr-surface` — Primary surface / cards (`#121212` dark / `#f6f8f9` light)
- `--cr-surface-elevated` — Elevated panels / popovers (`#2b2b2b` dark / `#dbe1e6` light)
- `--cr-surface-hover` — Hover fill for rows/items
- `--cr-surface-stripe` — Subtle alternating row shading
- `--cr-backdrop` — Modal/drawer overlay scrim

### Text
- `--cr-text` — Primary text
- `--cr-text-secondary` — Supporting body copy
- `--cr-text-muted` — Captions, hints, metadata

### Borders
- `--cr-border` — Hairline structural border (`1px` default)
- `--cr-border-strong` — Emphasized / active border

### Brand Accents & Status
- `--cr-accent` / `--cr-accent-hover` / `--cr-accent-active` — Primary Mint accent (`#33dfbd`)
- `--cr-accent-text` — Accessible Mint text (automatically darkened to `#0c7863` in light mode for WCAG AA)
- `--cr-accent-surface` — Tinted Mint background
- `--cr-on-accent` — Foreground on `--cr-accent` (`#0a0a0a`)
- `--cr-secondary` / `--cr-secondary-hover` / `--cr-secondary-text` / `--cr-on-secondary` — Secondary Violet accent (use sparingly for support details, never primary CTAs)
- `--cr-warning` / `--cr-warning-text` / `--cr-warning-surface` — Warning status
- `--cr-danger` / `--cr-danger-hover` / `--cr-danger-surface` / `--cr-on-danger` — Danger / destructive status

### Typography
- `--cr-font-sans` — `Roboto` (body prose and controls)
- `--cr-font-mono` — `Roboto Mono` (code, keycaps, numeric data)
- `--cr-font-display` — `Roboto Mono` (headings and display titles)
- `--cr-font-label` — `Roboto Mono` (compact labels and metadata)
- Scale: `--cr-text-xs` (12px), `--cr-text-sm` (14px), `--cr-text-base` (16px), `--cr-text-lg` (18px), `--cr-text-xl` (20px), `--cr-text-2xl` (24px), `--cr-text-3xl` (30px), `--cr-text-4xl` (36px), `--cr-text-5xl` (48px)
- Weights: `--cr-font-light` (300), `--cr-font-regular` (400), `--cr-font-medium` (500), `--cr-font-bold` (700)
- Line heights: `--cr-leading-none` (1), `--cr-leading-snug` (1.15), `--cr-leading-tight` (1.25), `--cr-leading-normal` (1.5), `--cr-leading-relaxed` (1.65)
- Tracking: `--cr-tracking-tight` (-0.02em), `--cr-tracking-normal` (0em), `--cr-tracking-wide` (0.04em), `--cr-tracking-wider` (0.08em)
- Reading measures: `--cr-measure-narrow` (45ch), `--cr-measure-base` (65ch), `--cr-measure-wide` (75ch)

### Spacing, Geometry, Elevation & Motion
- Spacing (4px base): `--cr-space-0`, `--cr-space-1` (4px), `--cr-space-2` (8px), `--cr-space-3` (12px), `--cr-space-4` (16px), `--cr-space-5` (20px), `--cr-space-6` (24px), `--cr-space-8` (32px), `--cr-space-10` (40px), `--cr-space-12` (48px)
- Radii: `--cr-radius-none` (0px), `--cr-radius-sm` (2px), `--cr-radius-md` (4px), `--cr-radius-lg` (8px), `--cr-radius-full` (9999px)
- Semantic radii (default `0px`): `--cr-radius-control`, `--cr-radius-overlay`
- Borders: `--cr-border-width` (1px), `--cr-border-width-strong` (2px)
- Shadows: `--cr-shadow-sm`, `--cr-shadow-md`, `--cr-shadow-glow-mint`
- Focus ring: `--cr-focus-ring`, `--cr-focus-ring-offset`
- Z-index layers: `--cr-z-dropdown` (100), `--cr-z-sticky` (200), `--cr-z-popover` (300), `--cr-z-overlay` (400), `--cr-z-modal` (500), `--cr-z-toast` (600), `--cr-z-tooltip` (700)
- Motion: `--cr-duration-fast` (120ms), `--cr-duration-normal` (180ms), `--cr-duration-slow` (280ms), `--cr-ease-default` (`cubic-bezier(0.2, 0, 0, 1)`)

## Coexisting with Tailwind CSS or Existing App Styles

- **`@carlosreyesdev/ui/tokens.css`** only declares custom properties on `:root` and `[data-theme='light']` — safe in every app.
- **`@carlosreyesdev/ui/base.css`** is opt-in and wrapped in `@layer cr-base`. Unlayered app CSS and Tailwind utilities naturally override it. In greenfield apps, import `tokens.css` before `base.css`. In apps that already have a global reset (e.g. Tailwind Preflight), you can omit `base.css` and map Tailwind theme colors to `var(--cr-*)`.

## Customizing Components Across Shadow DOM

CSS custom properties pierce Shadow DOM; regular descendant selectors do not.

```css
/* Works: override tokens globally or per container */
.compact-panel {
  --cr-radius-control: var(--cr-radius-sm);
  --cr-accent: var(--cr-mint-500);
}

/* Works: style exposed ::part() hooks (check custom-elements.json for each component's parts) */
cr-button::part(base) {
  letter-spacing: var(--cr-tracking-wide);
}

cr-card::part(header) {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

/* Does NOT work: Shadow DOM blocks descendant selectors */
/* cr-button button { ... } */
```
