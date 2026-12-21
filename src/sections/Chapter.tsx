import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { TOTAL, pad, type Chapter as ChapterData } from '../data/chapters'

gsap.registerPlugin(ScrollTrigger)

export default function Chapter({ chapter, index }: { chapter: ChapterData; index: number }) {
  const root = useRef<HTMLElement>(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.ch-fade', {
        opacity: 0, y: 26, duration: 1.1, stagger: 0.12, ease: 'power3.out',
        scrollTrigger: { trigger: root.current, start: 'top 62%' },
      })
      gsap.fromTo('.ch-word', { opacity: 0.15 }, {
        opacity: 1, stagger: 0.1, ease: 'none',
        scrollTrigger: { trigger: '.ch-body', start: 'top 78%', end: 'bottom 50%', scrub: true },
      })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section id={chapter.id} ref={root} className="section-shell flex min-h-screen items-center px-6 py-32 md:pl-16 md:pr-[52%]">
      <div className="lux-panel">
        <p className="ch-fade font-display text-7xl font-light leading-none md:text-8xl" style={{ color: chapter.color }}>
          {pad(index + 1)}<span className="ml-3 font-mono text-[10px] tracking-[0.3em] text-mute">/ {pad(TOTAL)}</span>
        </p>
        <p className="ch-fade mt-6 font-mono text-[10px] uppercase tracking-[0.3em] text-gold">{chapter.kicker}</p>
        <h2 className="ch-fade mt-4 font-display font-light">{chapter.title}</h2>
        <p className="ch-body mt-6 text-sm leading-7 text-paper/85">
          {chapter.body.split(' ').map((w, i) => (
            <span key={i} className="ch-word inline-block pr-[0.28em]">{w}</span>
          ))}
        </p>
        <dl className="ch-fade mt-10 grid gap-4 border-t border-paper/15 pt-6">
          {chapter.readouts.map((r) => (
            <div key={r.label} className="flex items-baseline justify-between gap-6 font-mono text-[10px] uppercase tracking-[0.22em]">
              <dt className="text-mute">{r.label}</dt>
              <dd className="text-right text-paper">{r.value}</dd>
            </div>
          ))}
        </dl>
        <p className="ch-fade mt-8 flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.3em]" style={{ color: chapter.color }}>
          <span className="hud-dot" style={{ background: chapter.color }} />
          {chapter.scan}
        </p>
      </div>
    </section>
  )
}
