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
  const [open, setOpen] = useState(0)
  const step = steps[open]

  const toggle = (i: number) => {
    setOpen(i)
    // the list height changed, so re-measure the scroll animations once it settles
    window.setTimeout(() => ScrollTrigger.refresh(), 750)
  }

  useEffect(() => {
    const ctx = gsap.context(() => {
      // the floating "Next" button would cover the cards, so it steps aside here
      ScrollTrigger.create({ trigger: root.current, start: 'top 60%', end: 'bottom 40%', toggleClass: { targets: document.documentElement, className: 'in-process' } })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section id="process" ref={root} className="section-shell px-5 py-28 md:px-12">
      <div className="process-wrap">
        <h2 className="font-display text-5xl md:text-6xl">How we work</h2>
        <p className="mt-3 mb-10 text-paper/80">Four stages, from first call to launch. Pick a ring to see each one.</p>

        <div className="process-list">
          <div className="rings" role="tablist" aria-label="Stages" style={{ '--at': open } as React.CSSProperties}>
            {steps.map((x, i) => (
              <button key={x.n} type="button" role="tab" aria-selected={open === i} onClick={() => toggle(i)}>
                <span className="ring" style={{ borderWidth: 2 + i * 2 }}>{x.n}</span>{x.title}
              </button>
            ))}
          </div>
          <article key={step.n} className={`tone-${open} themed stage pop-card`} role="tabpanel">
            <p className="text-sm font-semibold text-gold">{step.stage}</p>
            <h3 className="font-display text-4xl">{step.title}</h3>
            <p className="mt-2">{step.text}</p>
            <ul className="process-points">{step.points.map((pt) => <li key={pt}>{pt}</li>)}</ul>
            <p className="process-get"><b>You get</b>{step.get}</p>
          </article>
        </div>
      </div>
    </section>
  )
}
