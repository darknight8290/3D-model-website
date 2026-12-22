import { useEffect, useRef } from 'react'
import './owl.css'

// An owl on a branch: it blinks and watches the pointer at night, and dozes by day.
export default function Owl() {
  const owl = useRef<SVGSVGElement>(null)

  useEffect(() => {
    const look = (e: PointerEvent) => owl.current?.style.setProperty('--look', String(Math.max(-1, Math.min(1, (e.clientX / innerWidth) * 2 - 0.4))))
    addEventListener('pointermove', look, { passive: true })
    addEventListener('pointerdown', look, { passive: true })
    return () => { removeEventListener('pointermove', look); removeEventListener('pointerdown', look) }
  }, [])

  return (
    <svg ref={owl} className="owl" viewBox="0 0 180 110" aria-hidden="true">
      <path d="M0 88Q70 76 172 86" stroke="#6b4e2e" strokeWidth="7" strokeLinecap="round" fill="none" />
      <path d="M38 83q14-4 22-16" stroke="#6b4e2e" strokeWidth="3" fill="none" />
      {[[60, 66, -35], [146, 84, -20], [164, 87, 30], [18, 85, 35]].map(([x, y, a]) => (
        <path key={x} transform={`translate(${x} ${y}) rotate(${a})`} d="M0 0Q10-10 24 0Q10 10 0 0z" fill="#a88b45" />
      ))}
      <ellipse cx="105" cy="58" rx="25" ry="28" fill="#8a6a45" />
      <ellipse cx="105" cy="66" rx="15" ry="17" fill="#d4b98c" />
      <path d="M82 46q-10 22 9 36q-2-20-9-36zM128 46q10 22-9 36q2-20 9-36z" fill="#6f5234" />
      <path d="M96 83v7m5-6v6m8-6v6m5-7v7" stroke="#e2a144" strokeWidth="3" strokeLinecap="round" />
      <g className="head">
        <path d="M81 12l13 8h22l13-8-3 25q-21 18-42 0z" fill="#9b7a50" />
        {[94, 116].map((x) => (
          <g key={x} className="eye"><circle cx={x} cy="32" r="9" fill="#f2d27a" /><circle cx={x} cy="32" r="4" fill="#141008" /><circle cx={x + 1.5} cy="30" r="1.3" fill="#fff" /></g>
        ))}
        <path d="M101 39h8l-4 9z" fill="#e2a144" />
      </g>
    </svg>
  )
}
