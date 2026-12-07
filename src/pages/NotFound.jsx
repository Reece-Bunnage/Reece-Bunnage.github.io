import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import Gecko from '../components/Gecko.jsx'

export default function NotFound() {
  useEffect(() => {
    document.title = 'Page not found | Reece Bunnage'
  }, [])

  return (
    <section className="shell flex flex-col items-center justify-center py-28 text-center">
      <Gecko className="gecko-idle h-24 w-auto -rotate-12 text-ground sm:h-28" />
      <p className="mt-6 font-head text-6xl font-bold text-ground">404</p>
      <h1 className="mt-4">This page scurried off</h1>
      <p className="mt-4 max-w-md text-smoke-mid">
        The link may be out of date. Everything lives under Home, About, Projects,
        and Credentials.
      </p>
      <Link to="/" className="btn-primary mt-8">
        Back home
      </Link>
    </section>
  )
}
