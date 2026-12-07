import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import ProjectVisual, { Glyph } from '../components/ProjectVisual.jsx'
import Gallery from '../components/Gallery.jsx'
import TechTags from '../components/TechTags.jsx'
import Reveal from '../components/Reveal.jsx'
import ContactCta from '../components/ContactCta.jsx'
import { getProject, projects } from '../data/projects.js'

function Bullets({ items }) {
  return (
    <ul className="mt-4 space-y-3">
      {items.map((bullet) => (
        <li
          key={bullet}
          className="relative pl-6 leading-relaxed text-smoke-dark
                     before:absolute before:left-0 before:top-2.5 before:h-2
                     before:w-2 before:rounded-full before:bg-steel"
        >
          {bullet}
        </li>
      ))}
    </ul>
  )
}

function FeatureHeading({ item, as: Heading = 'h3', className = '' }) {
  return (
    <div className="flex items-center gap-3">
      <span className="shrink-0 rounded-lg bg-mist/50 p-2 text-ground" aria-hidden="true">
        <Glyph icon={item.icon} className="h-5 w-5" />
      </span>
      <Heading className={`!pt-0 font-bold leading-snug ${className}`}>{item.title}</Heading>
    </div>
  )
}

// The reasoning behind one box, in a native modal dialog: Esc, the close
// button, or a click on the backdrop closes it, and focus returns to the box.
function FeatureDialog({ item, onClose }) {
  const ref = useRef(null)

  useEffect(() => {
    const dialog = ref.current
    if (item && !dialog.open) dialog.showModal()
    if (!item && dialog.open) dialog.close()
  }, [item])

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      aria-labelledby="feature-dialog-title"
      className="w-[min(42rem,calc(100vw-2rem))] max-h-[85vh] overflow-y-auto rounded-2xl bg-white p-0
                 text-left shadow-2xl backdrop:bg-ink/60"
    >
      {item && (
        <div className="p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div id="feature-dialog-title">
              <FeatureHeading item={item} as="h2" className="text-xl sm:text-2xl" />
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full px-3 py-1 font-head text-2xl leading-none text-smoke-mid hover:bg-cream hover:text-ink"
              aria-label="Close"
            >
              &times;
            </button>
          </div>
          <p className="mt-4 leading-relaxed text-smoke-dark">{item.text}</p>
          <h3 className="mt-6 !pt-0 font-head text-xs font-bold uppercase tracking-[0.2em] text-ground">
            Why I built it this way
          </h3>
          <ul className="mt-3 space-y-4">
            {item.decisions.map((d) => (
              <li key={d.choice} className="border-l-2 border-steel pl-4">
                <p className="font-head font-bold text-ink">{d.choice}</p>
                <p className="mt-1 text-sm leading-relaxed text-smoke-dark">{d.why}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </dialog>
  )
}

// A grid of small boxes, one per piece of work: a scannable alternative to
// paragraphs plus a bullet list. Each item is { icon, title, text }, plus
// optional `decisions: [{ choice, why }]`, which makes the box open a dialog.
function Features({ items }) {
  const [open, setOpen] = useState(null)
  const trigger = useRef(null)
  const close = () => {
    setOpen(null)
    trigger.current?.focus()
  }

  return (
    <>
      <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => {
          const body = (
            <>
              <FeatureHeading item={item} className="text-base sm:text-lg" />
              <p className="mt-3 text-sm leading-relaxed text-smoke-dark">{item.text}</p>
            </>
          )
          return (
            <li key={item.title} className="flex">
              {item.decisions?.length ? (
                <button
                  type="button"
                  onClick={(e) => {
                    trigger.current = e.currentTarget
                    setOpen(item)
                  }}
                  aria-haspopup="dialog"
                  className="group flex w-full flex-col rounded-xl border border-smoke-light p-5 text-left
                             transition hover:-translate-y-0.5 hover:border-steel hover:shadow-md
                             focus-visible:outline focus-visible:outline-2 focus-visible:outline-steel"
                >
                  {body}
                  <span className="mt-auto pt-4 font-head text-sm font-bold text-ground group-hover:text-ink">
                    Why I built it this way <span aria-hidden="true">&rarr;</span>
                  </span>
                </button>
              ) : (
                <div className="w-full rounded-xl border border-smoke-light p-5">{body}</div>
              )}
            </li>
          )
        })}
      </ul>
      <FeatureDialog item={open} onClose={close} />
    </>
  )
}

// The outcome up front, for someone skimming: one sentence on what changed
// and for whom, then the counts that back it. Only numbers from the write-up
// itself go in `stats`, with no estimated savings.
function Impact({ impact }) {
  return (
    <div className="mt-6 rounded-xl bg-cream p-5 sm:p-6">
      <p className="font-head text-xs font-bold uppercase tracking-[0.2em] text-ground">
        Impact
      </p>
      <p className="mt-2 text-lg leading-relaxed text-ink">{impact.text}</p>
      {impact.stats?.length > 0 && (
        <ul className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {impact.stats.map((stat) => (
            <li key={stat.label} className="border-l-2 border-steel pl-3">
              <p className="font-head text-3xl font-bold text-ground">{stat.value}</p>
              <p className="mt-1 text-sm leading-snug text-smoke-mid">{stat.label}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

// The highlighted closing statement: an `outcome` string, or a `takeaway`
// with a label ("Value Provided").
function Callout({ label, children }) {
  return (
    <p
      className="mt-8 rounded-xl border-l-4 border-ground bg-mist/25 p-5
                 font-head font-bold text-ground"
    >
      {label && <span className="text-ink">{label}: </span>}
      {children}
    </p>
  )
}

// One project inside a multi-project engagement. Same shape as a standalone
// project page, minus the visual. The glyph badge carries that job here.
function ProjectSection({ section, index }) {
  return (
    <Reveal delay={index * 0.06} className="mt-8">
      <section id={section.id} className="card scroll-mt-24">
        <div className="flex items-start gap-4">
          <span
            className="hidden shrink-0 rounded-xl bg-mist/50 p-2.5 text-ground sm:block"
            aria-hidden="true"
          >
            <Glyph icon={section.icon} className="h-7 w-7" />
          </span>
          <div>
            <p className="font-head text-sm font-bold text-steel">
              {String(index + 1).padStart(2, '0')}
            </p>
            <h2 className="!pt-0 mt-1 text-2xl sm:text-3xl">{section.title}</h2>
          </div>
        </div>

        <TechTags tags={section.tags} className="mt-5" />

        <p className="mt-6 border-l-2 border-steel pl-4 text-lg leading-relaxed text-ink">
          {section.summary}
        </p>

        {section.impact && <Impact impact={section.impact} />}

        <div className="prose-body mt-6">
          {section.body.map((paragraph) => (
            <p key={paragraph.slice(0, 40)}>{paragraph}</p>
          ))}
        </div>

        <h3 className="mt-8 !pt-0 text-lg sm:text-xl">{section.bulletsTitle}</h3>
        <Bullets items={section.bullets} />

        {section.takeaway && (
          <Callout label={section.takeaway.label}>{section.takeaway.text}</Callout>
        )}
      </section>
    </Reveal>
  )
}

export default function ProjectDetail() {
  const { slug } = useParams()
  const project = getProject(slug)

  useEffect(() => {
    if (project) document.title = `${project.title} | Reece Bunnage`
    // Hosted elsewhere: forward old links and bookmarks to the real page.
    if (project?.href) window.location.replace(project.href)
  }, [project])

  if (!project) return <Navigate to="/projects" replace />

  if (project.href) {
    return (
      <section className="shell py-32 text-center">
        <p className="text-smoke-mid">
          Taking you to{' '}
          <a href={project.href} className="font-semibold text-ground underline">
            {project.title}
          </a>
          &hellip;
        </p>
      </section>
    )
  }

  // "Next" cycles through the pages on this site, skipping anything that
  // only links out.
  const onSite = projects.filter((p) => !p.href)
  const next = onSite[(onSite.findIndex((p) => p.slug === slug) + 1) % onSite.length]
  const sections = project.sections ?? []

  return (
    <>
      <article className="shell py-12 sm:py-16">
        <Link
          to="/projects"
          className="font-head text-sm font-bold text-ground hover:text-ink"
        >
          <span aria-hidden="true">&larr;</span> All projects
        </Link>

        <Reveal className="mt-6">
          <div className="card">
            <p className="text-xs font-semibold uppercase tracking-wide text-smoke-mid">
              {project.context}
            </p>
            <h1 className="mt-2 text-3xl sm:text-4xl">{project.title}</h1>
            {project.meta && (
              <p className="mt-2 text-sm font-semibold text-smoke-mid">
                {project.meta}
              </p>
            )}
            <TechTags tags={project.tags} className="mt-5" />

            {project.gallery ? (
              <Gallery items={project.gallery} />
            ) : (
              <ProjectVisual
                project={project}
                className={`mt-8 w-full rounded-xl ${
                  // A logo needs far less room than a screenshot does.
                  project.logo ? 'h-40 sm:h-48' : 'h-56 sm:h-80'
                }`}
              />
            )}

            {project.impact && <Impact impact={project.impact} />}

            <div className="prose-body mt-8">
              {project.body.map((paragraph) => (
                <p key={paragraph.slice(0, 40)}>{paragraph}</p>
              ))}
            </div>

            {project.bullets?.length > 0 && (
              <>
                <h2 className="mt-8 text-xl sm:text-2xl">{project.bulletsTitle}</h2>
                <Bullets items={project.bullets} />
              </>
            )}

            {project.features?.length > 0 && (
              <>
                <h2 className="mt-8 text-xl sm:text-2xl">{project.featuresTitle}</h2>
                <Features items={project.features} />
              </>
            )}

            {project.outcome && <Callout>{project.outcome}</Callout>}

            {project.links.length > 0 && (
              <div className="mt-8 flex flex-wrap gap-4">
                {project.links.map((link) => (
                  <a
                    key={link.url}
                    href={link.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-ground px-5 py-2.5
                               font-head text-sm font-bold text-white transition hover:bg-ink"
                  >
                    {link.label} <span aria-hidden="true">&#8599;</span>
                  </a>
                ))}
              </div>
            )}

            {project.note && (
              <p className="mt-6 text-sm italic text-smoke-mid">{project.note}</p>
            )}

            {sections.length > 0 && (
              <nav aria-label="Projects on this page" className="mt-8 border-t border-smoke-light pt-6">
                <p className="text-xs font-semibold uppercase tracking-wide text-smoke-mid">
                  On this page
                </p>
                <ol className="mt-3 space-y-2">
                  {sections.map((section, i) => (
                    <li key={section.id}>
                      <a
                        href={`#${section.id}`}
                        className="font-head text-sm font-bold text-ground hover:text-ink"
                      >
                        <span className="text-steel">
                          {String(i + 1).padStart(2, '0')}.{' '}
                        </span>
                        {section.title}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            )}
          </div>
        </Reveal>

        {sections.map((section, i) => (
          <ProjectSection key={section.id} section={section} index={i} />
        ))}

        <div className="mt-8 text-right">
          <Link
            to={`/projects/${next.slug}`}
            className="font-head text-sm font-bold text-ground hover:text-ink"
          >
            Next: {next.title} <span aria-hidden="true">&rarr;</span>
          </Link>
        </div>
      </article>

      <ContactCta />
    </>
  )
}
