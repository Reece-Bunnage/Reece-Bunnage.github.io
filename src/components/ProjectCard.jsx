import { Link } from 'react-router-dom'
import ProjectVisual from './ProjectVisual.jsx'
import TechTags from './TechTags.jsx'

const CARD_CLASS = `group flex h-full flex-col overflow-hidden rounded-2xl border
  border-smoke-light bg-white shadow-sm transition duration-300
  hover:-translate-y-1 hover:border-steel hover:shadow-lg hover:shadow-ink/15`

// A project with an `href` lives elsewhere (e.g. an article on LinkedIn): its
// card opens that page in a new tab instead of a detail page on this site.
export default function ProjectCard({ project, compact = false }) {
  const content = (
    <>
      <ProjectVisual
        project={project}
        className={compact ? 'h-32 w-full' : 'h-44 w-full'}
      />
      <div className="flex flex-1 flex-col p-6">
        <p className="text-xs font-semibold uppercase tracking-wide text-smoke-mid">
          {project.context}
        </p>
        <h3 className="mt-1 !pt-0 text-lg transition group-hover:text-ink sm:text-xl">
          {project.title}
        </h3>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-smoke-mid">
          {project.summary}
        </p>
        {!compact && <TechTags tags={project.tags.slice(0, 4)} className="mt-4" />}
        <span className="mt-4 font-head text-sm font-bold text-ground transition group-hover:text-ink">
          {project.href ? (
            <>
              {project.hrefLabel || 'Read it'} <span aria-hidden="true">&#8599;</span>
              <span className="sr-only"> (opens in a new tab)</span>
            </>
          ) : (
            <>
              Read more <span aria-hidden="true">&rarr;</span>
            </>
          )}
        </span>
      </div>
    </>
  )

  return project.href ? (
    <a href={project.href} target="_blank" rel="noreferrer" className={CARD_CLASS}>
      {content}
    </a>
  ) : (
    <Link to={`/projects/${project.slug}`} className={CARD_CLASS}>
      {content}
    </Link>
  )
}
