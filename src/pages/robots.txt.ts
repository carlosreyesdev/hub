import type { APIRoute } from "astro"
import { withBase } from "@/lib/paths"
import { resolveSiteUrl } from "@/lib/seo"

export const GET: APIRoute = ({ site }) => {
  const sitemapUrl = new URL(withBase("/sitemap-index.xml"), resolveSiteUrl(site))
  const body = `User-agent: *\nAllow: /\n\nSitemap: ${sitemapUrl.href}\n`

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  })
}
