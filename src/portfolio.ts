import {
  allProjects,
  experience,
  featured,
  more,
  profile,
  skills,
  type Project,
  type Role,
  type Skill,
} from './data'

type Body = {
  profile?: unknown
  projects?: { featured?: unknown; more?: unknown }
  experience?: unknown
  skills?: unknown
}

/** Replaces the bundled fallback with live portfolio data from Neon. */
export async function refreshPortfolio(): Promise<void> {
  try {
    const response = await fetch('/api/portfolio', {
      signal: AbortSignal.timeout(10000),
    })
    if (!response.ok) return
    const body = (await response.json()) as Body

    if (body.profile && typeof body.profile === 'object') {
      Object.assign(profile, body.profile as Partial<typeof profile>)
    }

    if (Array.isArray(body.projects?.featured) && Array.isArray(body.projects?.more)) {
      featured.splice(0, featured.length, ...(body.projects.featured as Project[]))
      more.splice(0, more.length, ...(body.projects.more as Project[]))
      allProjects.splice(0, allProjects.length, ...featured, ...more)
    }

    if (Array.isArray(body.experience)) {
      experience.splice(0, experience.length, ...(body.experience as Role[]))
    }

    if (Array.isArray(body.skills)) {
      skills.splice(0, skills.length, ...(body.skills as Skill[]))
    }
  } catch {
    // Keep the bundled copy when the API is unavailable (for example `pnpm dev`).
  }
}
