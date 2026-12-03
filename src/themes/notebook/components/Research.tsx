import { LuArrowUpRight, LuBookOpen } from 'react-icons/lu'
import { publications, researchArchive } from '../../../data'
import Section from './Section'

export default function Research() {
  if (publications.length === 0) return null

  return (
    <Section
      id="research"
      title="Research"
      aside={`${publications.length} paper${publications.length > 1 ? 's' : ''}`}
    >
      <ol className="divide-y divide-line">
        {publications.map((p) => {
          const target = p.href ?? researchArchive.url
          return (
            <li key={p.id ?? p.title} className="px-4 py-4 transition-colors hover:bg-panel/60 sm:px-6">
              <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-muted">
                <span className="rounded-md bg-accent-soft px-2 py-0.5 text-accent">{p.kind}</span>
                {p.badge && (
                  <span className="rounded-md border border-line bg-panel px-2 py-0.5 text-ink">{p.badge}</span>
                )}
                {p.year && <span>{p.year}</span>}
                {p.doi && (
                  <a href={`https://doi.org/${p.doi}`} target="_blank" rel="noreferrer" className="link">
                    doi:{p.doi}
                  </a>
                )}
              </div>
              <h3 className="mt-2 font-serif text-[20px] leading-[1.2] text-balance sm:text-[22px]" lang="id">
                <a href={target} target="_blank" rel="noreferrer" className="group">
                  {p.title}
                  <LuArrowUpRight
                    className="ml-1 inline size-4 align-baseline text-faint transition-colors group-hover:text-ink"
                    aria-hidden="true"
                  />
                </a>
              </h3>
              <p className="mt-1 text-[13px] text-muted">
                <span className="italic">{p.venue}</span>
                {p.authors && (
                  <>
                    <span className="mx-1.5 text-faint">·</span>
                    {p.authors.split(', ').map((a, i, arr) => (
                      <span key={a}>
                        <span className={a.startsWith('Sarah') ? 'font-medium text-ink' : undefined}>{a}</span>
                        {i < arr.length - 1 && ', '}
                      </span>
                    ))}
                  </>
                )}
              </p>
              {p.summary && (
                <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-muted">{p.summary}</p>
              )}
            </li>
          )
        })}
      </ol>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-panel px-4 py-3.5 sm:px-6">
        <div className="flex items-center gap-2.5 text-[13px]">
          <LuBookOpen className="size-4 shrink-0 text-accent" aria-hidden="true" />
          <p className="text-muted">
            <span className="font-medium text-ink">{researchArchive.name}</span> — {researchArchive.blurb}
          </p>
        </div>
        <a
          href={researchArchive.url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 rounded-md border border-line bg-bg px-3 py-1.5 font-mono text-[12px] text-ink transition-colors hover:border-ink"
        >
          {researchArchive.domain}
          <LuArrowUpRight className="size-3.5" aria-hidden="true" />
        </a>
      </div>
    </Section>
  )
}
