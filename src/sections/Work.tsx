import { useRef, type CSSProperties, type UIEvent } from 'react'
// Placeholder stories: replace with real projects.
export const projects = [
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

// same order as the projects above; Cloudinary resizes and compresses each one
import './cards.css'

const photos = ['1798028884/give-another-4-with-unique-and-also-give-backgorun_3', '1798028885/give-another-4-with-unique-and-also-give-backgorun_2', '1798028885/give-another-4-with-unique-and-also-give-backgorun', '1798028886/give-another-4-with-unique-and-also-give-backgorun_1']
  .map((path) => `https://res.cloudinary.com/k2adrkfy/image/upload/f_auto,q_auto,w_900/v${path}.webp`)

// Cards slide sideways and pile up on the left, like a deck.
export default function Work() {
  const box = useRef<HTMLDivElement>(null)
  const cards = () => Array.from(box.current!.querySelectorAll<HTMLElement>('.stack-card'))
  const step = () => cards()[0].offsetWidth + 4 // card width + gap - visible edge
  const move = (dir: number) => box.current!.scrollBy({ left: dir * step(), behavior: 'smooth' })
  // a card shrinks a little as the next one slides over it
  const onScroll = (e: UIEvent<HTMLDivElement>) => {
    const x = e.currentTarget.scrollLeft, w = step()
    cards().forEach((c, i) => c.style.setProperty('--cover', String(Math.min(1, Math.max(0, x / w - i)))))
  }
  return (
    <section id="work" className="section-shell px-5 py-32 md:px-12">
      <div className="mx-auto max-w-4xl">
        <h2 className="mb-10 font-display text-5xl md:text-7xl">Selected work</h2>
        <div ref={box} className="stack" onScroll={onScroll} data-lenis-prevent-horizontal>
          <div className="stack-track">
            {projects.map((p, i) => (
              <article key={p.n} className={`stack-card themed tone-${i}`} style={{ '--i': i } as CSSProperties}>
                <img src={photos[i]} alt={p.title} loading="lazy" />
                <div className="stack-body">
                  <p className="flex justify-between text-sm font-semibold text-gold"><span>{p.tag}</span><span>{p.year}</span></p>
                  <h3 className="mt-1 font-display text-3xl md:text-4xl">{p.title}</h3>
                  <dl className="mt-3 space-y-2 text-sm leading-snug">
                    {([['The brief', p.brief], ['What we did', p.approach], ['The result', p.result]] as const).map(([k, v]) => (
                      <div key={k}><dt className="font-semibold text-gold">{k}</dt><dd>{v}</dd></div>
                    ))}
                  </dl>
                </div>
              </article>
            ))}
            <span className="stack-end" aria-hidden="true" />
          </div>
        </div>
        <div className="stack-nav">
          <button type="button" aria-label="Previous project" onClick={() => move(-1)}>←</button>
          <button type="button" aria-label="Next project" onClick={() => move(1)}>→</button>
        </div>
      </div>
    </section>
  )
}
