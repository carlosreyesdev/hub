---
title: Preserving theme across Astro ClientRouter swaps
kind: snippet
publishedAt: 2026-11-24
tags: [astro, view-transitions, javascript]
language: typescript
---

When using Astro's `<ClientRouter />`, the incoming `<html>` attributes replace your current `data-theme` during a swap unless you re-apply it on `astro:after-swap`:

```ts
function applyTheme() {
  const stored = localStorage.getItem("cr-theme")
  if (stored === "light" || stored === "dark") {
    document.documentElement.dataset.theme = stored
  }
}

applyTheme()
document.addEventListener("astro:after-swap", applyTheme)
```
