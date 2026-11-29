import rss from "@astrojs/rss"
import type { APIContext } from "astro"
import { PROFILE } from "@/constants/profile"
import {
  getChronologicalMicroblog,
  getMicroblogDescription,
  getMicroblogTitle,
} from "@/lib/content"
import { withBase } from "@/lib/paths"
import { resolveSiteUrl } from "@/lib/seo"

export async function GET(context: APIContext) {
  const entries = await getChronologicalMicroblog()

  return rss({
    title: `${PROFILE.name} — Microblog`,
    description: PROFILE.tagline,
    site: resolveSiteUrl(context.site),
    items: entries.map((entry) => ({
      title: getMicroblogTitle(entry),
      pubDate: entry.data.publishedAt,
      description: getMicroblogDescription(entry, 240),
      categories: entry.data.tags,
      link: withBase(`/microblog/${entry.id}/`),
    })),
    customData: "<language>en-us</language>",
  })
}
