import fs from "node:fs"
import path from "node:path"

function readFrontmatter(filePath) {
  try {
    const raw = fs.readFileSync(filePath, "utf8")
    const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/)
    return match ? match[1] : null
  } catch {
    return null
  }
}

function isDraft(fm) {
  return /^draft:\s*true(?:\s*(?:#.*)?)$/m.test(fm)
}

function extractFrontmatterDate(fm, keys) {
  for (const key of keys) {
    const m = fm.match(new RegExp(`^${key}:\\s*["']?([^"'\\r\\n#]+)["']?`, "m"))
    if (m) {
      const parsed = new Date(m[1].trim())
      if (!Number.isNaN(parsed.valueOf())) return parsed.toISOString()
    }
  }
  return undefined
}

export function buildLastmodMap() {
  const map = new Map()

  const projectsDir = path.resolve("src/content/projects")
  if (fs.existsSync(projectsDir)) {
    for (const entry of fs.readdirSync(projectsDir, { withFileTypes: true })) {
      if (!entry.isDirectory() || entry.name.startsWith("_")) continue
      for (const ext of ["mdx", "md"]) {
        const file = path.join(projectsDir, entry.name, `index.${ext}`)
        if (fs.existsSync(file)) {
          const fm = readFrontmatter(file)
          const date = fm ? extractFrontmatterDate(fm, ["endDate", "startDate"]) : undefined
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
        const fm = readFrontmatter(full)
        if (!fm || isDraft(fm)) continue
        const slug = `${prefix}${entry.name.replace(/\.(md|mdx)$/, "")}`
        const date = extractFrontmatterDate(fm, ["updatedAt", "publishedAt"])
        if (date) map.set(`/microblog/${slug}/`, date)
      }
    }
  }
  walkMicroblog(path.resolve("src/content/microblog"))

  const nowFm = readFrontmatter(path.resolve("src/content/things/now.md"))
  const nowDate = nowFm ? extractFrontmatterDate(nowFm, ["updatedAt"]) : undefined
  if (nowDate) map.set("/things/", nowDate)

  return map
}
