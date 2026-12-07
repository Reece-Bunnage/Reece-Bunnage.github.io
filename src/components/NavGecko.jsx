import { useState } from 'react'
import Gecko from './Gecko.jsx'

// A gecko clinging just under the navbar's bottom edge. Hover wiggles its
// tail; a click sends it scurrying off along the bar and back again.
export default function NavGecko() {
  const [running, setRunning] = useState(false)

  return (
    <button
      type="button"
      onClick={() => setRunning(true)}
      onAnimationEnd={(e) => e.animationName === 'gecko-scurry' && setRunning(false)}
      aria-label="A gecko. Click to make it scurry"
      title="Hi! Click me."
      className={`gecko-wiggle absolute right-6 top-full -mt-1 sm:right-16 ${running ? 'gecko-scurry' : ''}`}
    >
      <Gecko className="gecko-idle h-7 w-auto -scale-x-100 text-ground drop-shadow-sm" />
    </button>
  )
}
