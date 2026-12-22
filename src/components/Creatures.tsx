import { useEffect, useRef, useState } from 'react'
import './creatures.css'

// points along the letter M (the logo initial)
const M: number[][] = [[0, 100], [0, 0], [50, 55], [100, 0], [100, 100]]
const dots = M.slice(1).flatMap(([x, y], i) => Array.from({ length: 8 }, (_, k) => [M[i][0] + (x - M[i][0]) * k / 8, M[i][1] + (y - M[i][1]) * k / 8]))

// A light 2D layer in front of the 3D tree. Day and night come from html[data-time].
export default function Creatures() {
  const root = useRef<HTMLDivElement>(null)
  const [stage, setStage] = useState(0)
  const [contact, setContact] = useState(false)
  const [letter, setLetter] = useState(0)

  useEffect(() => {
    let timer = 0
    const el = root.current!
    const onScroll = () => {
      const p = Math.min(1, window.scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight))
      const top = document.getElementById('contact')?.getBoundingClientRect().top ?? Infinity
      const here = top < innerHeight * 0.6
      el.style.setProperty('--p', String(p))
      setContact(here)
      setStage(here ? 2 : p > 0.4 ? 1 : 0)
      el.classList.remove('still'); el.classList.add('climbing')
      clearTimeout(timer)
      timer = window.setTimeout(() => { el.classList.add('still'); el.classList.remove('climbing') }, 1200)
    }
    const look = (e: PointerEvent) => el.style.setProperty('--look', String((e.clientX / innerWidth - 0.75) * 2))
    const send = () => setLetter((n) => n + 1)
    onScroll()
    addEventListener('scroll', onScroll, { passive: true })
    addEventListener('pointermove', look, { passive: true })
    addEventListener('letter', send)
    return () => { clearTimeout(timer); removeEventListener('scroll', onScroll); removeEventListener('pointermove', look); removeEventListener('letter', send) }
  }, [])

  return (
    <div ref={root} className="creatures" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <span key={i} className={`fly fly${i}`}><i /><i /></span>
      ))}

      <svg className="owl" viewBox="0 0 120 90">
        <path d="M0 76Q60 68 120 80" stroke="#5a4228" strokeWidth="6" fill="none" />
        <ellipse cx="60" cy="52" rx="23" ry="25" fill="#8a6a45" />
        <ellipse cx="60" cy="60" rx="14" ry="15" fill="#c9ad80" />
        <g className="head">
          <path d="M38 12l11 7h22l11-7-3 22q-19 16-38 0z" fill="#9b7a50" />
          {[50, 70].map((x) => (
            <g key={x} className="eye"><circle cx={x} cy="29" r="8" fill="#f2d27a" /><circle cx={x} cy="29" r="3.5" fill="#141008" /></g>
          ))}
          <path d="M56 36h8l-4 8z" fill="#e2a144" />
        </g>
      </svg>

      <svg className="nest" viewBox="0 0 80 60">
        {stage < 2 ? (
          <>
            <ellipse cx="40" cy="28" rx="13" ry="17" fill="#e8e0c8" />
            {stage === 1 && <path d="M28 25l7 5 5-7 5 7 7-5" stroke="#6b5230" strokeWidth="2" fill="none" />}
          </>
        ) : (
          <g className="chick"><circle cx="40" cy="27" r="14" fill="#f2d27a" /><circle cx="35" cy="23" r="2" /><circle cx="45" cy="23" r="2" /><path d="M36 29h8l-4 6z" fill="#d9822b" /></g>
        )}
        <path d="M8 34Q40 46 72 34Q66 58 40 58T8 34z" fill="#6b5230" />
        <path d="M10 39l58 9M14 50l56-12" stroke="#a08050" strokeWidth="2" />
      </svg>

      <div className="vine">
        <svg className="squirrel" viewBox="0 0 50 60">
          <path d="M20 46C-4 48-4 6 18 8c14 2 8 20-2 16-8 4-4 18 8 14z" fill="#a85f2e" />
          <ellipse cx="28" cy="38" rx="10" ry="15" fill="#c2753a" />
          <circle cx="31" cy="20" r="9" fill="#c2753a" /><path d="M26 14l1-10 7 8z" fill="#c2753a" />
          <circle cx="34" cy="18" r="1.8" />
        </svg>
      </div>

      <div className="flowers">
        {[0, 1, 2].map((f) => (
          <svg key={f} className="flower" viewBox="-20 -20 40 40">
            {[0, 60, 120, 180, 240, 300].map((a) => (
              <g key={a} transform={`rotate(${a})`}><ellipse className="petal" cx="0" cy="-10" rx="5" ry="9" /></g>
            ))}
            <circle r="5" fill="#e2c284" />
          </svg>
        ))}
      </div>

      <span className="star" />

      <div className={`initial ${contact ? 'formed' : ''}`}>
        {dots.map(([x, y], i) => (
          <b key={i} style={{ ['--x' as string]: `${x}%`, ['--y' as string]: `${y}%`, ['--sx' as string]: `${(i * 137) % 300 - 100}%`, ['--sy' as string]: `${(i * 71) % 300 - 100}%`, ['--d' as string]: `${(i % 7) * 0.12}s` }} />
        ))}
      </div>

      {letter > 0 && (
        <svg key={letter} className="messenger" viewBox="0 0 80 60">
          <path className="wing" d="M36 28Q20 0 6 10q14 6 20 24z" fill="#cfc8b8" />
          <path d="M8 36l18-8q24-6 34 6l12 2-12 5Q44 52 26 40z" fill="#f4f1ea" />
          <circle cx="58" cy="34" r="2" />
          <path d="M62 40h16v11H62zl8 6 8-6" fill="#e2c284" stroke="#6b5230" />
        </svg>
      )}
    </div>
  )
}
