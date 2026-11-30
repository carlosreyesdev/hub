import mdx from "@astrojs/mdx"
import sitemap from "@astrojs/sitemap"
import { defineConfig, fontProviders } from "astro/config"
import { litDsdIntegration } from "./src/lib/lit-dsd-integration.mjs"
import { crCodeBlockTransformer } from "./src/lib/shiki-code-block.mjs"
import { buildLastmodMap } from "./src/lib/sitemap-lastmod.mjs"

const site = process.env.SITE_URL || "https://carlosreyes.me"
const base = process.env.BASE_PATH || "/"

const lastmodMap = buildLastmodMap()
const normalizedBase = base.endsWith("/") ? base.slice(0, -1) : base

export default defineConfig({
  site,
  base,
  trailingSlash: "always",
  fonts: [
    {
      provider: fontProviders.google(),
      name: "Roboto",
      cssVariable: "--font-roboto",
      weights: [300, 400, 500, 700],
      styles: ["normal"],
      subsets: ["latin"],
      fallbacks: ["system-ui", "-apple-system", "sans-serif"],
    },
    {
      provider: fontProviders.google(),
      name: "Roboto Mono",
      cssVariable: "--font-roboto-mono",
      weights: [400, 500, 700],
      styles: ["normal"],
      subsets: ["latin"],
      fallbacks: ["ui-monospace", "SFMono-Regular", "monospace"],
    },
  ],
  markdown: {
    shikiConfig: {
      transformers: [crCodeBlockTransformer()],
    },
  },
  integrations: [
    litDsdIntegration(),
    mdx({ gfm: true }),
    sitemap({
      filter: (page) => !page.endsWith("/404/"),
      serialize(item) {
        const pathname = new URL(item.url).pathname
        const relPath =
          normalizedBase && pathname.startsWith(normalizedBase)
            ? pathname.slice(normalizedBase.length)
            : pathname
        const lastmod = lastmodMap.get(relPath)
        if (lastmod) {
          return { ...item, lastmod }
        }
        return item
      },
    }),
  ],
})
