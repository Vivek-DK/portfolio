import { useCallback, useEffect, useRef, useState } from 'react'
import portrait from '../assets/vivek.webp'
import cutout from '../assets/vivek-cutout.webp'
import shirtMask from '../assets/vivek-shirt-mask.webp'
import { angelicResult } from '../data'
import { CROP, VIEW_W, allPoints, drawOutline, outlinePoints, placeOnDemo, prefersStill, prepare } from '../face'
import { drawTryOn, prepareTryOn } from '../tryOn'

const SWEEP = 1000
const OUTLINE_FROM = 1300
const OUTLINE_TO = 2100
const DONE = 2700
const FADE = 500

const { tone, undertone, season, suits, avoid, firstPick } = angelicResult
const clamp = (n) => Math.max(0, Math.min(n, 1))

// The next colour in the "Suits me" list. After a colour to avoid, start again from the first pick.
const nextSuit = (name) => {
  const i = suits.findIndex(([suit]) => suit === name)
  return i < 0 ? firstPick : suits[(i + 1) % suits.length][0]
}

// Show only the demo crop of the full portrait.
const sceneStyle = {
  width: `${(VIEW_W / CROP.size) * 100}%`,
  left: `${(-CROP.x / CROP.size) * 100}%`,
  top: `${(-CROP.y / CROP.size) * 100}%`,
}

const Swatches = ({ title, colours, picked, onPick }) => (
  <div className="swatches">
    <p>{title}</p>
    <div>
      {colours.map(([name, hex]) => (
        <button
          key={hex}
          type="button"
          className="swatch"
          style={{ '--swatch': hex }}
          aria-label={name}
          title={name}
          aria-pressed={picked === name}
          onClick={() => onPick(name)}
        />
      ))}
    </div>
  </div>
)

const AngelicDemo = ({ live }) => {
  const [phase, setPhase] = useState('idle') // idle, waiting, scanning, done
  const [picked, setPicked] = useState(firstPick)
  const photoRef = useRef(null)
  const canvasRef = useRef(null)
  const shirtRef = useRef(null)
  const [tryOn, setTryOn] = useState(null)
  const rafRef = useRef(0)
  const startedRef = useRef(false)
  const finishedRef = useRef(false)

  // `from` lets the hero scan hand over part-way: its outline has already been drawn.
  const run = useCallback((from = 0) => {
    startedRef.current = true
    cancelAnimationFrame(rafRef.current)
    // The first run shows the first pick; every later run moves on one colour.
    let changeDue = finishedRef.current
    if (prefersStill()) {
      if (changeDue) setPicked(nextSuit)
      finishedRef.current = true
      setPhase('done')
      return
    }
    setPhase('scanning')
    const start = performance.now() - from
    const end = Math.max(DONE, from + 1300)
    let finished = false

    const tick = (time) => {
      const t = Math.max(time - start, from)
      const { ctx, width } = prepare(canvasRef.current)
      const box = { left: 0, top: 0, width }
      const yaw = Math.sin(clamp((t - from) / (end - from)) * Math.PI * 2) * 0.3
      photoRef.current.style.transform = `rotateY(${yaw}rad)`

      if (t < OUTLINE_TO) {
        const sweep = clamp(t / SWEEP) * width * 0.8
        ctx.fillStyle = `rgba(255,255,255,${1 - clamp((t - OUTLINE_FROM) / 600)})`
        placeOnDemo(allPoints(yaw * 0.5), box).forEach(([x, y]) => {
          if (y < sweep) ctx.fillRect(x - 0.8, y - 0.8, 1.6, 1.6)
        })
        if (t < SWEEP) {
          ctx.fillStyle = '#ffb81c'
          ctx.fillRect(width * 0.12, sweep, width * 0.76, 2)
        }
      }
      ctx.globalAlpha = 1 - clamp((t - end) / FADE)
      const points = placeOnDemo(outlinePoints(yaw * 0.5), box)
      const shown = Math.round(clamp((t - OUTLINE_FROM) / (OUTLINE_TO - OUTLINE_FROM)) * points.length)
      drawOutline(ctx, points.slice(0, shown), { line: 1.5, dot: 2.8, closed: shown === points.length })
      ctx.globalAlpha = 1

      // Change the colour while the original photo still covers it.
      if (changeDue && t >= OUTLINE_FROM) {
        changeDue = false
        setPicked(nextSuit)
      }
      if (t >= end && !finished) {
        finished = true
        finishedRef.current = true
        setPhase('done')
      }
      if (t < end + FADE) {
        rafRef.current = requestAnimationFrame(tick)
      } else {
        prepare(canvasRef.current)
        photoRef.current.style.transform = ''
      }
    }
    rafRef.current = requestAnimationFrame(tick)
  }, [])

  useEffect(() => {
    const photo = photoRef.current
    // Plays once when the photo first comes into view, unless the hero scan is on its way here.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !startedRef.current) run()
      },
      { threshold: 0.8 },
    )
    const incoming = () => {
      startedRef.current = true
      cancelAnimationFrame(rafRef.current)
      prepare(canvasRef.current)
      photo.style.transform = ''
      setPhase('waiting')
    }
    const cancelled = () => {
      startedRef.current = false
      setPhase('idle')
    }
    const landed = () => run(OUTLINE_TO)

    observer.observe(photo)
    photo.addEventListener('face-incoming', incoming)
    photo.addEventListener('face-cancelled', cancelled)
    photo.addEventListener('face-landed', landed)
    return () => {
      cancelAnimationFrame(rafRef.current)
      observer.disconnect()
      photo.removeEventListener('face-incoming', incoming)
      photo.removeEventListener('face-cancelled', cancelled)
      photo.removeEventListener('face-landed', landed)
    }
  }, [run])

  // Read the photo and shirt mask once, then recolour the shirt for every pick.
  useEffect(() => {
    let live = true
    prepareTryOn(cutout, shirtMask)
      .then((state) => live && setTryOn(state))
      .catch(() => {}) // The plain cutout stays in place.
    return () => {
      live = false
    }
  }, [])

  const done = phase === 'done'
  const isSuit = suits.some(([name]) => name === picked)
  const hex = [...suits, ...avoid].find(([name]) => name === picked)[1]

  useEffect(() => {
    if (tryOn) drawTryOn(shirtRef.current, tryOn, hex)
  }, [tryOn, hex])

  return (
    <div className={done ? 'demo angelic is-done' : 'demo angelic'}>
      <h3 className="demo-title">Try Angelic’s photo analysis</h3>
      <p className="demo-intro">It read my skin tone from this photo. Pick a colour to try it on my shirt, the way Angelic does.</p>

      <div className="angelic-board">
        <div className="angelic-stage">
          <div id="angelic-photo" className="angelic-photo" ref={photoRef}>
            <div className="angelic-scene">
              <img src={portrait} alt="" style={sceneStyle} />
            </div>
            <img className="angelic-cutout" src={cutout} alt="" loading="lazy" hidden={Boolean(tryOn)} />
            <canvas
              ref={shirtRef}
              className="angelic-cutout"
              role="img"
              aria-label={`Vivek wearing a ${picked} shirt`}
              hidden={!tryOn}
            />
            <canvas ref={canvasRef} className="angelic-scan" aria-hidden="true" />
          </div>
          <p className="portrait-status">{phase === 'scanning' && 'Analyzing'}</p>
        </div>

        <div className="angelic-result">
          <p className="angelic-tone" style={{ '--tone': tone.hex }}>
            <strong>{tone.name} skin tone</strong>
            <span>
              {undertone} undertone, {season} palette
            </span>
          </p>
          <Swatches title="Suits me" colours={suits} picked={picked} onPick={setPicked} />
          <Swatches title="Better to avoid" colours={avoid} picked={picked} onPick={setPicked} />
        </div>
      </div>

      <p className="demo-status" role="status">
        {done ? `${picked} ${isSuit ? 'suits my skin tone.' : 'is one for me to avoid.'}` : 'Reading skin tone and face points.'}
      </p>
      <div className="demo-actions">
        <a className="button" href={live} target="_blank" rel="noreferrer">
          Analyze my face
        </a>
        <button type="button" className="text-button" onClick={() => run()} disabled={phase === 'waiting'}>
          Run again
        </button>
      </div>
    </div>
  )
}

export default AngelicDemo
