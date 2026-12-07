// A pickleball paddle and ball. The ball sits in its own group
// (.pickleball-ball) so CSS can bounce it; see index.css.
export default function PickleballIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 36 32" className={className} aria-hidden="true">
      <g transform="rotate(-24 13 14)">
        {/* Grip, then the paddle face with its edge guard. */}
        <rect x="10.6" y="19.5" width="4.8" height="11" rx="2" fill="#B4ECEB" />
        <rect x="10.6" y="22" width="4.8" height="1.1" fill="#6CA4AC" />
        <rect x="10.6" y="24.6" width="4.8" height="1.1" fill="#6CA4AC" />
        <rect x="10.6" y="27.2" width="4.8" height="1.1" fill="#6CA4AC" />
        <path
          d="M5.5 8 C5.5 3.5 8.5 1 13 1 C17.5 1 20.5 3.5 20.5 8 L20.5 18.5 C20.5 20 19.5 21 18 21 L8 21 C6.5 21 5.5 20 5.5 18.5 Z"
          fill="#05F2DB"
          stroke="#B4ECEB"
          strokeWidth="1.4"
        />
      </g>
      <g className="pickleball-ball">
        <circle cx="28" cy="24" r="5.5" fill="#F4D93A" stroke="#C9A800" strokeWidth="0.8" />
        <circle cx="26" cy="22.3" r="0.9" fill="#C9A800" />
        <circle cx="29.6" cy="22" r="0.9" fill="#C9A800" />
        <circle cx="27.4" cy="25.6" r="0.9" fill="#C9A800" />
        <circle cx="30.4" cy="25.8" r="0.8" fill="#C9A800" />
        <circle cx="25.2" cy="25.4" r="0.7" fill="#C9A800" />
      </g>
    </svg>
  )
}
