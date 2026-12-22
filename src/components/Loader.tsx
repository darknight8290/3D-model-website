import { useEffect, useState } from 'react'

// A seed grows into a small tree while the page loads. The number follows real loading, with a short minimum time.
export default function Loader() {
  const [p, setP] = useState(0)
  const [leaving, setLeaving] = useState(false)
  const [gone, setGone] = useState(false)

  useEffect(() => {
    document.documentElement.style.overflow = 'hidden'
    let loaded = false, scene = false
    const ready = document.readyState === 'complete' ? Promise.resolve() : new Promise<void>((r) => window.addEventListener('load', () => r(), { once: true }))
    let basics = false
    const update = () => { loaded = basics && scene }
    Promise.all([ready, document.fonts.ready]).then(() => { basics = true; update() })
    // wait for the 3D scene too, but never more than 9 seconds
    const onScene = () => { scene = true; update() }
    window.addEventListener('scene-ready', onScene)
    const fallback = window.setTimeout(onScene, 9000)
    const start = performance.now()
    let raf = 0, done = false
    const tick = (now: number) => {
      const value = Math.min(loaded ? 100 : 90, Math.floor(((now - start) / 2200) * 100))
      setP(value)
      if (value >= 100 && !done) {
        done = true
        setLeaving(true)
        setTimeout(() => { setGone(true); document.documentElement.style.overflow = '' }, 900)
      }
      if (!done) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scene-ready', onScene); clearTimeout(fallback); document.documentElement.style.overflow = '' }
  }, [])

  if (gone) return null
  const g = p / 100
  return (
    <div role="status" aria-label="Loading" className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-ink transition-opacity duration-[900ms] ${leaving ? 'opacity-0' : 'opacity-100'}`}>
      <svg viewBox="0 0 100 140" className="h-44 w-32 overflow-visible" fill="none" stroke="#e2c284" strokeLinecap="round">
        <ellipse cx="50" cy="124" rx={7 - g * 3} ry={4 - g} fill="#e2c284" stroke="none" opacity={1 - g * 0.5} />
        <path d="M50 120 C50 100 46 80 50 40" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - Math.min(g * 1.2, 1)} strokeWidth="2" />
        <path d="M49 85 C40 80 34 74 30 66" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - Math.max(0, (g - 0.35) * 2)} strokeWidth="1.5" />
        <path d="M49 68 C58 62 64 56 68 48" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - Math.max(0, (g - 0.5) * 2)} strokeWidth="1.5" />
        {[[50, 38], [30, 64], [68, 46], [40, 50], [58, 34]].map(([x, y], i) => (
          <ellipse key={i} cx={x} cy={y} rx="6" ry="3.5" transform={`rotate(${-40 + i * 25} ${x} ${y})`} fill="#e2c284" stroke="none" opacity={Math.max(0, Math.min(1, (g - 0.55 - i * 0.07) * 4))} />
        ))}
      </svg>
      <p className="mt-6 font-display text-3xl font-light tabular-nums text-paper">{p}<span className="text-gold">%</span></p>
      <p className="mt-2 text-[10px] uppercase tracking-[0.4em] text-mute">Growing</p>
    </div>
  )
}
