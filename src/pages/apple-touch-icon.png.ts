import { readFile } from "node:fs/promises"
import path from "node:path"
import type { APIRoute } from "astro"
import sharp from "sharp"

export const GET: APIRoute = async () => {
  const svg = await readFile(path.resolve("public/favicon.svg"))
  const png = await sharp(svg).resize(180, 180).png().toBuffer()

  return new Response(new Uint8Array(png), {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  })
}
