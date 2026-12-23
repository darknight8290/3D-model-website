import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

import './process.css'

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
      // the floating "Next" button would cover the cards, so it steps aside here
      ScrollTrigger.create({ trigger: root.current, start: 'top 60%', end: 'bottom 40%', toggleClass: { targets: document.documentElement, className: 'in-process' } })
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
    <section id="process" ref={root} className="section-shell px-5 py-28 md:px-12">
      <div className="process-wrap">
        <h2 className="font-display text-5xl md:text-6xl">How we work</h2>
        <p className="mt-3 mb-10 text-paper/80">Four stages, from first call to launch. Tap a stage to see more.</p>

        <div className="process-list">
          <span className="process-line" />
          {steps.map((s, i) => {
            const isOpen = open === i
            return (
              <article key={s.n} className={`process-step ${isOpen ? 'is-open' : ''}`}>
                <span aria-hidden="true" className="process-num">{s.n}</span>
                <div className="process-card">
                  <h3>
                    <button type="button" aria-expanded={isOpen} onClick={() => toggle(i)} className="process-head">
                      <span className="font-display text-3xl">{s.title}</span>
                      <span className="process-stage">{s.stage}</span>
                      <span aria-hidden="true" className="process-plus">+</span>
                    </button>
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-paper/85">{s.text}</p>
                  <div className={`grid transition-[grid-template-rows,opacity,visibility] duration-700 ease-out ${isOpen ? 'visible grid-rows-[1fr] opacity-100' : 'invisible grid-rows-[0fr] opacity-0'}`}>
                    <div className="overflow-hidden">
                      <ul className="process-points">
                        {s.points.map((pt) => <li key={pt}>{pt}</li>)}
                      </ul>
                      <p className="process-get"><b>You get</b>{s.get}</p>
                    </div>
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
