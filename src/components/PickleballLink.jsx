import { Link } from 'react-router-dom'
import PickleballIcon from './PickleballIcon.jsx'

// The paddle icon that opens Pickleball Pong. Its ball hops on hover or
// focus (.pickleball-link in index.css).
export default function PickleballLink({ className = '' }) {
  return (
    <Link
      to="/play"
      aria-label="Play Pickleball Pong"
      title="Play Pickleball Pong?"
      className={`pickleball-link rounded-full p-1 transition hover:scale-110
                  focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent ${className}`}
    >
      <PickleballIcon className="h-8 w-auto" />
    </Link>
  )
}
