import { getCollection, type CollectionEntry } from "astro:content"

export type ProjectEntry = CollectionEntry<"projects">
export type MicroblogEntry = CollectionEntry<"microblog">

export type BadgeVariant =
  | "default"
  | "mint"
  | "violet"
  | "outline"
  | "warning"
  | "danger"

export async function getAllProjects(): Promise<ProjectEntry[]> {
  const projects = await getCollection("projects")
  return projects.sort((a, b) => a.data.order - b.data.order)
}

export async function getPublishedMicroblog(): Promise<MicroblogEntry[]> {
  const entries = await getCollection("microblog", ({ data }) => !data.draft)
  return entries.sort((a, b) => {
    if (a.data.pinned !== b.data.pinned) {
      return a.data.pinned ? -1 : 1
    }
    return b.data.publishedAt.valueOf() - a.data.publishedAt.valueOf()
  })
}

export async function getChronologicalMicroblog(): Promise<MicroblogEntry[]> {
  const entries = await getCollection("microblog", ({ data }) => !data.draft)
  return entries.sort(
    (a, b) => b.data.publishedAt.valueOf() - a.data.publishedAt.valueOf(),
  )
}

export function formatShortDate(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(date)
}

export function formatCompactDate(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "2-digit",
    timeZone: "UTC",
  }).format(date)
}

export function formatProjectYear(project: ProjectEntry): string {
  const start = project.data.startDate?.getUTCFullYear()
  const end = project.data.endDate?.getUTCFullYear()
  if (start && end && start !== end) return `${start}–${end}`
  if (start && project.data.status === "live") return `${start}–now`
  if (start) return String(start)
  return "—"
}

export function projectStatusBadge(
  status: ProjectEntry["data"]["status"],
): { label: string; variant: BadgeVariant; dot: boolean } {
  switch (status) {
    case "live":
      return { label: "Live", variant: "mint", dot: true }
    case "building":
      return { label: "Building", variant: "violet", dot: true }
    case "replaced":
      return { label: "Replaced", variant: "warning", dot: false }
    case "discontinued":
      return { label: "Archived", variant: "outline", dot: false }
  }
}

export function microblogKindBadge(
  kind: MicroblogEntry["data"]["kind"],
): { label: string; variant: BadgeVariant } {
  switch (kind) {
    case "note":
      return { label: "Note", variant: "default" }
    case "snippet":
      return { label: "Snippet", variant: "mint" }
    case "link":
      return { label: "Link", variant: "violet" }
    case "log":
      return { label: "Log", variant: "outline" }
  }
}

export function hasMdxBody(body: string | undefined): boolean {
  if (!body) return false
  return body.replace(/\{\/\*[\s\S]*?\*\/\}/g, "").trim().length > 0
}

export function extractFirstCodeBlock(
  body: string | undefined,
): { language: string; code: string } | null {
  if (!body) return null
  const match = body.match(/```(\w*)\n([\s\S]*?)```/)
  if (!match) return null
  return {
    language: match[1] || "text",
    code: match[2].trimEnd(),
  }
}

export function stripMarkdownSummary(body: string | undefined, max = 180): string {
  if (!body) return ""
  const plain = body
    .replace(/```[\s\S]*?```/g, "")
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/^\s{0,3}(?:#{1,6}\s+|>\s?|[-*+]\s+)/gm, "")
    .replace(/[*_`~]/g, "")
    .replace(/\s+/g, " ")
    .trim()
  if (plain.length <= max) return plain
  return `${plain.slice(0, max - 1).trimEnd()}…`
}
