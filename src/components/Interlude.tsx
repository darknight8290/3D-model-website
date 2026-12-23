import { useEffect, useRef } from 'react'

// Words rise into place one by one and then stay.
export default function Interlude({ lines }: { lines: string[] }) {
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = root.current!
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add('in'); io.disconnect() } }, { threshold: 0.5 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  let n = 0
  return (
    <div ref={root} className="rise">
      {lines.map((line) => (
        <p key={line} aria-label={line}>
          {line.split(' ').map((w, i) => (
            <span key={i} aria-hidden="true" className="rise-mask"><span style={{ transitionDelay: `${n++ * 0.13}s` }}>{w}</span></span>
          ))}
        </p>
      ))}
    </div>
  )
}
