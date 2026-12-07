import { useEffect } from 'react'

// A small burst of sparks and a ring wherever someone clicks or taps.
// Purely decorative: the elements ignore the pointer, so clicks still land on
// whatever is underneath, and nothing renders for people who ask the OS for
// reduced motion.
const COLORS = ['#05F2DB', '#1C5B74', '#6CA4AC', '#05F2DB', '#041e2e'] // accent, ground, steel, accent, ink
const SPARKS = 12

function piece(x, y, size, styles) {
  const el = document.createElement('span')
  el.setAttribute('aria-hidden', 'true')
  Object.assign(el.style, {
    position: 'fixed',
    left: `${x - size / 2}px`,
    top: `${y - size / 2}px`,
    width: `${size}px`,
    height: `${size}px`,
    borderRadius: '9999px',
    pointerEvents: 'none',
    zIndex: '9999',
    ...styles,
  })
  document.body.appendChild(el)
  return el
}

function burst(x, y) {
  const ring = piece(x, y, 16, { border: `3px solid ${COLORS[1]}` })
  ring
    .animate(
      [
        { transform: 'scale(0.4)', opacity: 1 },
        { transform: 'scale(3.4)', opacity: 0 },
      ],
      { duration: 650, easing: 'cubic-bezier(.2,.7,.3,1)' },
    )
    .finished.then(() => ring.remove())

  for (let i = 0; i < SPARKS; i += 1) {
    const angle = (i / SPARKS) * Math.PI * 2 + (Math.random() - 0.5) * 0.6
    const distance = 34 + Math.random() * 32
    const dx = Math.cos(angle) * distance
    const dy = Math.sin(angle) * distance
    const size = 6 + Math.random() * 5
    const spark = piece(x, y, size, { background: COLORS[i % COLORS.length] })
    spark
      .animate(
        [
          { transform: 'translate(0, 0) scale(1)', opacity: 1 },
          { transform: `translate(${dx}px, ${dy}px) scale(0.9)`, opacity: 0.9, offset: 0.6 },
          // A little drop at the end, like confetti settling.
          { transform: `translate(${dx * 1.1}px, ${dy * 1.1 + 14}px) scale(0.3)`, opacity: 0 },
        ],
        { duration: 650 + Math.random() * 200, easing: 'cubic-bezier(.15,.8,.3,1)' },
      )
      .finished.then(() => spark.remove())
  }
}

export default function ClickBurst() {
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onPointerDown = (e) => {
      if (reduced.matches || e.button !== 0 || !e.isPrimary) return
      burst(e.clientX, e.clientY)
    }
    window.addEventListener('pointerdown', onPointerDown, { passive: true })
    return () => window.removeEventListener('pointerdown', onPointerDown)
  }, [])

  return null
}
