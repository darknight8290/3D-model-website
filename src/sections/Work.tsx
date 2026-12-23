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

// Project cards held like a hand of cards: point at one to pull it out.
export default function Work() {
  return (
    <section id="work" className="section-shell px-6 py-32 md:px-12">
      <h2 className="mb-12 text-center font-display text-5xl md:text-7xl">Selected work</h2>
      <style>{`.fan .fan-card { background: linear-gradient(160deg, #26402a, #152419); } @media (min-width: 1024px) { .fan .fan-card { min-height: 26rem; } }`}</style>
      <div className="fan">
        {projects.map((p, i) => (
          <article key={p.n} tabIndex={0} className="fan-card" style={{ ['--o' as string]: i - 1.5 }}>
            <p className="flex justify-between text-sm font-semibold text-gold"><span>{p.tag}</span><span>{p.year}</span></p>
            <h3 className="mt-3 font-display text-4xl">{p.title}</h3>
            <dl className="mt-5 space-y-3 text-sm leading-relaxed">
              {([['The brief', p.brief], ['What we did', p.approach], ['The result', p.result]] as const).map(([k, v]) => (
                <div key={k}><dt className="font-semibold text-gold">{k}</dt><dd>{v}</dd></div>
              ))}
            </dl>
          </article>
        ))}
      </div>
    </section>
  )
}
