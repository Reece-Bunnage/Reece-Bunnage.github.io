import { Link } from 'react-router-dom'
import { profile } from '../data/profile.js'
import SocialLinks from './SocialLinks.jsx'
import Gecko from './Gecko.jsx'
import PickleballIcon from './PickleballIcon.jsx'

// Little three-toed prints, alternating sides, fading out behind the gecko.
function Footprints() {
  const prints = Array.from({ length: 7 }, (_, i) => ({ x: 6 + i * 14, up: i % 2 === 0 }))
  return (
    <svg viewBox="0 0 104 20" className="h-6 w-auto text-steel" aria-hidden="true">
      {prints.map(({ x, up }, i) => (
        <g
          key={x}
          transform={`translate(${x} ${up ? 6 : 14}) rotate(90)`}
          opacity={0.2 + (i / prints.length) * 0.6}
        >
          {[-35, 0, 35].map((a) => (
            <circle key={a} cx={3 * Math.sin((a * Math.PI) / 180)} cy={-3 * Math.cos((a * Math.PI) / 180)} r="1.1" fill="currentColor" />
          ))}
          <circle cx="0" cy="0.4" r="1.6" fill="currentColor" />
        </g>
      ))}
    </svg>
  )
}

// A gecko walking along the footer's divider, trailing footprints.
function GeckoTrail() {
  return (
    <div
      className="pointer-events-none absolute left-4 top-0 flex -translate-y-1/2 items-center sm:left-8"
      aria-hidden="true"
    >
      <Footprints />
      <Gecko className="gecko-idle -ml-1 h-8 w-auto text-steel" spots="#1C5B74" />
    </div>
  )
}

export default function Footer() {
  return (
    <footer className="bg-ink">
      <div className="shell flex flex-col items-center gap-6 py-10 sm:flex-row sm:justify-between">
        <div className="text-center sm:text-left">
          <p className="font-head text-base font-bold text-white">{profile.name}</p>
          <p className="mt-1 text-sm text-mist">
            {profile.role} &middot; {profile.location}
          </p>
        </div>
        <SocialLinks onDark />
      </div>
      <div className="shell relative border-t border-white/10 py-5">
        <GeckoTrail />
        <Link
          to="/play"
          aria-label="Play Pickleball Pong"
          title="Play Pickleball Pong?"
          className="pickleball-link absolute right-24 top-0 -translate-y-1/2 rounded-full p-1
                     transition hover:scale-110 focus-visible:outline focus-visible:outline-2
                     focus-visible:outline-accent sm:right-32"
        >
          <PickleballIcon className="h-9 w-auto" />
        </Link>
        <p className="text-center text-xs text-steel">
          Built with React, Vite, and Tailwind CSS. &nbsp;
          <Link to="/projects" className="text-accent hover:underline">
            See the projects
          </Link>
          .
        </p>
      </div>
    </footer>
  )
}
