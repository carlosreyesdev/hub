import { PROFILE, PROFILE_LINKS, SITE_URL_DEFAULT } from "@/constants/profile"
import type { MicroblogEntry, ProjectEntry } from "@/lib/content"
import { withBase } from "@/lib/paths"

export interface BreadcrumbItem {
  name: string
  path: string
}

export interface ArticleMeta {
  publishedTime: string
  modifiedTime?: string
  tags?: string[]
}

export function resolveSiteUrl(site: URL | undefined): URL {
  return site ?? new URL(SITE_URL_DEFAULT)
}

export function toAbsoluteUrl(pathOrUrl: string, site: URL | undefined): string {
  if (/^https?:\/\//.test(pathOrUrl)) return pathOrUrl
  return new URL(withBase(pathOrUrl), resolveSiteUrl(site)).href
}

export function serializeJsonLd(
  data: Record<string, unknown> | Record<string, unknown>[],
): string {
  const payload = Array.isArray(data)
    ? {
        "@context": "https://schema.org",
        "@graph": data.map((item) => {
          const { "@context": _ctx, ...rest } = item
          return rest
        }),
      }
    : { "@context": "https://schema.org", ...data }

  return JSON.stringify(payload).replace(/<\/script/gi, "<\\/script")
}

export function personId(site: URL | undefined): string {
  return `${toAbsoluteUrl("/", site)}#person`
}

export function websiteId(site: URL | undefined): string {
  return `${toAbsoluteUrl("/", site)}#website`
}

export function buildPersonSchema(
  site: URL | undefined,
  avatarUrl?: string,
): Record<string, unknown> {
  const homeUrl = toAbsoluteUrl("/", site)
  return {
    "@type": "Person",
    "@id": personId(site),
    name: PROFILE.name,
    alternateName: PROFILE.handle,
    jobTitle: PROFILE.role,
    description: PROFILE.tagline,
    url: homeUrl,
    email: `mailto:${PROFILE.email}`,
    ...(avatarUrl ? { image: toAbsoluteUrl(avatarUrl, site) } : {}),
    sameAs: PROFILE_LINKS.filter((link) =>
      link.href.startsWith("https://"),
    ).map((link) => link.href),
  }
}

export function buildWebsiteSchema(
  site: URL | undefined,
): Record<string, unknown> {
  const homeUrl = toAbsoluteUrl("/", site)
  return {
    "@type": "WebSite",
    "@id": websiteId(site),
    name: PROFILE.name,
    alternateName: `${PROFILE.name} Hub`,
    description: `${PROFILE.role}. ${PROFILE.tagline}`,
    url: homeUrl,
    inLanguage: "en",
    author: { "@id": personId(site) },
  }
}

export function buildBreadcrumbSchema(
  site: URL | undefined,
  items: BreadcrumbItem[],
): Record<string, unknown> {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: toAbsoluteUrl(item.path, site),
    })),
  }
}

export function buildProjectsCollectionSchema(
  site: URL | undefined,
  projects: ProjectEntry[],
): Record<string, unknown>[] {
  const pageUrl = toAbsoluteUrl("/projects/", site)
  return [
    buildPersonSchema(site),
    {
      "@type": "CollectionPage",
      name: `Projects — ${PROFILE.name}`,
      description: `Products, client work, and open-source tools built by ${PROFILE.name}.`,
      url: pageUrl,
      isPartOf: { "@id": websiteId(site) },
      author: { "@id": personId(site) },
      mainEntity: {
        "@type": "ItemList",
        numberOfItems: projects.length,
        itemListElement: projects.map((project, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: project.data.name,
          url: toAbsoluteUrl(`/projects/${project.id}/`, site),
        })),
      },
    },
    buildBreadcrumbSchema(site, [
      { name: "Home", path: "/" },
      { name: "Projects", path: "/projects/" },
    ]),
  ]
}

export function buildProjectDetailSchema(
  site: URL | undefined,
  project: ProjectEntry,
  ogImagePath: string,
): Record<string, unknown>[] {
  const pageUrl = toAbsoluteUrl(`/projects/${project.id}/`, site)
  const imageUrl = toAbsoluteUrl(ogImagePath, site)

  const schemaType =
    project.data.kind === "open-source"
      ? "SoftwareSourceCode"
      : project.data.category.toLowerCase().includes("app")
        ? "SoftwareApplication"
        : "CreativeWork"

  const work: Record<string, unknown> = {
    "@type": schemaType,
    name: project.data.name,
    description: project.data.summary,
    url: project.data.url ?? pageUrl,
    mainEntityOfPage: pageUrl,
    image: imageUrl,
    author: { "@id": personId(site) },
    creator: { "@id": personId(site) },
    ...(project.data.stack.length > 0 ? { keywords: project.data.stack.join(", ") } : {}),
    ...(project.data.startDate
      ? { dateCreated: project.data.startDate.toISOString() }
      : {}),
    ...(project.data.endDate
      ? { dateModified: project.data.endDate.toISOString() }
      : {}),
    ...(project.data.repoUrl ? { codeRepository: project.data.repoUrl } : {}),
  }

  if (schemaType === "SoftwareApplication") {
    work.applicationCategory = project.data.category
    work.operatingSystem = "Web"
  }

  return [
    buildPersonSchema(site),
    work,
    buildBreadcrumbSchema(site, [
      { name: "Home", path: "/" },
      { name: "Projects", path: "/projects/" },
      { name: project.data.name, path: `/projects/${project.id}/` },
    ]),
  ]
}

export function buildMicroblogIndexSchema(
  site: URL | undefined,
): Record<string, unknown>[] {
  const pageUrl = toAbsoluteUrl("/microblog/", site)
  return [
    buildPersonSchema(site),
    {
      "@type": "Blog",
      name: `Microblog — ${PROFILE.name}`,
      description: "Short notes, code snippets, curated links, and build logs.",
      url: pageUrl,
      inLanguage: "en",
      isPartOf: { "@id": websiteId(site) },
      author: { "@id": personId(site) },
    },
    buildBreadcrumbSchema(site, [
      { name: "Home", path: "/" },
      { name: "Microblog", path: "/microblog/" },
    ]),
  ]
}

export function buildMicroblogPostSchema(
  site: URL | undefined,
  entry: MicroblogEntry,
  headline: string,
  description: string,
  ogImagePath: string,
): Record<string, unknown>[] {
  const pageUrl = toAbsoluteUrl(`/microblog/${entry.id}/`, site)
  const imageUrl = toAbsoluteUrl(ogImagePath, site)

  return [
    buildPersonSchema(site),
    {
      "@type": "BlogPosting",
      headline,
      description,
      url: pageUrl,
      mainEntityOfPage: pageUrl,
      image: imageUrl,
      inLanguage: "en",
      datePublished: entry.data.publishedAt.toISOString(),
      dateModified: (entry.data.updatedAt ?? entry.data.publishedAt).toISOString(),
      author: { "@id": personId(site) },
      publisher: { "@id": personId(site) },
      ...(entry.data.tags.length > 0 ? { keywords: entry.data.tags.join(", ") } : {}),
    },
    buildBreadcrumbSchema(site, [
      { name: "Home", path: "/" },
      { name: "Microblog", path: "/microblog/" },
      { name: headline, path: `/microblog/${entry.id}/` },
    ]),
  ]
}

export function buildThingsSchema(
  site: URL | undefined,
): Record<string, unknown>[] {
  const pageUrl = toAbsoluteUrl("/things/", site)
  return [
    buildPersonSchema(site),
    {
      "@type": "ProfilePage",
      name: `Things — ${PROFILE.name}`,
      description:
        "What I am working on now, the tools I use, interactive lab experiments, and direct links.",
      url: pageUrl,
      inLanguage: "en",
      isPartOf: { "@id": websiteId(site) },
      mainEntity: { "@id": personId(site) },
    },
    buildBreadcrumbSchema(site, [
      { name: "Home", path: "/" },
      { name: "Things", path: "/things/" },
    ]),
  ]
}
