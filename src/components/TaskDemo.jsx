import { useLayoutEffect, useRef, useState } from 'react'
import { distribute } from '../distribute'

const AGENTS = ['Asha', 'Ravi', 'Meera', 'John', 'Sana']
const START = 23
const MAX = 40

const describe = (total, shares) => {
  const counts = Object.values(shares).map((s) => s.length)
  const low = Math.min(...counts)
  const high = Math.max(...counts)
  const each = low === high ? `${low} each` : `${low} or ${high} each`
  return `${total} tasks, ${counts.length} active ${counts.length === 1 ? 'agent' : 'agents'}: ${each}.`
}

const TaskDemo = () => {
  const [total, setTotal] = useState(START)
  const [active, setActive] = useState(AGENTS)
  const [error, setError] = useState('')
  const boardRef = useRef(null)
  const places = useRef(new Map())

  const shares = distribute(total, active)

  // Slide each task from its old place to its new one.
  useLayoutEffect(() => {
    const board = boardRef.current
    const origin = board.getBoundingClientRect()
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const next = new Map()
    board.querySelectorAll('[data-task]').forEach((el) => {
      el.getAnimations().forEach((a) => a.cancel())
      const box = el.getBoundingClientRect()
      const place = { x: box.left - origin.left, y: box.top - origin.top }
      const old = places.current.get(el.dataset.task)
      next.set(el.dataset.task, place)
      if (still || !places.current.size) return
      if (!old) {
        el.animate([{ transform: 'scale(0)' }, { transform: 'none' }], { duration: 250, easing: 'ease-out' })
      } else if (old.x !== place.x || old.y !== place.y) {
        el.animate(
          [{ transform: `translate(${old.x - place.x}px, ${old.y - place.y}px)` }, { transform: 'none' }],
          { duration: 450, easing: 'cubic-bezier(.2,.8,.2,1)' },
        )
      }
    })
    places.current = next
  }, [total, active])

  const toggle = (name) => {
    const isOn = active.includes(name)
    if (isOn && active.length === 1) {
      setError('No one left to take the tasks. Keep at least one agent active.')
      return
    }
    setError('')
    setActive(AGENTS.filter((a) => (a === name ? !isOn : active.includes(a))))
  }

  const reset = () => {
    setError('')
    setTotal(START)
    setActive(AGENTS)
  }

  return (
    <div className="demo">
      <h4>Try the task distribution</h4>
      <p className="demo-intro">Switch an agent off and their tasks move to everyone else. It follows the same rule as the real app.</p>

      <div className="demo-board" ref={boardRef}>
        {AGENTS.map((name) => {
          const on = active.includes(name)
          return (
            <div className={on ? 'demo-row' : 'demo-row is-off'} key={name}>
              <button type="button" role="switch" aria-checked={on} className="switch" onClick={() => toggle(name)}>
                <span className="switch-track" aria-hidden="true" />
                {name}
              </button>
              <div className="demo-tasks" aria-label={`${name} has ${shares[name]?.length ?? 0} tasks`} role="img">
                {shares[name]?.map((n) => (
                  <span key={n} data-task={n}>
                    {n}
                  </span>
                ))}
              </div>
            </div>
          )
        })}
      </div>

      <p className={error ? 'demo-status is-error' : 'demo-status'} role="status">
        {error || describe(total, shares)}
      </p>
      <div className="demo-actions">
        <button type="button" className="button button-small" disabled={total >= MAX} onClick={() => setTotal(Math.min(total + 4, MAX))}>
          Add 4 tasks
        </button>
        <button type="button" className="text-button" onClick={reset}>
          Reset
        </button>
      </div>
    </div>
  )
}

export default TaskDemo
