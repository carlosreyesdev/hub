---
title: Giving the Copilot key an actual job on Linux
kind: snippet
publishedAt: 2026-11-29
tags: [linux, ubuntu, keyd, gnome]
language: ini
---

Newer Windows laptops ship with a dedicated Copilot key that does nothing on Ubuntu because under the hood it just fires `Super + Shift + F23`. With `keyd`, you can intercept that combo at the kernel level and remap it to `Super + C`:

```ini filename="/etc/keyd/default.conf"
[ids]
*

[main]
f23+leftshift+leftmeta = M-c
```

From there, I paired `Super + C` with the GNOME Run or Raise extension so pressing the Copilot key opens or focuses the Gemini web app instead:

```text filename="~/.config/run-or-raise/shortcuts.conf"
<Super>c,chrome-gdfaincndogidkdcdkhapmbffkckdkhn-Default.desktop,/(crx_|chrome-)gdfaincndogidkdcdkhapmbffkckdkhn/,
```

Arguably the best use Microsoft's Copilot key has ever had.
