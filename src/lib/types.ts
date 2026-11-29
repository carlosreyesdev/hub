import type { CommandItem } from "@carlosreyesdev/ui/command"

export type SearchIndexAction =
  | { type: "route"; href: string }
  | { type: "external"; href: string }
  | { type: "theme" }
  | { type: "copy-email"; value: string }

export interface SearchIndexItem extends CommandItem {
  group: string
  action: SearchIndexAction
}

export interface SerializedProject {
  id: string
  name: string
  category: string
  kind: string
  summary: string
  rawStatus: string
  statusLabel: string
  statusVariant: string
  statusDot: boolean
  role: string
  year: string
  stack: string[]
  url: string | null
  repoUrl: string | null
  archiveUrl: string | null
  detailHref: string
}
