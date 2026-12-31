
import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { Link } from 'react-router-dom'
import { LockKeyhole } from 'lucide-react'
import { setDay, theme } from '../theme'
import { services, shots, slug } from '../sections/Services'
import { EMAIL } from './ContactForm'
import './navbar.css'

const links = ['About', 'Services', 'Work', 'Blogs', 'Process', 'Contact']

// back to front: colour, mouse depth, shape
const peaks = [
  ['#8a6b2f', 8, 'M0 190 160 70 290 160 470 30 660 180 830 80 1000 170 1200 60V320H0Z'],
  ['#5c4620', 18, 'M0 230 210 120 360 210 560 110 720 220 930 130 1200 230V320H0Z'],
  ['#2e2311', 32, 'M0 270 140 200 330 265 520 180 760 280 980 200 1200 265V320H0Z'],
  ['#0d0b07', 48, 'M0 300 250 250 480 300 700 245 920 305 1200 260V320H0Z'],
] as const

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('')
  const [hover, setHover] = useState('')
  const [day, setDayState] = useState(theme.target === 1)
  const [mark, setMark] = useState({ left: 0, width: 0 })
  const refs = useRef<Record<string, HTMLAnchorElement | null>>({})

  // which section is on screen; hide the leaf rail once the footer shows
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) {
        setActive(links.find((l) => l.toLowerCase() === e.target.id) ?? '')
      }
    }), { rootMargin: '-45% 0px -50% 0px' })

    document.querySelectorAll('main section[id]').forEach((s) => io.observe(s))

    const foot = new IntersectionObserver(([e]) =>
      document.documentElement.classList.toggle('at-footer', e.isIntersecting)
    )

    const footer = document.querySelector('.site-footer')
    if (footer) foot.observe(footer)

    return () => {
      io.disconnect()
      foot.disconnect()
    }
  }, [])

  // phones: tuck the header and buttons away while scrolling down
  useEffect(() => {
    let last = window.scrollY

    const onScroll = () => {
      const y = window.scrollY
      if (Math.abs(y - last) < 8) return

      document.documentElement.classList.toggle('scrolled-down', y > last && y > 80)
      last = y
    }

    addEventListener('scroll', onScroll, { passive: true })
    return () => removeEventListener('scroll', onScroll)
  }, [])

  // slide the gold pill under the hovered or current link
  useEffect(() => {
    const move = () => {
      const el = refs.current[hover || active]
      setMark(
        el
          ? { left: el.offsetLeft, width: el.offsetWidth }
          : (m) => ({ ...m, width: 0 })
      )
    }

    move()
    addEventListener('resize', move)
    return () => removeEventListener('resize', move)
  }, [hover, active])

  useEffect(() => {
    if (!open) return

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }

    addEventListener('keydown', onKey)
    document.documentElement.style.overflow = 'hidden'

    return () => {
      removeEventListener('keydown', onKey)
      document.documentElement.style.overflow = ''
    }
  }, [open])

  const parallax = (e: MouseEvent<HTMLDivElement>) =>
    e.currentTarget.style.setProperty('--mx', String(e.clientX / innerWidth - 0.5))

  const toggleDay = () => {
    setDay(!day)
    setDayState(!day)
  }

  return (
    <header className={`nav-wrap ${open ? 'is-open' : ''}`}>
      <div className="nav-bar">
        <a href="#top" className="nav-logo" onClick={() => setOpen(false)}>
          MARKEXAINDIA
        </a>

        <nav
          className="nav-links"
          aria-label="Main"
          onMouseLeave={() => setHover('')}
        >
          <span
            aria-hidden="true"
            className="nav-mark"
            style={{ left: mark.left, width: mark.width }}
          />

          {links.map((l) => (
            <a
              key={l}
              ref={(n) => { refs.current[l] = n }}
              href={`#${l.toLowerCase()}`}
              onMouseEnter={() => setHover(l)}
              onClick={() => setOpen(false)}
              className={(hover || active) === l ? 'on' : ''}
            >
              {l}
            </a>
          ))}
        </nav>

        <div className="nav-actions">
          <Link
            to="/admin/login"
            className="nav-admin-link"
            aria-label="Admin login"
            title="Admin Login"
            onClick={() => setOpen(false)}
          >
            <LockKeyhole size={17} strokeWidth={1.7} />
          </Link>

          <button
            type="button"
            role="switch"
            aria-checked={day}
            aria-label="Day mode"
            onClick={toggleDay}
            className="nav-switch"
          >
            <span>{day ? '☀' : '☾'}</span>
          </button>
        </div>

        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className="nav-menu-btn"
        >
          {open ? 'Close' : 'Menu'}
        </button>
      </div>

      {open && (
        <div className="nav-menu" onMouseMove={parallax} data-lenis-prevent>
          <div
            className="nav-grid"
            onClick={(e) => {
              if ((e.target as HTMLElement).closest('a')) setOpen(false)
            }}
          >
            <nav aria-label="Explore" className="nav-col">
              <div className="nav-main">
                {links.map((l) => (
                  <a key={l} href={`#${l.toLowerCase()}`}>{l}</a>
                ))}
              </div>

              <h2>Meet us</h2>
              <a href="#founders" className="nav-big">
                Founders<small>Who started it</small>
              </a>
              <a href="#team" className="nav-big">
                Team<small>Who does the work</small>
              </a>
              <a href="#faq" className="nav-big">
                FAQ<small>Cost, time and support</small>
              </a>
            </nav>

            <div className="nav-services">
              <h2>Our services</h2>
              <div className="nav-cards">
                {services.map((x, i) => (
                  <a key={x.n} href={`#/services/${slug(x.title)}`}>
                    <img src={shots[i]} alt="" />
                    <span>{x.title}<small>{x.time}</small></span>
                  </a>
                ))}
              </div>
            </div>

            <div className="nav-contact">
              <h2>Say hello</h2>
              <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
              <a href="https://www.instagram.com" target="_blank" rel="noreferrer">Instagram</a>
              <a href="https://www.linkedin.com" target="_blank" rel="noreferrer">LinkedIn</a>
              <a href="#contact" className="nav-cta">Start a project</a>
            </div>
          </div>

          <div className="nav-peaks" aria-hidden="true">
            {peaks.map(([fill, depth, d], i) => (
              <div key={fill} style={{ ['--depth' as string]: depth }}>
                <svg
                  viewBox="0 0 1200 320"
                  preserveAspectRatio="none"
                  style={{ animationDelay: `${i * 0.08}s` }}
                >
                  <path d={d} fill={fill} />
                </svg>
              </div>
            ))}
          </div>
        </div>
      )}
    </header>
  )
}
