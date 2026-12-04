import { defineCollection, reference } from "astro:content"
import { file, glob } from "astro/loaders"
import { z } from "astro/zod"

const projects = defineCollection({
  loader: glob({
    pattern: "[^_]*/index.{md,mdx}",
    base: "./src/content/projects",
    generateId: ({ entry }) => entry.replace(/\/index\.(md|mdx)$/, ""),
  }),
  schema: ({ image }) =>
    z.object({
      name: z.string(),
      category: z.string(),
      kind: z
        .enum(["product", "client", "open-source"])
        .default("product"),
      summary: z.string(),
      status: z.enum(["live", "building", "discontinued", "replaced"]),
      role: z.string().optional(),
      stack: z.array(z.string()).default([]),
      startDate: z.coerce.date().optional(),
      endDate: z.coerce.date().optional(),
      url: z.url().optional(),
      repoUrl: z.url().optional(),
      archiveUrl: z.url().optional(),
      cover: image().optional(),
      gallery: z
        .array(
          z.object({
            image: image(),
            alt: z.string(),
            caption: z.string().optional(),
          }),
        )
        .default([]),
      order: z.number().default(0),
    }),
})

const microblog = defineCollection({
  loader: glob({ pattern: "**/[^_]*.{md,mdx}", base: "./src/content/microblog" }),
  schema: z.object({
    title: z.string().optional(),
    kind: z.enum(["note", "snippet", "link", "log"]).default("note"),
    publishedAt: z.coerce.date(),
    updatedAt: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]),
    linkUrl: z.url().optional(),
    linkTitle: z.string().optional(),
    language: z.string().optional(),
    project: reference("projects").optional(),
    pinned: z.boolean().default(false),
    draft: z.boolean().default(false),
  }),
})

const now = defineCollection({
  loader: glob({ pattern: "now.md", base: "./src/content/things" }),
  schema: z.object({
    updatedAt: z.coerce.date(),
    location: z.string(),
    status: z.string(),
    focus: z.array(
      z.object({
        label: z.string(),
        detail: z.string(),
      }),
    ),
  }),
})

function parseOrderedJsonArray(text: string): Record<string, unknown>[] {
  const items = JSON.parse(text) as Record<string, unknown>[]
  return items.map((item, index) => ({ ...item, order: index }))
}

const uses = defineCollection({
  loader: file("./src/content/things/uses.json", {
    parser: parseOrderedJsonArray,
  }),
  schema: z.object({
    id: z.string(),
    category: z.string(),
    summary: z.string(),
    items: z.array(
      z.object({
        name: z.string(),
        role: z.string(),
        note: z.string().optional(),
        url: z.url().optional(),
      }),
    ),
    order: z.number().default(0),
  }),
})

const experiments = defineCollection({
  loader: file("./src/content/things/experiments.json", {
    parser: parseOrderedJsonArray,
  }),
  schema: z.object({
    id: z.string(),
    name: z.string(),
    description: z.string(),
    status: z.enum(["active", "prototype", "archived"]).default("prototype"),
    tags: z.array(z.string()).default([]),
    url: z.url().optional(),
    repoUrl: z.url().optional(),
    log: reference("microblog").optional(),
    order: z.number().default(0),
  }),
})

export const collections = {
  projects,
  microblog,
  now,
  uses,
  experiments,
}
