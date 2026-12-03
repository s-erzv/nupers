import { publications, researchArchive } from '../../../data'
import { tiltHandlers } from '../tilt'

export default function Publications() {
  if (publications.length === 0) return null
  const [lead, ...rest] = publications

  return (
    <section id="research" className="section">
      <div className="section-head">
        <h2>Research</h2>
        <p>
          {publications.length} paper{publications.length > 1 ? 's' : ''} on fintech, Web3, AI security and digital trust.
          Full abstracts and notes live on{' '}
          <a className="pub-inline-link" href={researchArchive.url} target="_blank" rel="noreferrer">
            {researchArchive.name}
          </a>
          .
        </p>
      </div>

      <article className="pub">
        <a
          className="paper"
          href={lead.href ?? researchArchive.url}
          target="_blank"
          rel="noreferrer"
          aria-label={`Open the paper: ${lead.title}`}
          {...tiltHandlers(14)}
        >
          <span className="paper-sheet paper-sheet--back" aria-hidden="true" />
          <span className="paper-sheet" aria-hidden="true">
            <span className="paper-venue">{lead.venue}</span>
            <span className="paper-title">{lead.title}</span>
            <span className="paper-authors">{lead.authors}</span>
            <span className="paper-lines">
              {Array.from({ length: 9 }).map((_, i) => (
                <span key={i} style={{ width: `${[100, 94, 98, 88, 100, 76, 96, 90, 60][i]}%` }} />
              ))}
            </span>
            {lead.year && <span className="paper-seal">{lead.year}</span>}
          </span>
        </a>
        <div className="pub-body">
          <div className="pub-tags">
            <span className="pub-kind">{lead.kind}</span>
            {lead.badge && <span className="pub-badge">{lead.badge}</span>}
            {lead.year && <span className="pub-year">{lead.year}</span>}
          </div>
          <h3 className="pub-title" lang="id">
            {lead.title}
          </h3>
          <p className="pub-venue">
            <em>{lead.venue}</em>
          </p>
          {lead.authors && <p className="pub-authors">{lead.authors}</p>}
          {lead.summary && <p className="pub-summary pub-summary--clamp">{lead.summary}</p>}
          <div className="pub-actions">
            <a
              className="btn btn--primary btn--sm"
              href={lead.href ?? researchArchive.url}
              target="_blank"
              rel="noreferrer"
            >
              {lead.href ? 'Read the paper' : `View on ${researchArchive.name}`}
            </a>
            {lead.doi && (
              <a className="pub-doi" href={`https://doi.org/${lead.doi}`} target="_blank" rel="noreferrer">
                DOI {lead.doi}
              </a>
            )}
          </div>
        </div>
      </article>

      {rest.length > 0 && (
        <ol className="pub-grid">
          {rest.map((p) => (
            <li key={p.id ?? p.title} className="pub-card">
              <div className="pub-tags">
                <span className="pub-kind">{p.kind}</span>
                {p.badge && <span className="pub-badge">{p.badge}</span>}
                {p.year && <span className="pub-year">{p.year}</span>}
              </div>
              <h3 className="pub-card-title" lang="id">
                <a href={p.href ?? researchArchive.url} target="_blank" rel="noreferrer">
                  {p.title}
                </a>
              </h3>
              <p className="pub-card-meta">
                <em>{p.venue}</em>
                {p.authors && ` · ${p.authors}`}
              </p>
              {p.summary && <p className="pub-card-summary">{p.summary}</p>}
              <div className="pub-card-foot">
                <a className="pub-doi" href={p.href ?? researchArchive.url} target="_blank" rel="noreferrer">
                  {p.href ? 'Read paper ↗' : `Details on ${researchArchive.name} ↗`}
                </a>
                {p.doi && (
                  <a className="pub-doi" href={`https://doi.org/${p.doi}`} target="_blank" rel="noreferrer">
                    DOI {p.doi}
                  </a>
                )}
              </div>
            </li>
          ))}
        </ol>
      )}

      <div className="nusea-bar">
        <div>
          <p className="nusea-title">Explore the full research hub on {researchArchive.name}</p>
          <p className="nusea-sub">{researchArchive.blurb}</p>
        </div>
        <a className="btn btn--ghost btn--sm" href={researchArchive.url} target="_blank" rel="noreferrer">
          Open {researchArchive.domain} ↗
        </a>
      </div>
    </section>
  )
}
