const rawBase = import.meta.env.BASE_URL || "/"
const normalizedBase = rawBase.endsWith("/") ? rawBase : `${rawBase}/`

export function withBase(path: string): string {
  if (/^(https?:|mailto:|tel:|#)/.test(path)) {
    return path
  }

  const cleaned = path.replace(/^\/+/, "")
  return `${normalizedBase}${cleaned}`
}
