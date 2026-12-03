import type { IncomingMessage, ServerResponse } from 'node:http'
import { Pool } from 'pg'

type ProjectRow = { slug: string; featured: boolean; data: Record<string, unknown> }
type ExperienceRow = { id: string; data: Record<string, unknown> }
type SkillRow = { name: string; skill_group: string }
type ProfileRow = { data: Record<string, unknown> }

let pool: Pool | null = null

function db(): Pool {
  const url = process.env.NUSEA_DATABASE_URL ?? process.env.DATABASE_URL
  if (!url) throw new Error('NUSEA_DATABASE_URL is not set')
  pool ??= new Pool({ connectionString: url, max: 1 })
  return pool
}

export default async function handler(
  req: IncomingMessage,
  res: ServerResponse,
): Promise<void> {
  if (req.method !== 'GET') {
    res.statusCode = 405
    res.setHeader('allow', 'GET')
    res.end(JSON.stringify({ error: 'Method not allowed.' }))
    return
  }

  try {
    const client = db()
    const [projects, experience, skills, profile] = await Promise.all([
      client.query<ProjectRow>(
        'select slug, featured, data from nusea.public_projects order by sort, slug',
      ),
      client.query<ExperienceRow>(
        'select id, data from nusea.public_experience order by sort, id',
      ),
      client.query<SkillRow>(
        'select name, skill_group from nusea.public_skills order by sort, name',
      ),
      client.query<ProfileRow>('select data from nusea.public_profile limit 1'),
    ])

    const toProject = (row: ProjectRow) => ({ ...row.data, slug: row.slug })
    const body = {
      profile: profile.rows[0]?.data ?? null,
      projects: {
        featured: projects.rows.filter((row) => row.featured).map(toProject),
        more: projects.rows.filter((row) => !row.featured).map(toProject),
      },
      experience: experience.rows.map((row) => row.data),
      skills: skills.rows.map((row) => ({ name: row.name, group: row.skill_group })),
    }

    res.statusCode = 200
    res.setHeader('content-type', 'application/json; charset=utf-8')
    res.setHeader('cache-control', 'public, s-maxage=60, stale-while-revalidate=300')
    res.end(JSON.stringify(body))
  } catch (error) {
    console.error('[portfolio]', error)
    res.statusCode = 500
    res.setHeader('content-type', 'application/json; charset=utf-8')
    res.end(JSON.stringify({ error: 'Portfolio is unavailable.' }))
  }
}
