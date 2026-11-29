import fs from "node:fs"
import path from "node:path"
import mdx from "@astrojs/mdx"
import sitemap from "@astrojs/sitemap"
import { defineConfig, fontProviders } from "astro/config"

const site = process.env.SITE_URL || "https://carlosreyes.me"
const base = process.env.BASE_PATH || "/"

function extractFrontmatterDate(filePath, keys) {
  try {
    const raw = fs.readFileSync(filePath, "utf8")
    const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/)
    if (!match) return undefined
    const fm = match[1]
    for (const key of keys) {
      const m = fm.match(new RegExp(`^${key}:\\s*["']?([^"'\\r\\n#]+)["']?`, "m"))
      if (m) {
        const parsed = new Date(m[1].trim())
        if (!Number.isNaN(parsed.valueOf())) return parsed.toISOString()
      }
    }
  } catch {
    return undefined
  }
  return undefined
}

function buildLastmodMap() {
  const map = new Map()

  const projectsDir = path.resolve("src/content/projects")
  if (fs.existsSync(projectsDir)) {
    for (const entry of fs.readdirSync(projectsDir, { withFileTypes: true })) {
      if (!entry.isDirectory() || entry.name.startsWith("_")) continue
      for (const ext of ["mdx", "md"]) {
        const file = path.join(projectsDir, entry.name, `index.${ext}`)
        if (fs.existsSync(file)) {
          const date = extractFrontmatterDate(file, ["endDate", "startDate"])
          if (date) map.set(`/projects/${entry.name}/`, date)
          break
        }
      }
    }
  }

  const walkMicroblog = (dir, prefix = "") => {
    if (!fs.existsSync(dir)) return
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.name.startsWith("_")) continue
      const full = path.join(dir, entry.name)
      if (entry.isDirectory()) {
        walkMicroblog(full, `${prefix}${entry.name}/`)
      } else if (/\.(md|mdx)$/.test(entry.name)) {
        const slug = `${prefix}${entry.name.replace(/\.(md|mdx)$/, "")}`
        const date = extractFrontmatterDate(full, ["updatedAt", "publishedAt"])
        if (date) map.set(`/microblog/${slug}/`, date)
      }
    }
  }
  walkMicroblog(path.resolve("src/content/microblog"))

  const nowDate = extractFrontmatterDate(path.resolve("src/content/things/now.md"), [
    "updatedAt",
  ])
  if (nowDate) map.set("/things/", nowDate)

  return map
}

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
  integrations: [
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
