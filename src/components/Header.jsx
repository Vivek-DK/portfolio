import { useEffect, useState } from 'react'
import { links } from '../data'

const SECTIONS = [
  ['experience', 'Experience'],
  ['projects', 'Projects'],
  ['skills', 'Skills'],
  ['education', 'Education'],
  ['contact', 'Contact'],
]

const Header = () => {
  const [current, setCurrent] = useState('')
  const [open, setOpen] = useState(false)

  useEffect(() => {
    // A section is current while it crosses a thin line near the top of the screen,
    // so it works for sections of any height.
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setCurrent(e.target.id)),
      { rootMargin: '-30% 0px -69% 0px' },
    )
    ;['home', ...SECTIONS.map(([id]) => id)].forEach((id) => observer.observe(document.getElementById(id)))
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!open) return
    const close = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', close)
    return () => document.removeEventListener('keydown', close)
  }, [open])

  return (
    <header className="header">
      <div className="wrap header-row">
        <a className="logo" href="#home">
          Vivek D K
        </a>
        <nav id="menu" className={open ? 'nav is-open' : 'nav'} aria-label="Main">
          {SECTIONS.map(([id, label]) => (
            <a key={id} href={`#${id}`} aria-current={current === id ? 'true' : undefined} onClick={() => setOpen(false)}>
              {label}
            </a>
          ))}
        </nav>
        <a className="header-resume" href={links.resume} download="Vivek-D-K-Resume.pdf">
          Resume
        </a>
        <button type="button" className="menu-button" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
          {open ? 'Close' : 'Menu'}
        </button>
      </div>
    </header>
  )
}

export default Header
