import { useEffect, useRef } from 'react'
import { services, slug } from './Services'

// Sample details: replace with your real process, prices and examples.
const details = [
  { headline: 'A brand people recognise at a glance.', steps: ['Discovery workshop', 'Two creative directions', 'Refinement', 'Brand guidelines'], price: '₹25,000' },
  { headline: 'Websites that feel calm and work hard.', steps: ['Sitemap and wireframes', 'Visual design', 'Motion prototype', 'CMS handover'], price: '₹40,000' },
  { headline: 'Show your product from every angle.', steps: ['References and storyboard', 'Modelling', 'Lighting and animation', 'Final renders'], price: '₹30,000' },
  { headline: 'Fast builds that stay smooth on phones.', steps: ['Technical plan', 'Build in weekly stages', 'Device testing', 'Launch and support'], price: '₹50,000' },
]

// Example images, in the same order as the services. Swap them any time.
const img = (name: string, w: number) => `https://res.cloudinary.com/k2adrkfy/image/upload/f_auto,q_auto,w_${w}/v1798014208/${name}.webp`
const base = 'images-look-so-similar-give-diff-unique-something'
const images = [`${base}_1`, base, `${base}_3`, `${base}_2`]

export default function ServicePage({ id }: { id: string }) {
  const found = services.findIndex((s) => slug(s.title) === id)
  const i = Math.max(found, 0)
  const s = services[i], d = details[i]
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => { box.current?.scrollTo(0, 0) }, [id])
  useEffect(() => {
    document.documentElement.style.overflow = 'hidden'
    dispatchEvent(new CustomEvent('page-open', { detail: true })) // pauses the 3D tree
    return () => {
      document.documentElement.style.overflow = ''
      dispatchEvent(new CustomEvent('page-open', { detail: false }))
    }
  }, [])

  return (
    <div ref={box} data-lenis-prevent className={`sp tone-${i % 4}`}>
      <style>{css}</style>
      <nav aria-label="Services" className="sp-nav">
        <a href="#/">← Home</a>
        {services.map((x) => (
          <a key={x.n} href={`#/services/${slug(x.title)}`} aria-current={x === s ? 'page' : undefined}>{x.title}</a>
        ))}
      </nav>

      <div key={s.n} className="sp-in">
        <header className="sp-hero">
          <div>
            <h1>{s.title}</h1>
            <p className="sp-lead">{d.headline}</p>
            <p>{s.text}</p>
            <p className="sp-facts"><b>{s.time}</b><b>From {d.price}</b></p>
          </div>
          <img src={img(images[i], 1000)} alt={`Example of ${s.title} work`} />
        </header>

        <h2>How we do it</h2>
        <ol className="sp-steps">{d.steps.map((x, n) => <li key={x}><span>{n + 1}</span>{x}</li>)}</ol>

        <h2>What you get</h2>
        <ul className="sp-chips">{s.items.map((x) => <li key={x}>{x}</li>)}</ul>

        <h2>More services</h2>
        <div className="sp-more">
          {services.map((x, n) => n !== i && (
            <a key={x.n} href={`#/services/${slug(x.title)}`}>
              <img src={img(images[n], 500)} alt="" loading="lazy" />
              <span>{x.title}</span>
            </a>
          ))}
        </div>
        <a href="#contact" className="sp-cta">Talk about your project</a>
      </div>
    </div>
  )
}

const css = `
.sp { position: fixed; inset: 0; z-index: 70; overflow-y: auto; background: var(--c2); color: var(--tx); padding: 0 clamp(1rem, 5vw, 5rem) 4rem; animation: wipe .7s ease-in-out; }
.sp-nav { position: sticky; top: 0; z-index: 2; display: flex; gap: .5rem; overflow-x: auto; padding: 1rem 0; background: var(--c2); white-space: nowrap; }
.sp-nav a { padding: .55rem 1.1rem; border-radius: 99px; border: 1px solid var(--line); font: 600 .85rem var(--font-sans); }
.sp-nav a[aria-current] { background: var(--ac); color: var(--c2); }
.sp-in { max-width: 72rem; margin: auto; animation: sp-in .35s ease-out; }
@keyframes sp-in { from { opacity: 0; transform: translateY(12px); } }
.sp-hero { display: grid; gap: 2rem; align-items: center; padding-top: 2rem; }
.sp header.sp-hero { background: none; }
.sp h1 { font-size: clamp(2.6rem, 6vw, 5.5rem); line-height: 1.05; }
.sp h2 { font-size: 2rem; margin: 4rem 0 1.25rem; }
.sp-lead { font: 600 1.4rem var(--font-display); color: var(--ac); margin: 1rem 0; }
.sp-facts { display: flex; flex-wrap: wrap; gap: 1.5rem; margin-top: 1.5rem; font-size: 1.1rem; color: var(--ac); }
.sp-hero img { width: 100%; aspect-ratio: 4/5; max-height: 75vh; object-fit: cover; border-radius: 14rem 14rem 1.5rem 1.5rem; background: var(--c1); }
.sp-steps, .sp-more { display: grid; gap: 1rem; grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr)); }
.sp-steps li { background: var(--c1); border-radius: 1rem; padding: 1.25rem; font-weight: 600; }
.sp-steps span { display: block; font: 800 2.5rem var(--font-display); color: var(--ac); }
.sp-chips { display: flex; flex-wrap: wrap; gap: .75rem; }
.sp-chips li { border: 1px solid var(--ac); border-radius: 99px; padding: .7rem 1.2rem; }
.sp-more img { width: 100%; aspect-ratio: 4/3; object-fit: cover; border-radius: 1rem; }
.sp-more span { display: block; margin-top: .6rem; font: 600 1.25rem var(--font-display); }
.sp-cta { display: inline-block; margin-top: 3rem; padding: 1rem 1.8rem; border-radius: 99px; background: var(--ac); color: var(--c2); font-weight: 600; }
@media (min-width: 860px) { .sp-hero { grid-template-columns: 1.1fr 1fr; gap: 4rem; } }
@media (prefers-reduced-motion: reduce) { .sp-in { animation: none; } }
`
