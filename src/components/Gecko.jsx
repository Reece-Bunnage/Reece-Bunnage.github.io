// A top-down gecko, facing right, drawn in the site's palette. Decorative:
// it is hidden from screen readers unless a `title` is given.
//
// The tail, eyes and feet carry class names (gecko-tail, gecko-eye) so CSS in
// index.css can animate them; see the .gecko rules there.

const TOES = [-38, 0, 38]

function Foot({ x, y, angle }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      {TOES.map((spread) => (
        <g key={spread} transform={`rotate(${spread})`}>
          <line x1="0" y1="0" x2="5.2" y2="0" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="5.6" cy="0" r="1.6" fill="currentColor" />
        </g>
      ))}
    </g>
  )
}

function Leg({ from, knee, foot, footAngle }) {
  return (
    <>
      <path
        d={`M${from[0]} ${from[1]} Q${knee[0]} ${knee[1]} ${foot[0]} ${foot[1]}`}
        fill="none"
        stroke="currentColor"
        strokeWidth="3.4"
        strokeLinecap="round"
      />
      <Foot x={foot[0]} y={foot[1]} angle={footAngle} />
    </>
  )
}

export default function Gecko({ className = '', title, spots = '#B4ECEB', eyes = '#05F2DB' }) {
  return (
    <svg
      viewBox="0 0 120 64"
      className={`gecko ${className}`}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : 'true'}
      aria-label={title}
    >
      {/* Tail: its own group so it can sway from the base. */}
      <g className="gecko-tail">
        <path
          d="M40 29 C28 27 20 30 13 37 C8 42 5 47 6 50 C7 52 9 51 10 49 C13 43 19 38 27 35 C32 33 36 33 40 35 Z"
          fill="currentColor"
        />
      </g>

      <Leg from={[46, 28]} knee={[41, 19]} foot={[36, 13]} footAngle={-120} />
      <Leg from={[46, 36]} knee={[41, 45]} foot={[36, 51]} footAngle={120} />
      <Leg from={[70, 27]} knee={[76, 19]} foot={[80, 12]} footAngle={-70} />
      <Leg from={[70, 37]} knee={[76, 45]} foot={[80, 52]} footAngle={70} />

      {/* Body, neck and head. */}
      <ellipse cx="58" cy="32" rx="20" ry="8" fill="currentColor" />
      <path
        d="M72 27.5 C78 25.5 83 25.5 87 25 C92 23 99 23.5 103.5 27 C106.5 29.5 106.5 34.5 103.5 37 C99 40.5 92 41 87 39 C83 38.5 78 38.5 72 36.5 Z"
        fill="currentColor"
      />

      {/* Spots along the back. */}
      <circle cx="50" cy="30" r="1.8" fill={spots} opacity="0.8" />
      <circle cx="58" cy="34.5" r="1.6" fill={spots} opacity="0.8" />
      <circle cx="65" cy="29.5" r="1.7" fill={spots} opacity="0.8" />
      <circle cx="31" cy="32" r="1.3" fill={spots} opacity="0.7" />

      {/* Eyes bulge out the sides of the head, as on a real gecko. */}
      <g className="gecko-eye">
        <circle cx="94" cy="24.6" r="3.2" fill={eyes} />
        <circle cx="94.6" cy="24.2" r="1.3" fill="#041e2e" />
      </g>
      <g className="gecko-eye">
        <circle cx="94" cy="39.4" r="3.2" fill={eyes} />
        <circle cx="94.6" cy="39.8" r="1.3" fill="#041e2e" />
      </g>
    </svg>
  )
}
