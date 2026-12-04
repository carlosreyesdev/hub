import { getCollection, type CollectionEntry } from "astro:content"
import { withBase } from "@/lib/paths"
import type { SerializedProject } from "@/lib/types"

export type ProjectEntry = CollectionEntry<"projects">
export type MicroblogEntry = CollectionEntry<"microblog">
export type UsesEntry = CollectionEntry<"uses">
export type ExperimentEntry = CollectionEntry<"experiments">

export const PROJECT_STATUSES: ReadonlyArray<ProjectEntry["data"]["status"]> = [
  "live",
  "building",
  "replaced",
  "discontinued",
]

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

export async function getAllUses(): Promise<UsesEntry[]> {
  const uses = await getCollection("uses")
  return uses.sort((a, b) => a.data.order - b.data.order)
}

export async function getAllExperiments(): Promise<ExperimentEntry[]> {
  const experiments = await getCollection("experiments")
  return experiments.sort((a, b) => a.data.order - b.data.order)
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

export function projectRole(project: ProjectEntry): string {
  return project.data.role ?? "Engineer"
}

export function serializeProject(project: ProjectEntry): SerializedProject {
  const status = projectStatusBadge(project.data.status)
  return {
    id: project.id,
    name: project.data.name,
    category: project.data.category,
    kind: project.data.kind,
    summary: project.data.summary,
    rawStatus: project.data.status,
    statusLabel: status.label,
    statusVariant: status.variant,
    statusDot: status.dot,
    role: projectRole(project),
    year: formatProjectYear(project),
    stack: project.data.stack,
    url: project.data.url ?? null,
    repoUrl: project.data.repoUrl ?? null,
    archiveUrl: project.data.archiveUrl ?? null,
    detailHref: withBase(`/projects/${project.id}/`),
  }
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

export function experimentStatusBadge(
  status: ExperimentEntry["data"]["status"],
): { label: string; variant: BadgeVariant; dot: boolean } {
  switch (status) {
    case "active":
      return { label: "Active", variant: "mint", dot: true }
    case "prototype":
      return { label: "Prototype", variant: "violet", dot: false }
    case "archived":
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
): { language: string; filename?: string; code: string } | null {
  if (!body) return null
  const match = body.match(/```(\w*)([^\n]*)\n([\s\S]*?)```/)
  if (!match) return null
  const meta = match[2]
  const filenameMatch = meta.match(
    /(?:^|\s)(?:filename|title)=(?:"([^"]+)"|'([^']+)'|(\S+))/,
  )
  return {
    language: match[1] || "text",
    filename: filenameMatch
      ? (filenameMatch[1] ?? filenameMatch[2] ?? filenameMatch[3])
      : undefined,
    code: match[3].trimEnd(),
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

export function getMicroblogTitle(entry: MicroblogEntry): string {
  if (entry.data.title) return entry.data.title
  const kindBadge = microblogKindBadge(entry.data.kind)
  return `${kindBadge.label} — ${formatShortDate(entry.data.publishedAt)}`
}

export function getMicroblogDescription(
  entry: MicroblogEntry,
  max = 160,
): string {
  const kindBadge = microblogKindBadge(entry.data.kind)
  return (
    stripMarkdownSummary(entry.body, max) ||
    entry.data.linkTitle ||
    `${kindBadge.label} published on ${formatShortDate(entry.data.publishedAt)}`
  )
}
