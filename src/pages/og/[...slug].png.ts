import { existsSync } from "node:fs"
import path from "node:path"
import type { APIRoute, GetStaticPaths } from "astro"
import { PAGE_META, PROFILE, SITE_URL_DEFAULT } from "@/constants/profile"
import {
  formatShortDate,
  getAllProjects,
  getChronologicalMicroblog,
  getMicroblogDescription,
  getMicroblogTitle,
  microblogKindBadge,
  projectStatusBadge,
} from "@/lib/content"
import { type OgCardInput, renderOgPng } from "@/lib/og"

function findProjectCoverPath(projectId: string): string | undefined {
  for (const ext of ["png", "jpg", "jpeg", "webp"]) {
    const candidate = path.resolve("src/content/projects", projectId, `cover.${ext}`)
    if (existsSync(candidate)) return candidate
  }
  return undefined
}

function toOgTone(
  variant: "default" | "mint" | "violet" | "outline" | "warning" | "danger",
): "mint" | "violet" | "warning" | "muted" {
  switch (variant) {
    case "mint":
      return "mint"
    case "violet":
      return "violet"
    case "warning":
      return "warning"
    default:
      return "muted"
  }
}

export const getStaticPaths: GetStaticPaths = async () => {
  const [projects, entries] = await Promise.all([
    getAllProjects(),
    getChronologicalMicroblog(),
  ])

  const host = new URL(import.meta.env.SITE || SITE_URL_DEFAULT).host
  const avatarPath = path.resolve("src/assets/me.jpg")

  const staticCards: { slug: string; card: OgCardInput }[] = [
    {
      slug: "home",
      card: {
        eyebrow: "hub",
        title: PROFILE.name,
        description: PAGE_META.home.description,
        badge: { label: "Available", tone: "mint" },
        tags: ["Projects", "Microblog", "Now", "Uses", "Lab"],
        footerPath: host,
        ...(existsSync(avatarPath)
          ? { preview: { filePath: avatarPath, kind: "avatar" as const } }
          : {}),
      },
    },
    {
      slug: "projects",
      card: {
        eyebrow: "projects",
        title: "Projects",
        description: PAGE_META.projects.description,
        badge: { label: `${projects.length} indexed`, tone: "mint" },
        tags: Array.from(new Set(projects.map((p) => p.data.category))).slice(0, 5),
        footerPath: `${host}/projects/`,
      },
    },
    {
      slug: "microblog",
      card: {
        eyebrow: "microblog",
        title: "Microblog",
        description: PAGE_META.microblog.description,
        badge: { label: "RSS available", tone: "violet" },
        tags: ["Notes", "Snippets", "Links", "Logs"],
        footerPath: `${host}/microblog/`,
      },
    },
    {
      slug: "things",
      card: {
        eyebrow: "things",
        title: "Things",
        description: PAGE_META.things.description,
        tags: ["Now", "Uses", "Lab", "Links"],
        footerPath: `${host}/things/`,
      },
    },
  ]

  const projectCards: { slug: string; card: OgCardInput }[] = projects.map(
    (project) => {
      const status = projectStatusBadge(project.data.status)
      const coverPath = project.data.cover
        ? findProjectCoverPath(project.id)
        : undefined
      return {
        slug: `projects/${project.id}`,
        card: {
          eyebrow: `projects / ${project.data.category.toLowerCase()}`,
          title: project.data.name,
          description: project.data.summary,
          badge: { label: status.label, tone: toOgTone(status.variant) },
          tags: project.data.stack,
          footerPath: `${host}/projects/${project.id}/`,
          ...(coverPath
            ? { preview: { filePath: coverPath, kind: "cover" as const } }
            : {}),
        },
      }
    },
  )

  const microblogCards: { slug: string; card: OgCardInput }[] = entries.map(
    (entry) => {
      const kindBadge = microblogKindBadge(entry.data.kind)
      const title = getMicroblogTitle(entry)
      const summary = getMicroblogDescription(entry, 190)

      return {
        slug: `microblog/${entry.id}`,
        card: {
          eyebrow: `microblog / ${formatShortDate(entry.data.publishedAt)}`,
          title,
          description: summary,
          badge: { label: kindBadge.label, tone: toOgTone(kindBadge.variant) },
          tags: entry.data.tags.map((t) => `#${t}`),
          footerPath: `${host}/microblog/${entry.id}/`,
        },
      }
    },
  )

  return [...staticCards, ...projectCards, ...microblogCards].map(
    ({ slug, card }) => ({
      params: { slug },
      props: { card },
    }),
  )
}

export const GET: APIRoute = async ({ props }) => {
  const { card } = props as { card: OgCardInput }
  const png = await renderOgPng(card)

  return new Response(new Uint8Array(png), {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  })
}
