import fs from "node:fs/promises"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { parse, parseFragment, serialize } from "parse5"

const CLIENT_HYDRATE_SCRIPT = `
import "@lit-labs/ssr-client/lit-element-hydrate-support.js";

if (typeof document !== "undefined" && !window.__crDsdSwapBound) {
  window.__crDsdSwapBound = true;
  document.addEventListener("astro:before-swap", (event) => {
    const nextDoc = event.newDocument;
    if (!nextDoc) return;
    nextDoc
      .querySelectorAll("template[shadowrootmode]")
      .forEach((tpl) => tpl.remove());
  });
}
`

/**
 * Recursively collects all `.html` file paths inside a directory.
 * @param {string} dir
 * @returns {Promise<string[]>}
 */
async function collectHtmlFiles(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true })
  const files = []

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      files.push(...(await collectHtmlFiles(fullPath)))
    } else if (entry.isFile() && entry.name.endsWith(".html")) {
      files.push(fullPath)
    }
  }

  return files
}

/**
 * Checks whether a parse5 element node already starts with a Declarative Shadow Root.
 * @param {import("parse5").DefaultTreeAdapterTypes.Element} node
 */
function hasDeclarativeShadowRoot(node) {
  const children = node.childNodes ?? []
  return children.some(
    (child) =>
      child.nodeName === "template" &&
      Array.isArray(child.attrs) &&
      child.attrs.some((attr) => attr.name === "shadowrootmode"),
  )
}

/**
 * Astro 7 integration that prerenders `@carlosreyesdev/ui` Lit components into
 * standard Declarative Shadow DOM (`<template shadowrootmode="open">`) during
 * static builds and wires `@lit-labs/ssr-client` hydration support on the client.
 *
 * @returns {import("astro").AstroIntegration}
 */
export function litDsdIntegration() {
  return {
    name: "hub-lit-dsd",
    hooks: {
      "astro:config:setup"({ injectScript }) {
        injectScript("page", CLIENT_HYDRATE_SCRIPT)
      },
      async "astro:build:done"({ dir, logger }) {
        await import("@lit-labs/ssr/lib/install-global-dom-shim.js")
        const { LitElementRenderer } = await import("@lit-labs/ssr")
        const { collectResult } = await import(
          "@lit-labs/ssr/lib/render-result.js"
        )
        await import("@carlosreyesdev/ui")

        const outDir = fileURLToPath(dir)
        const htmlFiles = await collectHtmlFiles(outDir)

        let totalElements = 0
        let modifiedFiles = 0

        /**
         * @param {import("parse5").DefaultTreeAdapterTypes.Element} node
         */
        const renderElement = async (node) => {
          const tagName = node.tagName
          const ctor = customElements.get(tagName)
          if (!ctor || !LitElementRenderer.matchesClass(ctor)) return false
          if (hasDeclarativeShadowRoot(node)) return false

          const renderer = new LitElementRenderer(tagName)
          for (const attr of node.attrs ?? []) {
            renderer.setAttribute(attr.name, attr.value)
          }
          renderer.connectedCallback()

          const renderInfo = {
            elementRenderers: [LitElementRenderer],
            customElementInstanceStack: [renderer],
            customElementHostStack: [renderer],
            eventTargetStack: [renderer.element],
            slotStack: [],
            deferHydration: false,
          }

          const shadowContents = renderer.renderShadow(renderInfo)
          if (!shadowContents) return false

          const shadowHtml = await collectResult(shadowContents)
          const mode = renderer.shadowRootOptions.mode ?? "open"
          const delegatesFocus = renderer.shadowRootOptions.delegatesFocus
            ? " shadowrootdelegatesfocus"
            : ""

          // Sync any default/reflected attributes added during SSR onto the host
          const existingAttrNames = new Set(
            (node.attrs ?? []).map((attr) => attr.name),
          )
          for (const attr of renderer.element?.attributes ?? []) {
            if (!existingAttrNames.has(attr.name)) {
              node.attrs.push({ name: attr.name, value: attr.value ?? "" })
              existingAttrNames.add(attr.name)
            }
          }

          const dsdFragment = parseFragment(
            `<template shadowrootmode="${mode}"${delegatesFocus}>${shadowHtml}</template>`,
          )
          const dsdTemplate = dsdFragment.childNodes[0]
          if (dsdTemplate) {
            dsdTemplate.parentNode = node
            node.childNodes = [dsdTemplate, ...(node.childNodes ?? [])]
            return true
          }
          return false
        }

        /**
         * @param {import("parse5").DefaultTreeAdapterTypes.ParentNode} parent
         */
        const walk = async (parent) => {
          const children = parent.childNodes
          if (!Array.isArray(children)) return 0

          let count = 0
          for (const child of children) {
            if (!("tagName" in child)) continue
            // Never descend into <template> contents (already rendered or inert)
            if (child.tagName === "template") continue

            // Process light-DOM children first so newly prepended DSD <template> is skipped
            count += await walk(child)

            if (child.tagName.startsWith("cr-")) {
              const rendered = await renderElement(child)
              if (rendered) count += 1
            }
          }
          return count
        }

        for (const filePath of htmlFiles) {
          const original = await fs.readFile(filePath, "utf8")
          if (!original.includes("<cr-")) continue

          const documentAst = parse(original)
          const count = await walk(documentAst)
          if (count > 0) {
            const output = serialize(documentAst)
            await fs.writeFile(filePath, output, "utf8")
            totalElements += count
            modifiedFiles += 1
          }
        }

        logger.info(
          `Prerendered Declarative Shadow DOM for ${totalElements} <cr-*> elements across ${modifiedFiles} HTML files.`,
        )
      },
    },
  }
}
