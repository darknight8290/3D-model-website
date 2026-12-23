import { useEffect, useRef, useState } from 'react'
import { projects } from '../sections/Work'
import './showcase.css'

export const openShowcase = (mode: 'universe' | 'network') => dispatchEvent(new CustomEvent('showcase', { detail: mode }))

const founder = (id: string) => `https://res.cloudinary.com/k2adrkfy/image/upload/f_auto,q_auto,w_500/v1797919567/${id}.webp`
const founders = [founder('include-boys-also'), founder('generated-image-accourdiing-to-tech-porfolio-webis')]
const portals: Record<string, [string, string]> = {
  about: ['Our roots', '#c9a45c'], founders: ['Meet the founders', '#e2c284'], services: ['Services', '#7fbf9a'],
  work: ['Selected work', '#8fb2e6'], team: ['The team', '#e09a8a'], contact: ['Say hello', '#e2c284'],
}
const nodes: [string, string][] = [
  ['Brand Identity', 'Service'], ['Web Design', 'Service'], ['3D & Motion', 'Service'], ['Development', 'Service'],
  ...projects.map((p): [string, string] => [p.title, `Project · ${p.tag}`]),
  ['Design & Strategy', 'Founder'], ['Build & Motion', 'Founder'],
]
const at = (i: number) => ({ x: i < 5 ? 18 : 82, y: 10 + (i % 5) * 20 })

export default function Showcase() {
  const [mode, setMode] = useState<'universe' | 'network' | null>(null)
  const [pick, setPick] = useState<number | null>(null)
  const [portal, setPortal] = useState<string | null>(null)
  const last = useRef('')

  useEffect(() => {
    const open = (e: Event) => { setPick(null); setMode((e as CustomEvent).detail) }
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') setMode(null) }
    let timer = 0
    const seen = new IntersectionObserver((entries) => entries.forEach(({ isIntersecting, target }) => {
      if (!isIntersecting || last.current === target.id) return
      last.current = target.id
      setPortal(target.id)
      clearTimeout(timer)
      timer = window.setTimeout(() => setPortal(null), 1500)
    }), { rootMargin: '-45% 0px -45% 0px' })
    Object.keys(portals).forEach((id) => { const el = document.getElementById(id); if (el) seen.observe(el) })
    addEventListener('showcase', open)
    addEventListener('keydown', key)
    return () => { seen.disconnect(); clearTimeout(timer); removeEventListener('showcase', open); removeEventListener('keydown', key) }
  }, [])

  return (
    <>
      {portal && (
        <div key={portal} className="portal" style={{ ['--c' as string]: portals[portal][1] }} aria-hidden="true">
          <i /><i />
          {portal === 'founders' && <div className="arches">{founders.map((src) => <img key={src} src={src} alt="" />)}</div>}
          <span>{portals[portal][0]}</span>
        </div>
      )}
      {mode && (
        <div className="show" role="dialog" aria-modal="true" aria-label={mode === 'universe' ? 'Project universe' : 'Creative network'} data-lenis-prevent>
          <button type="button" className="show-close" onClick={() => setMode(null)}>Close ×</button>
          {mode === 'universe' ? (
            <div className={`orbit ${pick !== null ? 'paused' : ''}`}>
              <div className="ring">
                {projects.map((p, i) => (
                  <button key={p.n} type="button" className={`panel p${i}`} style={{ transform: `rotateY(${i * 90}deg) translateZ(var(--depth))` }} onClick={() => setPick(i)}>
                    <b>{p.n}</b>{p.title}<small>{p.tag}</small>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="net">
              <svg viewBox="0 0 100 100" preserveAspectRatio="none">
                {nodes.map(([name], i) => <path key={name} className={pick === i ? 'on' : ''} d={`M50 50Q50 ${at(i).y} ${at(i).x} ${at(i).y}`} />)}
              </svg>
              {nodes.map(([name, kind], i) => (
                <button key={name} type="button" className={`node ${kind.split(' ')[0]}`} style={{ left: `${at(i).x}%`, top: `${at(i).y}%` }} aria-pressed={pick === i} onClick={() => setPick(i)}>{name}</button>
              ))}
              <p className="core">{pick === null ? 'Tap a node' : nodes[pick][1]}</p>
            </div>
          )}
          {mode === 'universe' && pick !== null && (
            <article key={pick} className="detail">
              <button type="button" onClick={() => setPick(null)}>← Back</button>
              <h3>{projects[pick].title}</h3>
              <small>{projects[pick].tag} · {projects[pick].year}</small>
              <p>{projects[pick].brief}</p><p>{projects[pick].approach}</p><p>{projects[pick].result}</p>
            </article>
          )}
        </div>
      )}
    </>
  )
}
