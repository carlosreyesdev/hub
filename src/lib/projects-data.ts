import type { SerializedProject } from "@/lib/types"

export function readProjectsData(elementId: string): SerializedProject[] {
  const el = document.getElementById(elementId)
  if (!el?.textContent) return []

  try {
    const parsed: unknown = JSON.parse(el.textContent)
    return Array.isArray(parsed) ? (parsed as SerializedProject[]) : []
  } catch {
    return []
  }
}
