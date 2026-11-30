/**
 * Extracts an optional `filename` (or `title`) attribute from a fenced code
 * block's raw meta string, e.g. `filename="/etc/keyd/default.conf"` or
 * `title="app.ts"`.
 *
 * @param {string | undefined} rawMeta
 * @returns {string | undefined}
 */
function parseFilenameFromMeta(rawMeta) {
  if (!rawMeta) return undefined
  const match = rawMeta.match(
    /(?:^|\s)(?:filename|title)=(?:"([^"]+)"|'([^']+)'|(\S+))/,
  )
  return match ? (match[1] ?? match[2] ?? match[3]) : undefined
}

/**
 * Counts rendered lines from Shiki's HAST `<pre><code>` tree so `<cr-code-block>`
 * can emit an exact `line-count` SSR hint for zero-shift Declarative Shadow DOM.
 *
 * @param {import("hast").Element} preNode
 * @param {string | undefined} source
 * @returns {number}
 */
function countCodeLines(preNode, source) {
  const codeNode = preNode.children?.find(
    (child) => child.type === "element" && child.tagName === "code",
  )

  if (codeNode && codeNode.type === "element") {
    let lineSpanCount = 0
    for (const child of codeNode.children ?? []) {
      if (child.type !== "element") continue
      const cls = child.properties?.className
      const hasLineClass = Array.isArray(cls)
        ? cls.includes("line")
        : typeof cls === "string"
          ? cls.split(/\s+/).includes("line")
          : false
      if (hasLineClass) lineSpanCount += 1
    }
    if (lineSpanCount > 0) return lineSpanCount
  }

  if (typeof source === "string") {
    const normalized = source.replace(/\n$/, "")
    return normalized.length > 0 ? normalized.split("\n").length : 0
  }

  return 0
}

/**
 * Shiki transformer that wraps highlighted Markdown/MDX `<pre><code>` blocks
 * inside `@carlosreyesdev/ui`'s slot-first `<cr-code-block>` component.
 *
 * @returns {import("shiki").ShikiTransformer}
 */
export function crCodeBlockTransformer() {
  return {
    name: "hub-cr-code-block",
    root(hast) {
      const preNode = hast.children?.find(
        (child) => child.type === "element" && child.tagName === "pre",
      )
      if (!preNode || preNode.type !== "element") return

      const rawLang =
        typeof this.options.lang === "string" ? this.options.lang.trim() : ""
      const language =
        rawLang && rawLang !== "plaintext" ? rawLang : undefined
      const filename = parseFilenameFromMeta(this.options.meta?.__raw)
      const lineCount = countCodeLines(preNode, this.source)

      /** @type {Record<string, string>} */
      const properties = {
        "data-copy-toast": "Code copied",
      }
      if (language) properties.language = language
      if (filename) properties.filename = filename
      if (lineCount > 0) properties["line-count"] = String(lineCount)

      hast.children = [
        {
          type: "element",
          tagName: "cr-code-block",
          properties,
          children: [preNode],
        },
      ]
    },
  }
}
