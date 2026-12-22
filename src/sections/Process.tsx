import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

// Each stage matches a part of the tree you are scrolling past.
const steps = [
  {
    n: '01',
    stage: 'Roots',
    title: 'Discover',
    text: 'We listen first: your goals, your audience, your story.',
    points: ['A short kickoff call and a written brief', 'Audience and competitor review', 'Agreed scope, timeline and budget'],
    get: 'A one-page plan everyone signs off on',
  },
  {
    n: '02',
    stage: 'Trunk',
    title: 'Design',
    text: 'Quiet, considered concepts shaped around what matters.',
    points: ['Two directions, not ten', 'Type, colour and motion tested on real content', 'One round of focused feedback, then refine'],
    get: 'Approved designs and a motion prototype',
  },
  {
    n: '03',
    stage: 'Branches',
    title: 'Build',
    text: 'Fast, polished development with motion and detail.',
    points: ['Clean React build with a performance budget', 'Tested on phones, tablets and slow connections', 'Weekly links so you see it growing'],
    get: 'A working site on a private preview link',
  },
  {
    n: '04',
    stage: 'Bloom',
    title: 'Launch',
    text: 'A careful release, then support as you grow.',
    points: ['Final checks, analytics and redirects', 'Launch day on standby', '30 days of free fixes and tweaks'],
    get: 'A live site, a handover guide and ongoing support',
  },
]

export default function Process() {
  const root = useRef<HTMLElement>(null)
  const [open, setOpen] = useState<number | null>(0)

  const toggle = (i: number) => {
    setOpen((o) => (o === i ? null : i))
    // the list height changed, so re-measure the scroll animations once it settles
    window.setTimeout(() => ScrollTrigger.refresh(), 750)
  }

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.process-line',
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: '.process-list',
            start: 'top 70%',
            end: 'bottom 60%',
            scrub: true,
          },
        },
      )
      gsap.from('.process-step', {
        opacity: 0,
        y: 40,
        duration: 1.1,
        stagger: 0.2,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.process-list', start: 'top 80%' },
      })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section id="process" ref={root} className="section-shell py-28 pl-8 pr-8 md:pl-[50%] md:pr-28">
      <div className="lux-panel lux-panel--process ">
      <p className="mb-16 text-xs uppercase tracking-[0.4em] text-gold">Process</p>

      <div className="process-list relative space-y-12 pl-10">
        <span className="process-line absolute left-0 top-0 h-full w-px origin-top bg-gold/60" />
        {steps.map((s, i) => {
          const isOpen = open === i
          return (
            <article key={s.n} className="process-step">
              <h3>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => toggle(i)}
                  className="group flex w-full items-baseline gap-4 text-left"
                >
                  <span className="text-xs tracking-[0.3em] text-mute">{s.n}</span>
                  <span
                    className={`font-display text-3xl font-light transition-colors duration-500 md:text-4xl ${
                      isOpen ? 'text-paper' : 'text-paper/75 group-hover:text-paper'
                    }`}
                  >
                    {s.title}
                  </span>
                  <span className="text-[10px] uppercase tracking-[0.3em] text-gold">{s.stage}</span>
                  <span
                    aria-hidden
                    className={`ml-auto text-xl text-gold transition-transform duration-500 ${isOpen ? 'rotate-45' : ''}`}
                  >
                    +
                  </span>
                </button>
              </h3>
              <p className="mt-3 max-w-sm text-sm text-mute">{s.text}</p>

              <div
                className={`grid transition-[grid-template-rows,opacity] duration-700 ease-out ${
                  isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                }`}
              >
                <div className="overflow-hidden">
                  <ul className="mt-5 max-w-sm space-y-2 border-l border-gold/40 pl-5 text-sm text-paper/80">
                    {s.points.map((pt) => (
                      <li key={pt}>{pt}</li>
                    ))}
                  </ul>
                  <p className="mt-4 max-w-sm text-[10px] uppercase tracking-[0.25em] text-gold">
                    You get: <span className="text-paper/80">{s.get}</span>
                  </p>
                </div>
              </div>
            </article>
          )
        })}
      </div>
          </div>
    </section>
  )
}
