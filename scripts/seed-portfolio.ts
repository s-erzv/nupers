// Seeds nusea.portfolio_* from the bundled fallback in src/data.ts.
// Run once with an owner connection string; existing rows are never overwritten.
//   NUSEA_OWNER_DATABASE_URL=postgresql://... node scripts/seed-portfolio.ts
import { Pool } from 'pg'
import { experience, featured, more, profile, skills } from '../src/data.ts'

const url = process.env.NUSEA_OWNER_DATABASE_URL
if (!url) throw new Error('NUSEA_OWNER_DATABASE_URL is not set')

const slug = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80)

const pool = new Pool({ connectionString: url, max: 1 })

try {
  for (const [index, project] of [...featured, ...more].entries()) {
    const isFeatured = index < featured.length
    await pool.query(
      `insert into nusea.portfolio_projects (slug, featured, sort, data)
       values ($1, $2, $3, $4::jsonb)
       on conflict (slug) do nothing`,
      [project.slug, isFeatured, index, JSON.stringify(project)],
    )
  }

  const ids = new Set<string>()
  for (const [index, role] of experience.entries()) {
    const base = slug(`${role.org}-${role.title}`) || `role-${index}`
    let id = base
    for (let n = 2; ids.has(id); n++) id = `${base}-${n}`
    ids.add(id)
    await pool.query(
      `insert into nusea.portfolio_experience (id, sort, data)
       values ($1, $2, $3::jsonb)
       on conflict (id) do nothing`,
      [id, index, JSON.stringify(role)],
    )
  }

  for (const [index, skill] of skills.entries()) {
    await pool.query(
      `insert into nusea.portfolio_skills (name, skill_group, sort)
       values ($1, $2, $3)
       on conflict (name) do nothing`,
      [skill.name, skill.group, index],
    )
  }

  await pool.query(
    `insert into nusea.portfolio_profile (id, data)
     values ('profile', $1::jsonb)
     on conflict (id) do nothing`,
    [JSON.stringify(profile)],
  )

  const counts = await pool.query(
    `select
       (select count(*) from nusea.portfolio_projects)::int as projects,
       (select count(*) from nusea.portfolio_experience)::int as experience,
       (select count(*) from nusea.portfolio_skills)::int as skills`,
  )
  console.log(counts.rows[0])
} finally {
  await pool.end()
}
