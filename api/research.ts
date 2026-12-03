import type { IncomingMessage, ServerResponse } from 'node:http'
import { Pool } from 'pg'

type Row = {
  id: string
  title: string
  type: string
  abstract: string | null
  keywords: unknown
  authors: unknown
  venue_name: string | null
  index_level: string | null
  published_at: string | null
  doi: string | null
  public_url: string | null
}

type Publication = {
  id: string
  title: string
  venue: string
  year: string
  authors: string
  kind: 'Journal' | 'Conference'
  summary?: string
  badge?: string
  keywords?: string[]
  doi?: string
  href?: string
  cite: { apa: string; bibtex: string }
}

const KIND: Record<string, Publication['kind']> = {
  paper_jurnal: 'Journal',
  paper_konferensi: 'Conference',
}

let pool: Pool | null = null

function db(): Pool {
  const url = process.env.NUSEA_DATABASE_URL ?? process.env.DATABASE_URL
  if (!url) throw new Error('NUSEA_DATABASE_URL is not set')
  pool ??= new Pool({ connectionString: url, max: 1 })
  return pool
}

function stringList(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((entry): entry is string => typeof entry === 'string')
    : []
}

function yearOf(value: string | null): string {
  return value && /^\d{4}/.test(value) ? value.slice(0, 4) : ''
}

function cite(
  authors: string[],
  year: string,
  title: string,
  venue: string,
  doi: string | undefined,
): Publication['cite'] {
  const names = authors.join(', ')
  const apa = `${names} (${year}). ${title}. ${venue}.${doi ? ` https://doi.org/${doi}` : ''}`
  const parts = authors[0]?.trim().split(/\s+/) ?? []
  const surname = parts[parts.length - 1] || 'paper'
  const key = `${surname}${year}${title.split(/\s+/)[0] ?? ''}`
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
  const bibtex = [
    `@article{${key},`,
    `  title   = {${title}},`,
    `  author  = {${authors.join(' and ')}},`,
    `  journal = {${venue}},`,
    `  year    = {${year}}${doi ? ',' : ''}`,
    ...(doi ? [`  doi     = {${doi}}`] : []),
    '}',
  ].join('\n')
  return { apa, bibtex }
}

function toPublication(row: Row): Publication | null {
  const kind = KIND[row.type]
  if (!kind) return null

  const authors = stringList(row.authors)
  const keywords = stringList(row.keywords)
  const venue = row.venue_name ?? 'Independent'
  const year = yearOf(row.published_at)
  const doi = row.doi ?? undefined
  const href = row.public_url ?? (doi ? `https://doi.org/${doi}` : undefined)
  const badge =
    row.index_level && row.index_level !== 'tidak_terindeks'
      ? row.index_level
      : undefined

  return {
    id: row.id,
    title: row.title,
    venue,
    year,
    authors: authors.join(', '),
    kind,
    summary: row.abstract ?? undefined,
    badge,
    keywords: keywords.length > 0 ? keywords : undefined,
    doi,
    href,
    cite: cite(authors, year, row.title, venue, doi),
  }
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
    const { rows } = await db().query<Row>(
      `select r.id, r.title, r.type, r.abstract, r.keywords, r.authors,
              v.name as venue_name, v.index_level,
              r.published_at, r.doi, r.public_url
       from nusea.public_research r
       left join nusea.public_venues v on v.id = r.venue_id
       where r.type in ('paper_jurnal', 'paper_konferensi')
       order by r.published_at desc nulls last, r.id`,
    )
    const publications = rows
      .map(toPublication)
      .filter((entry): entry is Publication => entry !== null)

    res.statusCode = 200
    res.setHeader('content-type', 'application/json; charset=utf-8')
    res.setHeader('cache-control', 'public, s-maxage=60, stale-while-revalidate=300')
    res.end(JSON.stringify({ publications }))
  } catch (error) {
    console.error('[research]', error)
    res.statusCode = 500
    res.setHeader('content-type', 'application/json; charset=utf-8')
    res.end(JSON.stringify({ error: 'Research is unavailable.' }))
  }
}
