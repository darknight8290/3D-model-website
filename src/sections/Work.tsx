import './cards.css'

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
const photos = ['1798028884/give-another-4-with-unique-and-also-give-backgorun_3', '1798028885/give-another-4-with-unique-and-also-give-backgorun_2', '1798028885/give-another-4-with-unique-and-also-give-backgorun', '1798028886/give-another-4-with-unique-and-also-give-backgorun_1']
  .map((path) => `https://res.cloudinary.com/k2adrkfy/image/upload/f_auto,q_auto,w_900/v${path}.webp`)

// Projects hang one below another from a single vine.
export default function Work() {
  return (
    <section id="work" className="section-shell px-6 py-32 md:px-12">
      <h2 className="mb-12 text-center font-display text-5xl md:text-7xl">Selected work</h2>
      <div className="vine">
        {projects.map((p, i) => (
          <article key={p.n} className="vine-item">
            <img src={photos[i]} alt={p.title} loading="lazy" className="vine-photo" />
            <div className="vine-card">
              <p className="flex justify-between text-sm font-semibold text-gold"><span>{p.tag}</span><span>{p.year}</span></p>
              <h3 className="mt-3 font-display text-3xl md:text-4xl">{p.title}</h3>
              <dl className="mt-5 space-y-3 text-sm leading-relaxed">
                {([['The brief', p.brief], ['What we did', p.approach], ['The result', p.result]] as const).map(([k, v]) => (
                  <div key={k}><dt className="font-semibold text-gold">{k}</dt><dd>{v}</dd></div>
                ))}
              </dl>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
