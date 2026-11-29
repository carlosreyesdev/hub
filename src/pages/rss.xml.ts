import rss from "@astrojs/rss"
import type { APIContext } from "astro"
import { getCollection } from "astro:content"
import { PROFILE, SITE_URL_DEFAULT } from "@/constants/profile"
import { stripMarkdownSummary } from "@/lib/content"
import { withBase } from "@/lib/paths"

export async function GET(context: APIContext) {
  const entries = (
    await getCollection("microblog", ({ data }) => !data.draft)
  ).sort((a, b) => b.data.publishedAt.valueOf() - a.data.publishedAt.valueOf())

  return rss({
    title: `${PROFILE.name} — Microblog`,
    description: PROFILE.tagline,
    site: context.site ?? SITE_URL_DEFAULT,
    items: entries.map((entry) => ({
      title: entry.data.title ?? `${entry.data.kind} — ${entry.id}`,
      pubDate: entry.data.publishedAt,
      description:
        stripMarkdownSummary(entry.body, 240) ||
        entry.data.linkTitle ||
        `${entry.data.kind} by ${PROFILE.name}`,
      categories: entry.data.tags,
      link: withBase(`/microblog/${entry.id}/`),
    })),
    customData: "<language>en-us</language>",
  })
}
