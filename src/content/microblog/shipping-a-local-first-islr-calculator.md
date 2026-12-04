---
title: Shipping a local-first Venezuelan ISLR calculator
kind: log
publishedAt: 2026-12-04
tags: [islr, typescript, ai, local-first, open-source]
project: islr
---

I just published a new [Venezuela ISLR Calculator](/projects/islr/) at [islr.carlosreyes.me](https://islr.carlosreyes.me).

A while back I built a Python TUI to calculate Venezuelan individual income tax (ISLR). It did the job, but I eventually neglected it — and realistically, a terminal app is only ever useful to me. This time I wanted to rebuild it with a real UI as part of my effort to actually understand the ISLR law in Venezuela by encoding the rules step by step: Tarifa N° 1 brackets, Art. 77 filing thresholds, single vs. itemized deductions, family rebates, and BCV rate conversions.

I also took the opportunity to build the whole thing end to end with **Pi**, **Gemini 4 Neon**, and a handful of web design skills (`impeccable`, `ui-sdk`, and `web-design-guidelines`), actively guiding the architecture, fiscal logic, and visual polish along the way. Along the road, the tax math got extracted into a standalone, zero-dependency TypeScript engine (`@carlosreyesdev/islr-engine`) so the rules stay cleanly decoupled from the interface and easy to test.

It started out as just another tool for myself, but since it is live and open source, anyone can use it to run scenarios, study the law, audit the formulas, or play with the numbers. Everything runs locally in the browser with zero backend: saved scenarios stay in `localStorage`, shareable links pack the simulation state directly into the URL hash, and PDF exports are just clean print styles paired with the browser's native print dialog.
