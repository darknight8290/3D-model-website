import { EMAIL } from './ContactForm'

// Edit these links and details with your real ones.
const socials = [
  ['Instagram', 'https://www.instagram.com', 'M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4zm5 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm5.2-1.3h.01'],
  ['LinkedIn', 'https://www.linkedin.com', 'M6 10v9M6 5.5v.01M11 19v-9m0 4c0-5 8-5.5 8 0v5'],
]

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="grid gap-8 md:grid-cols-2">
        <div>
          <p className="font-display text-3xl">MarkexaIndia</p>
          <p className="mt-2 max-w-xs text-sm">Brands and websites, rooted in strategy and shaped by craft.</p>
        </div>
        <div className="md:text-right">
          <a href={`mailto:${EMAIL}`} className="text-base font-semibold hover:text-gold">{EMAIL}</a>
          <div className="mt-4 flex gap-3 md:justify-end">
            {socials.map(([name, url, d]) => (
              <a key={name} href={url} target="_blank" rel="noreferrer" aria-label={name} title={name} className="social">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
              </a>
            ))}
          </div>
        </div>
      </div>
      <p className="mt-8 border-t border-white/15 pt-4 text-xs">© 2026 MarkexaIndia. All rights reserved.</p>
    </footer>
  )
}
