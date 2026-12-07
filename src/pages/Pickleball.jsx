import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'

// Pickleball Pong: pong on a top-down pickleball court, against the computer.
// Rally scoring to 11, win by 2. Mouse, touch, or arrow keys / WASD. Your
// paddle moves anywhere on your side, up to the net; moving into the ball as
// you hit it adds pace.
//
// Everything is drawn on one canvas at a fixed logical size and scaled with
// CSS; the game state lives in a ref so the animation loop never re-renders
// React. Only the score is mirrored into React state, for the live region.

const W = 880
const H = 400
const MARGIN = 22 // green surround around the blue court
const NET_X = W / 2
const KITCHEN = ((W / 2 - MARGIN) * 7) / 22 // non-volley zone, 7 ft of a 22 ft half

const PADDLE_H = 84
const PADDLE_W = 16
const PLAYER_X = 46 // where the player starts: the baseline
const PLAYER_MIN_X = PADDLE_W / 2 + 28 // leaves room for the grip
const PLAYER_MAX_X = NET_X - PADDLE_W / 2 - 6 // up to the net, never over it
const CPU_X = W - 46
const BALL_R = 9

const SERVE_SPEED = 360
const MAX_SPEED = 980
const SPEED_UP = 1.08
const PLAYER_KEY_SPEED = 560
const SMASH = 0.35 // share of the paddle's forward speed passed to the ball
const WIN_AT = 11

const COLORS = {
  surround: '#3B7A57',
  court: '#2C6E9B',
  kitchen: '#2A6590',
  line: '#F4F7F5',
  net: '#1D2B33',
  player: '#05F2DB',
  cpu: '#F28B50',
  edge: '#041e2e',
  grip: '#041e2e',
  ball: '#F4D93A',
  hole: '#C9A800',
}

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v))

function newGame() {
  return {
    phase: 'ready', // ready | playing | point | over
    message: 'Click, tap, or press Space to serve',
    pauseUntil: 0,
    server: 'player',
    score: { player: 0, cpu: 0 },
    player: { x: PLAYER_X, y: H / 2, prevX: PLAYER_X, vx: 0, targetX: null, targetY: null },
    cpu: { y: H / 2, aimError: 0 },
    ball: { x: PLAYER_X + 30, y: H / 2, vx: 0, vy: 0, spin: 0 },
    keys: { up: false, down: false, left: false, right: false },
    hits: 0,
  }
}

function placeForServe(g) {
  const fromPlayer = g.server === 'player'
  g.ball = {
    x: fromPlayer ? g.player.x + PADDLE_W / 2 + BALL_R + 4 : CPU_X - PADDLE_W / 2 - BALL_R - 4,
    y: fromPlayer ? g.player.y : g.cpu.y,
    vx: 0,
    vy: 0,
    spin: g.ball.spin,
  }
  g.hits = 0
}

function serve(g) {
  const dir = g.server === 'player' ? 1 : -1
  const angle = (Math.random() * 0.7 - 0.35) // radians, a gentle diagonal
  g.ball.vx = Math.cos(angle) * SERVE_SPEED * dir
  g.ball.vy = Math.sin(angle) * SERVE_SPEED
  g.cpu.aimError = (Math.random() - 0.5) * 50
  g.phase = 'playing'
  g.message = ''
}

function winner(score) {
  const { player, cpu } = score
  if ((player >= WIN_AT || cpu >= WIN_AT) && Math.abs(player - cpu) >= 2) {
    return player > cpu ? 'player' : 'cpu'
  }
  return null
}

// Returns true when the ball meets this paddle, and sends it back with an
// angle that depends on where it hit the face. The check compares last
// frame's positions with this frame's, for the ball and the paddle both, so
// neither a fast ball nor a paddle charging forward can pass straight through.
// A paddle moving into the ball (paddleVx toward the net) adds pace.
function hitPaddle(g, paddle, dir, prevBallX) {
  const b = g.ball
  const half = dir > 0 ? PADDLE_W / 2 : -PADDLE_W / 2
  const face = paddle.x + half
  const prevFace = paddle.prevX + half
  const crossing = dir > 0
    ? b.x - BALL_R <= face && prevBallX - BALL_R >= prevFace - 2
    : b.x + BALL_R >= face && prevBallX + BALL_R <= prevFace + 2
  if (!crossing || Math.abs(b.y - paddle.y) > PADDLE_H / 2 + BALL_R) return false

  const offset = clamp((b.y - paddle.y) / (PADDLE_H / 2), -1, 1)
  const push = Math.max(0, paddle.vx * dir) * SMASH
  const speed = Math.min(Math.hypot(b.vx, b.vy) * SPEED_UP + push, MAX_SPEED)
  const angle = offset * (Math.PI / 3.4)
  b.vx = Math.cos(angle) * speed * dir
  b.vy = Math.sin(angle) * speed
  b.x = face + BALL_R * dir
  g.hits += 1
  return true
}

function update(g, dt, now) {
  // Player paddle: the pointer sets a target, keys move it directly. It
  // moves anywhere on the player's side of the net.
  const p = g.player
  p.prevX = p.x
  const follow = Math.min(1, dt * 18)
  if (p.targetX != null) p.x += (p.targetX - p.x) * follow
  if (p.targetY != null) p.y += (p.targetY - p.y) * follow
  if (g.keys.up) p.y -= PLAYER_KEY_SPEED * dt
  if (g.keys.down) p.y += PLAYER_KEY_SPEED * dt
  if (g.keys.left) p.x -= PLAYER_KEY_SPEED * dt
  if (g.keys.right) p.x += PLAYER_KEY_SPEED * dt
  p.x = clamp(p.x, PLAYER_MIN_X, PLAYER_MAX_X)
  p.y = clamp(p.y, PADDLE_H / 2, H - PADDLE_H / 2)
  // Serves come from the baseline, as in real pickleball: until the player
  // serves, the paddle can only slide along it.
  if (g.phase === 'ready' && g.server === 'player') {
    p.x = PLAYER_X
    p.prevX = PLAYER_X
  }
  p.vx = dt > 0 ? (p.x - p.prevX) / dt : 0

  // Computer paddle: follows the ball when it is coming its way, drifts home
  // otherwise. It speeds up over a rally, but never quite perfectly.
  const b = g.ball
  const coming = b.vx > 0 && b.x > W * 0.3
  const target = coming ? b.y + g.cpu.aimError : H / 2
  const cpuSpeed = 215 + Math.min(g.hits, 12) * 11
  const diff = target - g.cpu.y
  g.cpu.y += clamp(diff, -cpuSpeed * dt, cpuSpeed * dt)
  g.cpu.y = clamp(g.cpu.y, PADDLE_H / 2, H - PADDLE_H / 2)

  if (g.phase === 'ready' || g.phase === 'over') {
    if (g.phase === 'ready') placeForServe(g)
    return null
  }
  if (g.phase === 'point') {
    if (now >= g.pauseUntil) {
      g.phase = 'ready'
      g.message = g.server === 'player' ? 'Your serve: click, tap, or press Space' : 'Computer serving...'
      placeForServe(g)
      if (g.server === 'cpu') g.autoServeAt = now + 900
    }
    return null
  }
  return step(g, dt, now)
}

function step(g, dt, now) {
  const b = g.ball
  const prevBallX = b.x
  b.x += b.vx * dt
  b.y += b.vy * dt
  b.spin += (Math.hypot(b.vx, b.vy) * dt) / BALL_R

  if (b.y < BALL_R) {
    b.y = BALL_R
    b.vy = Math.abs(b.vy)
  } else if (b.y > H - BALL_R) {
    b.y = H - BALL_R
    b.vy = -Math.abs(b.vy)
  }

  if (hitPaddle(g, g.player, 1, prevBallX)) {
    g.cpu.aimError = (Math.random() - 0.5) * (60 + Math.min(g.hits, 10) * 10)
  }
  hitPaddle(g, { x: CPU_X, prevX: CPU_X, y: g.cpu.y, vx: 0 }, -1, prevBallX)

  let scorer = null
  if (b.x < -BALL_R * 2) scorer = 'cpu'
  if (b.x > W + BALL_R * 2) scorer = 'player'
  if (!scorer) return null

  g.score[scorer] += 1
  g.server = scorer
  const won = winner(g.score)
  if (won) {
    g.phase = 'over'
    g.message = won === 'player' ? 'You win! Click to play again' : 'Computer wins. Click to play again'
  } else {
    g.phase = 'point'
    g.pauseUntil = now + 800
    g.message = scorer === 'player' ? 'Point!' : 'Computer’s point'
  }
  return scorer
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
}

function drawCourt(ctx) {
  ctx.fillStyle = COLORS.surround
  ctx.fillRect(0, 0, W, H)
  ctx.fillStyle = COLORS.court
  ctx.fillRect(MARGIN, MARGIN, W - MARGIN * 2, H - MARGIN * 2)
  ctx.fillStyle = COLORS.kitchen
  ctx.fillRect(NET_X - KITCHEN, MARGIN, KITCHEN * 2, H - MARGIN * 2)

  ctx.strokeStyle = COLORS.line
  ctx.lineWidth = 3
  ctx.strokeRect(MARGIN, MARGIN, W - MARGIN * 2, H - MARGIN * 2)
  ctx.beginPath()
  // Kitchen (non-volley) lines, then the centerlines of each service court.
  ctx.moveTo(NET_X - KITCHEN, MARGIN)
  ctx.lineTo(NET_X - KITCHEN, H - MARGIN)
  ctx.moveTo(NET_X + KITCHEN, MARGIN)
  ctx.lineTo(NET_X + KITCHEN, H - MARGIN)
  ctx.moveTo(MARGIN, H / 2)
  ctx.lineTo(NET_X - KITCHEN, H / 2)
  ctx.moveTo(NET_X + KITCHEN, H / 2)
  ctx.lineTo(W - MARGIN, H / 2)
  ctx.stroke()

  // Net: posts, mesh, and the white tape along the top.
  ctx.fillStyle = COLORS.net
  ctx.fillRect(NET_X - 5, MARGIN - 12, 10, 10)
  ctx.fillRect(NET_X - 5, H - MARGIN + 2, 10, 10)
  ctx.strokeStyle = 'rgba(29, 43, 51, 0.55)'
  ctx.lineWidth = 1
  for (let y = MARGIN; y < H - MARGIN; y += 8) {
    ctx.beginPath()
    ctx.moveTo(NET_X - 3, y)
    ctx.lineTo(NET_X + 3, y + 8)
    ctx.moveTo(NET_X + 3, y)
    ctx.lineTo(NET_X - 3, y + 8)
    ctx.stroke()
  }
  ctx.fillStyle = COLORS.line
  ctx.fillRect(NET_X - 1.5, MARGIN - 4, 3, H - MARGIN * 2 + 8)
}

function drawPaddle(ctx, x, y, color, gripSide) {
  // Grip sticks out toward the player's own baseline.
  ctx.fillStyle = COLORS.grip
  roundRect(ctx, gripSide < 0 ? x - PADDLE_W / 2 - 22 : x + PADDLE_W / 2 - 2, y - 5, 24, 10, 4)
  ctx.fill()
  ctx.fillStyle = color
  ctx.strokeStyle = COLORS.edge
  ctx.lineWidth = 3
  roundRect(ctx, x - PADDLE_W / 2, y - PADDLE_H / 2, PADDLE_W, PADDLE_H, 7)
  ctx.fill()
  ctx.stroke()
}

function drawBall(ctx, b) {
  ctx.save()
  ctx.translate(b.x, b.y)
  // Soft shadow, then the ball with its holes turning as it spins.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.18)'
  ctx.beginPath()
  ctx.ellipse(3, 5, BALL_R, BALL_R * 0.6, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.rotate(b.spin)
  ctx.fillStyle = COLORS.ball
  ctx.beginPath()
  ctx.arc(0, 0, BALL_R, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = COLORS.hole
  for (const [hx, hy] of [[-3.5, -3], [3, -3.5], [0, 1], [-4, 3.5], [4, 3]]) {
    ctx.beginPath()
    ctx.arc(hx, hy, 1.4, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()
}

function draw(ctx, g) {
  drawCourt(ctx)
  drawPaddle(ctx, g.player.x, g.player.y, COLORS.player, -1)
  drawPaddle(ctx, CPU_X, g.cpu.y, COLORS.cpu, 1)
  drawBall(ctx, g.ball)

  ctx.textAlign = 'center'
  ctx.fillStyle = 'rgba(255,255,255,0.9)'
  ctx.font = 'bold 34px Ubuntu, system-ui, sans-serif'
  ctx.fillText(String(g.score.player), NET_X - 60, 60)
  ctx.fillText(String(g.score.cpu), NET_X + 60, 60)

  if (g.message) {
    ctx.font = 'bold 20px Ubuntu, system-ui, sans-serif'
    const width = ctx.measureText(g.message).width + 36
    ctx.fillStyle = 'rgba(4, 30, 46, 0.78)'
    roundRect(ctx, NET_X - width / 2, H / 2 + 50, width, 40, 20)
    ctx.fill()
    ctx.fillStyle = '#ffffff'
    ctx.fillText(g.message, NET_X, H / 2 + 77)
  }
}

export default function Pickleball() {
  const canvasRef = useRef(null)
  const gameRef = useRef(newGame())
  const [score, setScore] = useState({ player: 0, cpu: 0 })
  const [status, setStatus] = useState('')

  useEffect(() => {
    document.title = 'Pickleball Pong | Reece Bunnage'
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = W * dpr
    canvas.height = H * dpr
    ctx.scale(dpr, dpr)

    let frame
    let last = performance.now()
    const loop = (now) => {
      const g = gameRef.current
      const dt = Math.min((now - last) / 1000, 1 / 30)
      last = now
      if (g.phase === 'ready' && g.server === 'cpu' && g.autoServeAt && now >= g.autoServeAt) {
        g.autoServeAt = 0
        serve(g)
      }
      const scorer = update(g, dt, now)
      if (scorer) {
        setScore({ ...g.score })
        setStatus(g.phase === 'over' ? g.message : `${scorer === 'player' ? 'Your' : 'Computer’s'} point. ${g.score.player} to ${g.score.cpu}.`)
      }
      draw(ctx, g)
      frame = requestAnimationFrame(loop)
    }
    frame = requestAnimationFrame(loop)

    const press = () => {
      const g = gameRef.current
      if (g.phase === 'over') {
        gameRef.current = newGame()
        setScore({ player: 0, cpu: 0 })
        setStatus('New game.')
        return
      }
      if (g.phase === 'ready' && g.server === 'player') serve(g)
    }

    // The pointer sets where the paddle heads; past the net it just waits there.
    const aim = (e) => {
      const rect = canvas.getBoundingClientRect()
      const p = gameRef.current.player
      p.targetX = ((e.clientX - rect.left) / rect.width) * W
      p.targetY = ((e.clientY - rect.top) / rect.height) * H
    }
    const onPointerMove = (e) => aim(e)
    const onPointerDown = (e) => {
      aim(e)
      press()
    }
    const KEYS = {
      ArrowUp: 'up', w: 'up', W: 'up',
      ArrowDown: 'down', s: 'down', S: 'down',
      ArrowLeft: 'left', a: 'left', A: 'left',
      ArrowRight: 'right', d: 'right', D: 'right',
    }
    const onKey = (down) => (e) => {
      const g = gameRef.current
      if (KEYS[e.key]) g.keys[KEYS[e.key]] = down
      else if (down && (e.key === ' ' || e.key === 'Enter')) press()
      else return
      g.player.targetX = null
      g.player.targetY = null
      e.preventDefault()
    }
    const onKeyDown = onKey(true)
    const onKeyUp = onKey(false)

    canvas.addEventListener('pointermove', onPointerMove)
    canvas.addEventListener('pointerdown', onPointerDown)
    canvas.addEventListener('keydown', onKeyDown)
    canvas.addEventListener('keyup', onKeyUp)
    return () => {
      cancelAnimationFrame(frame)
      canvas.removeEventListener('pointermove', onPointerMove)
      canvas.removeEventListener('pointerdown', onPointerDown)
      canvas.removeEventListener('keydown', onKeyDown)
      canvas.removeEventListener('keyup', onKeyUp)
    }
  }, [])

  return (
    <section className="shell py-12 sm:py-16">
      <Link to="/" className="font-head text-sm font-bold text-ground hover:text-ink">
        <span aria-hidden="true">&larr;</span> Back to the site
      </Link>
      <h1 className="mt-4">Pickleball Pong</h1>
      <p className="mt-3 max-w-2xl text-smoke-mid">
        You&rsquo;re the teal paddle. Move it anywhere on your side, up to the net, with your
        mouse, a finger, or the arrow keys, and click, tap, or press Space to serve. Rally
        scoring to {WIN_AT}, win by 2. Hit the ball off the edge of your paddle to angle it, or
        rush the net as you swing to hit it harder.
      </p>

      <div className="mt-6 overflow-hidden rounded-2xl shadow-lg shadow-ink/20">
        <canvas
          ref={canvasRef}
          tabIndex={0}
          aria-label={`Pickleball Pong game. You ${score.player}, computer ${score.cpu}. Use the arrow keys to move and Space to serve.`}
          className="block aspect-[880/400] w-full touch-none select-none focus-visible:outline
                     focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-accent"
        />
      </div>
      <p className="sr-only" aria-live="polite">
        {status}
      </p>
      <p className="mt-3 text-sm text-smoke-mid">
        Keyboard: click the court first (or tab to it), then use the arrow keys or W, A, S, D.
      </p>
    </section>
  )
}
