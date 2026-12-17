import { useEffect, useRef, useState } from 'react'
import portrait from '../assets/vivek.webp'
import cutout from '../assets/vivek-cutout.webp'
import { CROP, VIEW_H, VIEW_W, allPoints, centre, drawOutline, faceBottom, faceTop, outlinePoints, placeOnDemo, prefersStill, prepare } from '../face'

// Timeline of the scan, in milliseconds
const SWEEP = 1100
const TURN = 3000
const OUTLINE_FROM = 1900
const OUTLINE_TO = 2900
const FOUND = 3000
const FLY_FROM = 3900
const FLY = 1500

// The head stays bright while the rest dims. Hair, ears and cheeks come from the cutout's own
// edge; below the nose the jaw landmarks separate the face from the neck.
const JAW_FROM = centre[1] + 3
const jaw = outlinePoints(0)
  .filter(([, y]) => y > JAW_FROM)
  .map(([x, y]) => `${centre[0] + (x - centre[0]) * 1.07} ${centre[1] + (y - centre[1]) * 1.07}`)
const HEAD = `M0 0H${VIEW_W}V${JAW_FROM}L${jaw.join('L')}L0 ${JAW_FROM}Z`

const clamp = (n) => Math.max(0, Math.min(n, 1))
const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2)

const STATUS = {
  idle: '',
  scanning: 'Analyzing',
  found: '36 points found',
  flying: '',
}

const FacePortrait = () => {
  const [phase, setPhase] = useState('idle')
  const cardRef = useRef(null)
  const scanRef = useRef(null)
  const flightRef = useRef(null)
  const stopRef = useRef(null)

  useEffect(() => () => stopRef.current?.(), [])

  // Recorded before scrolling, so the Back button returns to the photo.
  const markPlace = () => window.location.hash !== '#angelic' && window.history.pushState(null, '', '#angelic')

  const arrive = () => {
    const section = document.getElementById('angelic')
    markPlace()
    section.scrollIntoView({ behavior: 'instant' })
    section.querySelector('.project-text h3').focus({ preventScroll: true })
  }

  const run = () => {
    const card = cardRef.current
    const demo = document.getElementById('angelic-photo')
    const section = document.getElementById('angelic')
    let raf = 0
    let timer = 0
    let current = 'scanning'
    let fromY = 0
    const offset =
      parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) +
      parseFloat(getComputedStyle(section).scrollMarginTop)
    const start = performance.now()

    const go = (next) => {
      if (current === next) return
      current = next
      setPhase(next)
    }

    const stop = () => {
      cancelAnimationFrame(raf)
      clearTimeout(timer)
      window.removeEventListener('wheel', stop)
      window.removeEventListener('touchmove', stop)
      prepare(scanRef.current)
      prepare(flightRef.current)
      card.style.transform = ''
      stopRef.current = null
      if (current === 'flying') demo.dispatchEvent(new Event('face-cancelled'))
      setPhase('idle')
    }
    stopRef.current = stop
    // If the visitor scrolls, they are in charge: end the sequence.
    window.addEventListener('wheel', stop, { passive: true })
    window.addEventListener('touchmove', stop, { passive: true })
    setPhase('scanning')
    // On small screens the button can be in view while the face is not.
    if (card.getBoundingClientRect().top < 64) card.scrollIntoView({ block: 'start' })

    const drawScan = (t) => {
      const { ctx, width } = prepare(scanRef.current)
      const unit = width / VIEW_W
      const yaw = Math.sin(clamp(t / TURN) * Math.PI * 2) * 0.35
      card.style.transform = `rotateY(${yaw}rad)`

      const sweepY = faceTop - 4 + (faceBottom - faceTop + 8) * ease(clamp(t / SWEEP))
      const fade = 1 - clamp((t - OUTLINE_FROM) / 700)
      if (fade > 0) {
        ctx.fillStyle = `rgba(255,255,255,${0.9 * fade})`
        allPoints(yaw * 0.5).forEach(([x, y]) => {
          if (y < sweepY) ctx.fillRect(x * unit - 0.8, y * unit - 0.8, 1.6, 1.6)
        })
      }
      if (t < SWEEP) {
        ctx.fillStyle = '#ffb81c'
        ctx.fillRect((centre[0] - 21) * unit, sweepY * unit, 42 * unit, 2)
      }
      const points = outlinePoints(yaw * 0.5).map(([x, y]) => [x * unit, y * unit])
      const shown = Math.round(clamp((t - OUTLINE_FROM) / (OUTLINE_TO - OUTLINE_FROM)) * points.length)
      drawOutline(ctx, points.slice(0, shown), { line: 1.5, dot: 2.6, closed: shown === points.length })
    }

    if (prefersStill()) {
      drawScan(TURN)
      setPhase('found')
      timer = setTimeout(() => {
        stop()
        arrive()
      }, 1800)
      return
    }

    const tick = (time) => {
      const t = Math.max(time - start, 0)
      if (t < FLY_FROM) {
        if (t >= FOUND) go('found')
        drawScan(t)
      } else {
        if (current !== 'flying') {
          go('flying')
          markPlace()
          fromY = window.scrollY
          prepare(scanRef.current)
          card.style.transform = ''
          demo.dispatchEvent(new Event('face-incoming'))
        }
        const p = ease(clamp((t - FLY_FROM) / FLY))
        const toY = section.getBoundingClientRect().top + window.scrollY - offset
        window.scrollTo({ top: fromY + (toY - fromY) * p, behavior: 'instant' })

        // Carry the outline from the photo to its place in the Angelic project.
        const photo = card.getBoundingClientRect()
        const points = outlinePoints(Math.sin(p * Math.PI) * 0.4)
        const from = points.map(([x, y]) => [
          photo.left + (x / VIEW_W) * photo.width,
          photo.top + (y / VIEW_H) * photo.height,
        ])
        const to = placeOnDemo(points, demo.getBoundingClientRect())
        const { ctx } = prepare(flightRef.current)
        drawOutline(
          ctx,
          from.map(([x, y], i) => [x + (to[i][0] - x) * p, y + (to[i][1] - y) * p]),
          { line: 1.5, dot: 2.6 + 0.4 * p },
        )
        if (p === 1) {
          current = 'landed'
          stop()
          demo.dispatchEvent(new Event('face-landed'))
          arrive()
          return
        }
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
  }

  const running = phase !== 'idle'

  const press = () => {
    if (!running) return run()
    stopRef.current?.()
    arrive()
  }

  return (
    <figure className="portrait">
      <div className="portrait-frame">
        <div className={running && phase !== 'flying' ? 'portrait-card is-scanning' : 'portrait-card'} ref={cardRef}>
          <img src={portrait} alt="Vivek D K working at a laptop" width="752" height="940" fetchPriority="high" />
          <svg className="portrait-dim" viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} aria-hidden="true">
            <clipPath id="head">
              <path d={HEAD} />
            </clipPath>
            <rect width={VIEW_W} height={VIEW_H} />
            <image href={cutout} x={CROP.x} y={CROP.y} width={CROP.size} height={CROP.size} clipPath="url(#head)" />
          </svg>
          <canvas ref={scanRef} aria-hidden="true" />
        </div>
        <p className="portrait-status" role="status">
          {STATUS[phase]}
        </p>
      </div>
      <figcaption>
        <span>My project Angelic finds the colours that suit your skin tone.</span>
        <button type="button" className="text-button" onClick={press}>
          {running ? 'Skip to Angelic' : 'See how it works'}
        </button>
      </figcaption>
      <canvas className="flight" ref={flightRef} aria-hidden="true" />
    </figure>
  )
}

export default FacePortrait
