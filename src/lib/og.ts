import { readFile } from "node:fs/promises"
import path from "node:path"
import satori, { type Font } from "satori"
import sharp from "sharp"
import { PROFILE } from "@/constants/profile"

export interface OgCardInput {
  eyebrow: string
  title: string
  description: string
  badge?: {
    label: string
    tone: "mint" | "violet" | "warning" | "muted"
  }
  tags?: string[]
  footerPath: string
  preview?: {
    filePath: string
    kind: "avatar" | "cover"
  }
}

interface VNode {
  type: string
  props: Record<string, unknown>
}

const WIDTH = 1200
const HEIGHT = 630

const COLORS = {
  bg: "#0a0a0a",
  surface: "#121212",
  surfaceElevated: "#1b1b1b",
  border: "#2b2b2b",
  borderStrong: "#464d54",
  text: "#ffffff",
  textSecondary: "#bcc6cf",
  textMuted: "#8c98a4",
  mint: "#33dfbd",
  violet: "#a491f5",
  warning: "#f5b942",
} as const

let fontsPromise: Promise<Font[]> | null = null
let logoDataUriPromise: Promise<string> | null = null

function loadFonts(): Promise<Font[]> {
  if (!fontsPromise) {
    const load = (relPath: string) => readFile(path.resolve(relPath))
    fontsPromise = Promise.all([
      load("node_modules/@fontsource/roboto/files/roboto-latin-400-normal.woff"),
      load("node_modules/@fontsource/roboto/files/roboto-latin-700-normal.woff"),
      load(
        "node_modules/@fontsource/roboto-mono/files/roboto-mono-latin-400-normal.woff",
      ),
      load(
        "node_modules/@fontsource/roboto-mono/files/roboto-mono-latin-500-normal.woff",
      ),
      load(
        "node_modules/@fontsource/roboto-mono/files/roboto-mono-latin-700-normal.woff",
      ),
    ]).then(([r400, r700, rm400, rm500, rm700]) => [
      { name: "Roboto", data: r400, weight: 400, style: "normal" },
      { name: "Roboto", data: r700, weight: 700, style: "normal" },
      { name: "Roboto Mono", data: rm400, weight: 400, style: "normal" },
      { name: "Roboto Mono", data: rm500, weight: 500, style: "normal" },
      { name: "Roboto Mono", data: rm700, weight: 700, style: "normal" },
    ])
  }
  return fontsPromise
}

function loadLogoDataUri(): Promise<string> {
  if (!logoDataUriPromise) {
    logoDataUriPromise = readFile(path.resolve("public/favicon.svg"))
      .then((svg) => sharp(svg).resize(96, 96).png().toBuffer())
      .then((buf) => `data:image/png;base64,${buf.toString("base64")}`)
  }
  return logoDataUriPromise
}

async function loadPreviewDataUri(
  filePath: string,
  kind: "avatar" | "cover",
): Promise<string> {
  const width = kind === "avatar" ? 240 : 420
  const height = kind === "avatar" ? 240 : 280
  const buf = await sharp(filePath)
    .resize(width, height, {
      fit: "cover",
      position: kind === "avatar" ? "center" : "top",
    })
    .jpeg({ quality: 88 })
    .toBuffer()
  return `data:image/jpeg;base64,${buf.toString("base64")}`
}

function truncateText(text: string, max: number): string {
  const clean = text.replace(/\s+/g, " ").trim()
  if (clean.length <= max) return clean
  return `${clean.slice(0, max - 1).trimEnd()}…`
}

function badgeColor(tone: "mint" | "violet" | "warning" | "muted"): string {
  switch (tone) {
    case "mint":
      return COLORS.mint
    case "violet":
      return COLORS.violet
    case "warning":
      return COLORS.warning
    case "muted":
      return COLORS.textMuted
  }
}

function h(
  type: string,
  props: Record<string, unknown>,
  ...children: (VNode | string | null | undefined | false)[]
): VNode {
  const flat = children.filter(
    (c): c is VNode | string => c !== null && c !== undefined && c !== false,
  )
  return {
    type,
    props: {
      ...props,
      ...(flat.length === 1
        ? { children: flat[0] }
        : flat.length > 1
          ? { children: flat }
          : {}),
    },
  }
}

export async function renderOgPng(input: OgCardInput): Promise<Buffer> {
  const [fonts, logoUri, previewUri] = await Promise.all([
    loadFonts(),
    loadLogoDataUri(),
    input.preview
      ? loadPreviewDataUri(input.preview.filePath, input.preview.kind)
      : Promise.resolve(null),
  ])

  const hasCover = input.preview?.kind === "cover" && Boolean(previewUri)
  const hasAvatar = input.preview?.kind === "avatar" && Boolean(previewUri)
  const titleText = truncateText(input.title, hasCover ? 48 : 64)
  const descText = truncateText(input.description, hasCover ? 155 : 210)
  const visibleTags = (input.tags ?? []).slice(0, hasCover ? 4 : 6)

  const titleSize =
    titleText.length > 36 ? 42 : titleText.length > 24 ? 50 : 58

  const tree = h(
    "div",
    {
      style: {
        width: WIDTH,
        height: HEIGHT,
        display: "flex",
        flexDirection: "column",
        backgroundColor: COLORS.bg,
        color: COLORS.text,
        fontFamily: "Roboto",
        borderTop: `4px solid ${COLORS.mint}`,
        boxSizing: "border-box",
      },
    },
    h(
      "div",
      {
        style: {
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          flex: 1,
          padding: "40px 56px 44px 56px",
          boxSizing: "border-box",
        },
      },
      // Top bar: brand + eyebrow + optional status badge
      h(
        "div",
        {
          style: {
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            paddingBottom: "22px",
            borderBottom: `1px solid ${COLORS.border}`,
          },
        },
        h(
          "div",
          {
            style: {
              display: "flex",
              alignItems: "center",
              gap: "16px",
            },
          },
          h("img", {
            src: logoUri,
            width: 38,
            height: 38,
            style: { display: "flex" },
          }),
          h(
            "div",
            {
              style: {
                display: "flex",
                alignItems: "center",
                gap: "12px",
                fontFamily: "Roboto Mono",
                fontSize: "20px",
                fontWeight: 500,
                color: COLORS.textSecondary,
              },
            },
            h("span", { style: { color: COLORS.text } }, PROFILE.name),
            h("span", { style: { color: COLORS.borderStrong } }, "/"),
            h("span", { style: { color: COLORS.mint } }, input.eyebrow),
          ),
        ),
        input.badge
          ? h(
              "div",
              {
                style: {
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  padding: "8px 14px",
                  backgroundColor: COLORS.surface,
                  border: `1px solid ${COLORS.border}`,
                  fontFamily: "Roboto Mono",
                  fontSize: "16px",
                  fontWeight: 500,
                  color: badgeColor(input.badge.tone),
                },
              },
              h("div", {
                style: {
                  width: "8px",
                  height: "8px",
                  backgroundColor: badgeColor(input.badge.tone),
                },
              }),
              h("span", {}, input.badge.label),
            )
          : null,
      ),

      // Center content row
      h(
        "div",
        {
          style: {
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "44px",
            flex: 1,
            paddingTop: "24px",
            paddingBottom: "24px",
          },
        },
        h(
          "div",
          {
            style: {
              display: "flex",
              flexDirection: "column",
              gap: "18px",
              flex: 1,
            },
          },
          h(
            "div",
            {
              style: {
                display: "flex",
                fontFamily: "Roboto Mono",
                fontSize: `${titleSize}px`,
                fontWeight: 700,
                lineHeight: 1.12,
                letterSpacing: "-0.02em",
                color: COLORS.text,
              },
            },
            titleText,
          ),
          h(
            "div",
            {
              style: {
                display: "flex",
                fontSize: "24px",
                lineHeight: 1.45,
                color: COLORS.textSecondary,
              },
            },
            descText,
          ),
          visibleTags.length > 0
            ? h(
                "div",
                {
                  style: {
                    display: "flex",
                    flexWrap: "wrap",
                    gap: "10px",
                    paddingTop: "4px",
                  },
                },
                ...visibleTags.map((tag) =>
                  h(
                    "div",
                    {
                      style: {
                        display: "flex",
                        padding: "6px 12px",
                        backgroundColor: COLORS.surface,
                        border: `1px solid ${COLORS.border}`,
                        fontFamily: "Roboto Mono",
                        fontSize: "15px",
                        color: COLORS.textMuted,
                      },
                    },
                    tag,
                  ),
                ),
              )
            : null,
        ),

        hasAvatar && previewUri
          ? h(
              "div",
              {
                style: {
                  display: "flex",
                  padding: "8px",
                  backgroundColor: COLORS.surface,
                  border: `1px solid ${COLORS.border}`,
                  flexShrink: 0,
                },
              },
              h("img", {
                src: previewUri,
                width: 220,
                height: 220,
                style: { display: "flex", objectFit: "cover" },
              }),
            )
          : null,

        hasCover && previewUri
          ? h(
              "div",
              {
                style: {
                  display: "flex",
                  flexDirection: "column",
                  backgroundColor: COLORS.surface,
                  border: `1px solid ${COLORS.border}`,
                  flexShrink: 0,
                  overflow: "hidden",
                },
              },
              h("img", {
                src: previewUri,
                width: 420,
                height: 280,
                style: { display: "flex", objectFit: "cover" },
              }),
            )
          : null,
      ),

      // Footer bar
      h(
        "div",
        {
          style: {
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            paddingTop: "20px",
            borderTop: `1px solid ${COLORS.border}`,
            fontFamily: "Roboto Mono",
            fontSize: "18px",
            color: COLORS.textMuted,
          },
        },
        h("span", { style: { color: COLORS.textSecondary } }, input.footerPath),
        h("span", {}, `@${PROFILE.handle}`),
      ),
    ),
  )

  const svg = await satori(tree as Parameters<typeof satori>[0], {
    width: WIDTH,
    height: HEIGHT,
    fonts,
  })

  return sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toBuffer()
}
