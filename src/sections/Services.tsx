import { useEffect, useRef, useState, type MouseEvent } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useHoverSelect } from '../hooks/useHoverSelect'


gsap.registerPlugin(ScrollTrigger)

export const slug = (title: string) => title.toLowerCase().replace(/[^a-z0-9]+/g, '-')

export const services = [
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

// same example images and order as the service pages
export const shots = ['_1', '', '_3', '_2'].map((n) => `https://res.cloudinary.com/k2adrkfy/image/upload/f_auto,q_auto,w_500/v1798014208/images-look-so-similar-give-diff-unique-something${n}.webp`)

export default function Services() {
  const root = useRef<HTMLElement>(null)
  const { active, bind } = useHoverSelect(0)
  const current = services[active]
  const [open, setOpen] = useState(-1) // phones: tap a service to open it in place
  const toggle = (i: number) => { setOpen((o) => (o === i ? -1 : i)); window.setTimeout(() => ScrollTrigger.refresh(), 300) }
  const weeks = parseInt(current.time.split('–')[1])
  const tilt = (e: MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5
    e.currentTarget.style.transform = `perspective(900px) rotateY(${x * 7}deg) rotateX(${-y * 7}deg)`
  }
  const untilt = (e: MouseEvent<HTMLDivElement>) => { e.currentTarget.style.transform = '' }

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
    <section id="services" ref={root} className="section-shell px-8 py-28 md:px-12">
      <div className="lux-panel lux-panel--services">
      <p className="mb-10 text-xs uppercase tracking-[0.4em] text-gold">Services</p>

      <div className="service-list grid gap-10 md:grid-cols-[1.1fr_1fr] md:gap-16 md:pr-24">
        <div className="border-b border-white/10">
          {services.map((s, i) => (
            <article
              key={s.n}
              {...bind(i)}
              className={`tone-${i % 4} service-row group grid cursor-pointer grid-cols-[3rem_1fr] items-baseline border-t border-white/10 py-8 transition-colors duration-500 md:grid-cols-[5rem_1fr] ${
                active === i ? 'is-active' : ''
              }`}
            >
              <img src={shots[services.indexOf(s)]} alt="" loading="lazy" className="col-span-2 mb-4 h-36 w-full rounded-xl object-cover md:hidden" />
              <span className="text-xs tracking-[0.3em] text-mute">{s.n}</span>
              <h3>
                <button
                  type="button"
                  aria-expanded={open === i}
                  onClick={() => toggle(i)}
                  className={`text-left font-display text-3xl font-light transition-all duration-500 md:text-5xl ${
                    active === i ? 'translate-x-3 text-paper' : 'text-paper/75'
                  }`}
                >
                  {s.title}
                  <span aria-hidden="true" className="ml-3 text-gold md:hidden">{open === i ? '−' : '+'}</span>
                </button>
              </h3>
              {open === i && (
                <div className="detail-in col-span-2 mt-4 md:hidden">
                  <p className="text-sm font-semibold text-gold">{s.time}</p>
                  <p className="mt-2 text-sm leading-relaxed">{s.text}</p>
                  <p className="mt-3 text-sm text-gold">{s.items.join(', ')}</p>
                  <a href={`#/services/${slug(s.title)}`} className="pill mt-4 inline-block">View details</a>
                </div>
              )}
            </article>
          ))}
        </div>

        <div className="service-panel self-start max-md:hidden md:sticky md:top-32">
          <div onMouseMove={tilt} onMouseLeave={untilt} style={{ transition: 'transform .25s ease-out' }}>
            <div key={active} className={`tone-${active % 4} themed pop-card relative overflow-hidden p-8 md:p-10`}>
              <span aria-hidden="true" className="pointer-events-none absolute -right-2 -top-6 font-display text-[9rem] font-light leading-none text-transparent" style={{ WebkitTextStroke: '1px rgba(226,194,132,.2)' }}>{current.n}</span>
              <p className="relative text-xs uppercase tracking-[0.3em] text-gold">{current.time}</p>
              <h4 className="relative mt-3 font-display text-3xl font-light">{current.title}</h4>
              <p className="relative mt-5 text-base leading-relaxed text-paper/85">{current.text}</p>
              <div className="relative mt-7 h-px w-full bg-white/10">
                <span className="bar-fill absolute left-0 top-0 h-px bg-gold" style={{ width: `${(weeks / 10) * 100}%` }} />
              </div>
              <p className="relative mt-2 text-[10px] uppercase tracking-[0.3em] text-mute">Typical timeline</p>
              <ul className="relative mt-6 flex flex-wrap gap-2">
                {current.items.map((it, i) => (
                  <li key={it} className="pop-chip border border-gold/40 px-3 py-1.5 text-[10px] uppercase tracking-[0.25em] text-gold" style={{ animationDelay: `${250 + i * 90}ms` }}>{it}</li>
                ))}
              </ul>
              <a href={`#/services/${slug(current.title)}`} className="pill relative mt-8 inline-block">View details</a>
            </div>
          </div>
        </div>
      </div>
          </div>
    </section>
  )
}
