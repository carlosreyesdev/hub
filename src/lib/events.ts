export interface HubEventMap {
  "hub:open-command": undefined
  "hub:toggle-theme": undefined
  "hub:inspect-project": { id: string }
}

type VoidHubEvent = {
  [K in keyof HubEventMap]: HubEventMap[K] extends undefined ? K : never
}[keyof HubEventMap]

type DetailHubEvent = Exclude<keyof HubEventMap, VoidHubEvent>

export function emitHubEvent<K extends VoidHubEvent>(name: K): void
export function emitHubEvent<K extends DetailHubEvent>(
  name: K,
  detail: HubEventMap[K],
): void
export function emitHubEvent<K extends keyof HubEventMap>(
  name: K,
  detail?: HubEventMap[K],
): void {
  window.dispatchEvent(new CustomEvent(name, { detail }))
}

export function onHubEvent<K extends keyof HubEventMap>(
  name: K,
  listener: (detail: HubEventMap[K]) => void,
  signal?: AbortSignal,
): void {
  window.addEventListener(
    name,
    (event: Event) => {
      listener((event as CustomEvent<HubEventMap[K]>).detail)
    },
    signal ? { signal } : undefined,
  )
}
