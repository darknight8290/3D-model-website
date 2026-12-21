import { useEffect, useState } from 'react'

// Intro: a banyan draws itself, trunk first, then limbs, hanging roots and leaves.
const LEAVES = [[70,92],[96,70],[130,58],[165,52],[200,58],[232,70],[258,92],[84,116],[120,96],[160,86],[200,96],[236,116],[104,130],[216,130],[140,74],[186,74]]
export default function Loader({ ready }: { ready: boolean }) {
  const [minTime, setMinTime] = useState(false)
  const [gone, setGone] = useState(false)
  useEffect(() => { const t = window.setTimeout(() => setMinTime(true), 3200); return () => window.clearTimeout(t) }, [])
  const done = ready && minTime
  useEffect(() => { if (!done) return; const t = window.setTimeout(() => setGone(true), 1100); return () => window.clearTimeout(t) }, [done])
  if (gone) return null
  return (
    <div className={`loader ${done ? 'is-done' : ''}`} role="status" aria-label="Loading">
      <svg viewBox="0 0 330 250" className="loader-tree" aria-hidden="true">
        <path pathLength={1} className="lt lt-ground" d="M20 214 C90 208 240 208 310 214" />
        <path pathLength={1} className="lt lt-trunk" d="M150 214 C156 190 156 160 160 122 C164 160 166 190 176 214" />
        <path pathLength={1} className="lt lt-limb" d="M160 130 C130 118 100 112 72 96" />
        <path pathLength={1} className="lt lt-limb" d="M160 126 C190 112 224 110 256 94" />
        <path pathLength={1} className="lt lt-limb" d="M160 118 C150 96 146 80 140 64" />
        <path pathLength={1} className="lt lt-limb" d="M162 118 C174 96 184 80 196 62" />
        <path pathLength={1} className="lt lt-root" d="M96 112 C94 150 98 180 96 212" />
        <path pathLength={1} className="lt lt-root" d="M122 124 C122 160 120 190 121 212" />
        <path pathLength={1} className="lt lt-root" d="M206 120 C208 160 206 190 207 212" />
        <path pathLength={1} className="lt lt-root" d="M234 108 C238 150 232 184 234 212" />
        {LEAVES.map(([x, y], i) => <ellipse key={i} className="lt-leaf" cx={x} cy={y} rx="13" ry="8" style={{ animationDelay: `${1.6 + i * 0.07}s`, transform: `rotate(${(i * 37) % 90 - 45}deg)` }} />)}
      </svg>
      <p className="loader-text">Planting the banyan…</p>
      <span className="loader-bar"><i /></span>
    </div>
  )
}
