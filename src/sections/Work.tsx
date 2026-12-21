import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useHoverSelect } from '../hooks/useHoverSelect'

gsap.registerPlugin(ScrollTrigger)

// Placeholder stories: replace with real projects.
const projects = [
  {
    n: '01',
    title: 'Project One',
    tag: 'Brand · Web',
    year: '2026',
    brief: 'A young studio needed an identity and a site that felt calm, not loud.',
    approach: 'One typeface, one colour, and motion only where it earned its place.',
    result: 'Launch-week enquiries tripled and the site loads in under two seconds.',
  },
  {
    n: '02',
    title: 'Project Two',
    tag: 'Identity',
    year: '2025',
    brief: 'A heritage brand wanted to feel modern without losing its story.',
    approach: 'We redrew the mark by hand and built a flexible system around it.',
    result: 'Rolled out across packaging, signage and digital in a single season.',
  },
  {
    n: '03',
    title: 'Project Three',
    tag: '3D · Motion',
    year: '2025',
    brief: 'A product too small to photograph well needed to be seen up close.',
    approach: 'A real-time 3D model the visitor can turn, with a cinematic intro.',
    result: 'Average time on page doubled; the render became the campaign.',
  },
  {
    n: '04',
    title: 'Project Four',
    tag: 'Web Design',
    year: '2024',
    brief: 'A portfolio that had outgrown its template and its navigation.',
    approach: 'A single scrolling story with clear chapters and fast transitions.',
    result: 'Cleaner structure, better accessibility scores, far less clutter.',
  },
]

export default function Work() {
  const root = useRef<HTMLElement>(null)
  const { active, bind } = useHoverSelect(0)
  const p = projects[active]

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.work-item, .work-panel', {
        opacity: 0,
        x: -50,
        duration: 1.1,
        stagger: 0.14,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.work-list', start: 'top 80%' },
      })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section id="work" ref={root} className="section-shell px-8 py-40 md:pl-12 md:pr-[50%]">
      <div className="lux-panel lux-panel--work ">
      <p className="mb-16 text-xs uppercase tracking-[0.4em] text-gold">Selected Work</p>

      <div className="work-list">
        <div className="border-b border-white/10">
          {projects.map((it, i) => (
            <article
              key={it.n}
              {...bind(i)}
              className={`work-item group grid cursor-pointer grid-cols-[3rem_1fr_auto] items-baseline gap-4 border-t border-white/10 py-7 transition-colors duration-500 ${
                active === i ? 'is-active' : ''
              }`}
            >
              <span className="text-xs tracking-[0.3em] text-mute">{it.n}</span>
              <div>
                <h3>
                  <button
                    type="button"
                    className={`text-left font-display text-3xl font-light transition-all duration-500 md:text-4xl ${
                      active === i ? 'translate-x-3 text-paper' : 'text-paper/75'
                    }`}
                  >
                    {it.title}
                  </button>
                </h3>
                <p className="mt-2 text-xs uppercase tracking-[0.25em] text-mute">{it.tag}</p>
              </div>
              <span className="text-xs tracking-[0.3em] text-mute">{it.year}</span>
            </article>
          ))}
        </div>

        <div className="work-panel mt-8">
          <div key={active} className="detail-in min-h-[17rem] border border-white/10 bg-ink/75 p-8">
            <dl className="space-y-5 text-sm leading-relaxed">
              {(
                [
                  ['The brief', p.brief],
                  ['What we did', p.approach],
                  ['The result', p.result],
                ] as const
              ).map(([k, v]) => (
                <div key={k}>
                  <dt className="text-[10px] uppercase tracking-[0.3em] text-gold">{k}</dt>
                  <dd className="mt-1 text-paper/85">{v}</dd>
                </div>
              ))}
            </dl>
            <a
              href="#contact"
              className="mt-7 inline-block border-b border-gold/60 pb-1 text-[10px] uppercase tracking-[0.3em] transition-colors duration-500 hover:text-gold"
            >
              Talk about a project like this →
            </a>
          </div>
        </div>
      </div>
          </div>
    </section>
  )
}
