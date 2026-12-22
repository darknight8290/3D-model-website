import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const statement =
  'We shape quiet, considered digital experiences for brands that value craft over noise.'

const stats = [
  { value: '50+', label: 'Projects', note: 'Brands, studios and founders, from one-page launches to full identities.' },
  { value: '8', label: 'Years', note: 'Designing and building for the web, motion and 3D.' },
  { value: '12', label: 'Countries', note: 'Remote-first, with weekly check-ins across time zones.' },
]

export default function About() {
  const root = useRef<HTMLElement>(null)

  const [pick, setPick] = useState(0)

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.about-word',
        { opacity: 0.15 },
        {
          opacity: 1,
          stagger: 0.1,
          ease: 'none',
          scrollTrigger: {
            trigger: '.about-text',
            start: 'top 75%',
            end: 'bottom 45%',
            scrub: true,
          },
        },
      )
      gsap.utils.toArray<HTMLElement>('[data-count]').forEach((el) => {
        const counter = { n: 0 }
        gsap.to(counter, {
          n: Number(el.dataset.count), duration: 1.8, ease: 'power2.out',
          onUpdate: () => { el.textContent = String(Math.round(counter.n)) },
          scrollTrigger: { trigger: el, start: 'top 85%' },
        })
      })
      gsap.from('.about-stat', {
        opacity: 0,
        y: 30,
        duration: 1,
        stagger: 0.15,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.about-stats', start: 'top 85%' },
      })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section id="about" ref={root} className="section-shell px-8 py-28 md:pl-12 md:pr-[50%]">
      <div className="lux-panel lux-panel--about ">
      <p className="mb-12 text-xs uppercase tracking-[0.4em] text-gold">About</p>

      <h2 className="about-text font-display text-4xl font-light leading-[1.15] md:text-5xl">
        {statement.split(' ').map((w, i) => (
          <span key={i} className="about-word inline-block pr-[0.25em]">
            {w}
          </span>
        ))}
      </h2>

      <div className="about-stats mt-16 grid max-w-3xl grid-cols-3 gap-8 border-t border-white/10 pt-10">
        {stats.map((s) => (
          <button
            key={s.label}
            type="button"
            aria-pressed={stats[pick] === s}
            onClick={() => setPick(stats.indexOf(s))}
            onMouseEnter={() => setPick(stats.indexOf(s))}
            className={`about-stat cursor-pointer text-left ${stats[pick] === s ? 'text-gold' : ''}`}
          >
            <p className="font-display text-5xl font-light md:text-6xl"><span data-count={parseInt(s.value)}>{parseInt(s.value)}</span>{s.value.replace(/[0-9]/g, '')}</p>
            <p className="mt-2 text-xs uppercase tracking-[0.3em] text-mute">{s.label}</p>
          </button>
        ))}
      </div>
      <p key={pick} className="detail-in mt-6 max-w-md text-sm text-paper/80">{stats[pick].note}</p>
          </div>
    </section>
  )
}