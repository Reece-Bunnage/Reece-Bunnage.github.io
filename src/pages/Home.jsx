import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import Hero from '../components/Hero.jsx'
import ProjectCard from '../components/ProjectCard.jsx'
import SectionHeading from '../components/SectionHeading.jsx'
import Reveal from '../components/Reveal.jsx'
import Band from '../components/Band.jsx'
import ContactCta from '../components/ContactCta.jsx'
import { featuredProjects, writing } from '../data/projects.js'
import { profile } from '../data/profile.js'

export default function Home() {
  useEffect(() => {
    document.title = `${profile.name} | ${profile.role}`
  }, [])

  return (
    <>
      <Hero />

      <Band tone="cream">
        <SectionHeading
          title="Featured Projects"
          subtitle="Client work, university systems, and things I built because I wanted them to exist."
        />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featuredProjects.map((project, i) => (
            <Reveal key={project.slug} delay={i * 0.08} className="h-full">
              <ProjectCard project={project} />
            </Reveal>
          ))}
        </div>
        <div className="mt-10 flex flex-col items-center gap-5">
          <Link to="/projects" className="btn-primary">
            View all projects
          </Link>
          {writing[0] && (
            <p className="max-w-xl text-center text-sm text-smoke-mid">
              Also writing:{' '}
              {writing[0].href ? (
                <a
                  href={writing[0].href}
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-ground underline decoration-steel
                             decoration-2 underline-offset-2 hover:decoration-ground"
                >
                  {writing[0].title}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              ) : (
                <Link
                  to={`/projects/${writing[0].slug}`}
                  className="font-semibold text-ground underline decoration-steel
                             decoration-2 underline-offset-2 hover:decoration-ground"
                >
                  {writing[0].title}
                </Link>
              )}
              : an introduction to security for new business owners, through
              the three little pigs.
            </p>
          )}
        </div>
      </Band>

      <ContactCta />
    </>
  )
}
