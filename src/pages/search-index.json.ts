import type { APIRoute } from "astro"
import { NAV_ITEMS, PROFILE, PROFILE_LINKS } from "@/constants/profile"
import { getAllProjects, getChronologicalMicroblog } from "@/lib/content"
import { withBase } from "@/lib/paths"

export interface SearchIndexItem {
  id: string
  label: string
  group: string
  description?: string
  shortcut?: string
  action:
    | { type: "route"; href: string }
    | { type: "external"; href: string }
    | { type: "theme" }
    | { type: "copy-email"; value: string }
}

export const GET: APIRoute = async () => {
  const [projects, entries] = await Promise.all([
    getAllProjects(),
    getChronologicalMicroblog(),
  ])

  const items: SearchIndexItem[] = [
    ...NAV_ITEMS.map((nav, index) => ({
      id: `nav-${nav.label.toLowerCase()}`,
      label: nav.label,
      group: "Navigation",
      description: `Go to ${nav.label}`,
      shortcut: `G ${index + 1}`,
      action: { type: "route" as const, href: withBase(nav.path) },
    })),
    ...projects.map((project) => ({
      id: `project-${project.id}`,
      label: project.data.name,
      group: "Projects",
      description: `${project.data.category} · ${project.data.status}`,
      action: { type: "route" as const, href: withBase(`/projects/${project.id}/`) },
    })),
    ...entries.map((entry) => ({
      id: `note-${entry.id}`,
      label: entry.data.title ?? `${entry.data.kind} (${entry.id})`,
      group: "Microblog",
      description: entry.data.tags.map((t) => `#${t}`).join(" "),
      action: { type: "route" as const, href: withBase(`/microblog/${entry.id}/`) },
    })),
    {
      id: "action-theme",
      label: "Toggle dark / light theme",
      group: "Actions",
      description: "Switch between dark and light mode",
      shortcut: "T",
      action: { type: "theme" },
    },
    {
      id: "action-copy-email",
      label: `Copy email (${PROFILE.email})`,
      group: "Actions",
      description: "Copy direct contact address to clipboard",
      action: { type: "copy-email", value: PROFILE.email },
    },
    {
      id: "action-rss",
      label: "Open RSS feed",
      group: "Actions",
      description: "Subscribe to microblog updates",
      action: { type: "route", href: withBase("/rss.xml") },
    },
    ...PROFILE_LINKS.filter((l) => l.kind !== "contact").map((link) => ({
      id: `ext-${link.name.toLowerCase().replace(/\s+/g, "-")}`,
      label: link.name,
      group: "External",
      description: link.handle,
      action: { type: "external" as const, href: link.href },
    })),
  ]

  return new Response(JSON.stringify(items), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
    },
  })
}
