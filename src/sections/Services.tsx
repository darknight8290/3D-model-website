import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useHoverSelect } from '../hooks/useHoverSelect'

gsap.registerPlugin(ScrollTrigger)

const services = [
  {
    n: '01',
    title: 'Brand Identity',
    time: '3–5 weeks',
    text: 'We start with what the brand believes, then shape a mark, palette, type and voice that hold together everywhere they appear, from a favicon to a billboard.',
    items: ['Logo & mark', 'Colour & type', 'Guidelines', 'Voice'],
  },
  {
    n: '02',
    title: 'Web Design',
    time: '4–8 weeks',
    text: 'Minimal, high-end websites built around motion. Every scroll, hover and transition is designed on purpose, never added as decoration afterwards.',
    items: ['UX & wireframes', 'Visual design', 'Motion design', 'CMS setup'],
  },
  {
    n: '03',
    title: '3D & Motion',
    time: '3–6 weeks',
    text: 'Product visuals, models and cinematic animation. From a single hero render to a full real-time scene that lives inside the page.',
    items: ['Product renders', 'WebGL scenes', 'Brand film', 'Looping assets'],
  },
  {
    n: '04',
    title: 'Development',
    time: '4–10 weeks',
    text: 'Fast, accessible builds in React and WebGL. Clean code, careful performance budgets and a site that still feels good on a phone.',
    items: ['React & Vite', 'Three.js / WebGL', 'Performance', 'Accessibility'],
  },
]

export default function Services() {
  const root = useRef<HTMLElement>(null)
  const { active, bind } = useHoverSelect(0)
  const current = services[active]

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.service-row, .service-panel', {
        opacity: 0,
        y: 40,
        duration: 1.1,
        stagger: 0.12,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.service-list', start: 'top 80%' },
      })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section id="services" ref={root} className="section-shell px-8 py-40 md:px-12">
      <div className="lux-panel lux-panel--services">
      <p className="mb-16 text-xs uppercase tracking-[0.4em] text-gold">Services</p>

      <div className="service-list grid gap-10 md:grid-cols-[1.1fr_1fr] md:gap-16 md:pr-24">
        <div className="border-b border-white/10">
          {services.map((s, i) => (
            <article
              key={s.n}
              {...bind(i)}
              className={`service-row group grid cursor-pointer grid-cols-[3rem_1fr] items-baseline border-t border-white/10 py-8 transition-colors duration-500 md:grid-cols-[5rem_1fr] ${
                active === i ? 'is-active' : ''
              }`}
            >
              <span className="text-xs tracking-[0.3em] text-mute">{s.n}</span>
              <h3>
                <button
                  type="button"
                  className={`text-left font-display text-3xl font-light transition-all duration-500 md:text-5xl ${
                    active === i ? 'translate-x-3 text-paper' : 'text-paper/75'
                  }`}
                >
                  {s.title}
                </button>
              </h3>
            </article>
          ))}
        </div>

        <div className="service-panel self-start md:sticky md:top-32">
          <div key={active} className="detail-in min-h-[18rem] border border-white/10 bg-ink/75 p-8">
            <p className="text-xs uppercase tracking-[0.3em] text-gold">
              {current.n} · {current.time}
            </p>
            <p className="mt-5 text-base leading-relaxed text-paper/85">{current.text}</p>
            <ul className="mt-8 flex flex-wrap gap-2">
              {current.items.map((it) => (
                <li
                  key={it}
                  className="border border-gold/40 px-3 py-1.5 text-[10px] uppercase tracking-[0.25em] text-gold"
                >
                  {it}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
          </div>
    </section>
  )
}
