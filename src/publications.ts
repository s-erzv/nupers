import { publications, type Publication } from './data'

/** Replaces the bundled fallback with live published research from Neon. */
export async function refreshPublications(): Promise<void> {
  try {
    const response = await fetch('/api/research', {
      signal: AbortSignal.timeout(10000),
    })
    if (!response.ok) return
    const body = (await response.json()) as { publications?: unknown }
    if (!Array.isArray(body.publications)) return
    publications.splice(0, publications.length, ...(body.publications as Publication[]))
  } catch {
    // Keep the bundled copy when the API is unavailable (for example `pnpm dev`).
  }
}
