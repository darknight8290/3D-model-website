import { useEffect, useRef } from 'react'
import { theme } from '../theme'
import './storm.css'

// Lightning every few seconds while it rains. Off for people who prefer reduced motion.
export default function Storm() {
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let timer = 0
    const strike = () => {
      const el = root.current
      if (el && theme.rain) {
        el.style.setProperty('--x', `${10 + Math.random() * 80}%`)
        el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash')
      }
      timer = window.setTimeout(strike, 4000 + Math.random() * 6000)
    }
    timer = window.setTimeout(strike, 1500)
    return () => clearTimeout(timer)
  }, [])
  return (
    <div ref={root} className="storm" aria-hidden="true">
      <svg viewBox="0 0 60 200"><path d="M35 0L18 70h14L10 130h13L5 200l45-90H34l18-55H36L48 0z" /></svg>
    </div>
  )
}
