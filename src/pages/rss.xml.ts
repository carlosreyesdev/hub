import rss from "@astrojs/rss"
import type { APIContext } from "astro"
import { getCollection } from "astro:content"
import { PROFILE } from "@/constants/profile"
import { withBase } from "@/lib/paths"

export async function GET(context: APIContext) {
  const entries = (
    await getCollection("microblog", ({ data }) => !data.draft)
  ).sort((a, b) => b.data.publishedAt.valueOf() - a.data.publishedAt.valueOf())

  return rss({
    title: `${PROFILE.name} — Microblog`,
    description: PROFILE.tagline,
    site: context.site ?? "https://carlosreyesdev.github.io",
    items: entries.map((entry) => ({
      title: entry.data.title ?? `${entry.data.kind} — ${entry.id}`,
      pubDate: entry.data.publishedAt,
      description: entry.body?.slice(0, 200) ?? "",
      link: withBase(`/microblog/${entry.id}/`),
    })),
    customData: "<language>en-us</language>",
  })
}
