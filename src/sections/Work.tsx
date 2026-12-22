import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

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

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.hang-wrap', { opacity: 0, y: -30, duration: 1, stagger: 0.12, ease: 'power3.out', scrollTrigger: { trigger: '.work-list', start: 'top 85%' } })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section id="work" ref={root} className="section-shell px-8 py-32 md:px-12">
      <div className="lux-panel" style={{ maxWidth: 'none' }}>
        <p className="mb-12 text-xs uppercase tracking-[0.4em] text-gold">Selected Work</p>
        <div className="work-list relative grid gap-x-6 gap-y-10 md:grid-cols-2 2xl:grid-cols-4">
          <span aria-hidden="true" className="absolute left-0 right-0 top-0 hidden h-[3px] rounded-full md:block" style={{ background: 'linear-gradient(90deg, transparent, #6b5230 3%, #8a6a3a 50%, #6b5230 97%, transparent)' }} />
          {projects.map((p, i) => (
            <div key={p.n} className="hang-wrap">
              <div className="hang pt-14" style={{ ['--d' as string]: `${-i * 1.3}s` }}>
                <span aria-hidden="true" className="absolute left-[18%] top-0 h-14 w-px bg-gold/50" />
                <span aria-hidden="true" className="absolute right-[18%] top-0 h-14 w-px bg-gold/50" />
                <span aria-hidden="true" className="absolute left-[18%] top-0 h-3 w-2 -translate-x-1/2 -rotate-12 rounded-bl-full rounded-tr-full bg-gold" />
                <span aria-hidden="true" className="absolute right-[18%] top-0 h-3 w-2 translate-x-1/2 rotate-12 rounded-bl-full rounded-tr-full bg-gold" />
                <article className="work-item border border-gold/30 bg-ink/15 p-6 transition-colors duration-500 hover:border-gold/60">
                  <p className="flex justify-between text-xs tracking-[0.3em] text-mute"><span>{p.n}</span><span>{p.year}</span></p>
                  <h3 className="mt-3 font-display text-3xl font-light">{p.title}</h3>
                  <p className="mt-2 text-xs uppercase tracking-[0.25em] text-gold">{p.tag}</p>
                  <dl className="mt-5 space-y-3 text-[13px] leading-relaxed text-paper/80">
                    {([['The brief', p.brief], ['What we did', p.approach], ['The result', p.result]] as const).map(([k, v]) => (
                      <div key={k}><dt className="text-[10px] uppercase tracking-[0.3em] text-mute">{k}</dt><dd className="mt-1">{v}</dd></div>
                    ))}
                  </dl>
                  <a href="#contact" className="mt-5 inline-block border-b border-gold/60 pb-1 text-[10px] uppercase tracking-[0.3em] transition-colors hover:text-gold">Talk about a project →</a>
                </article>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
