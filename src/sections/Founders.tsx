import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
const img = (id: string) => `https://res.cloudinary.com/k2adrkfy/image/upload/f_auto,q_auto,w_700/${id}`

// Edit the role and text to match the real founders.
const founders = [
  { src: img('v1797919567/include-boys-also.webp'), role: 'Design & Strategy', name: 'Aarav Sharma', years: 6, projects: 40, skills: 'Brand strategy, identity, Figma', text: 'Leads the brand thinking and every visual decision, from the first sketch to the final polish.' },
  { src: img('v1797919567/generated-image-accourdiing-to-tech-porfolio-webis.webp'), role: 'Build & Motion', name: 'Meera Kapoor', years: 5, projects: 32, skills: 'React, Three.js, GSAP', text: 'Leads the build, from motion and 3D to performance, so every site feels as good as it looks.' },
]

export default function Founders() {
  const [open, setOpen] = useState<number | null>(null)
  const f = open === null ? null : founders[open]
  useEffect(() => {
    if (open === null) return
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(null) }
    addEventListener('keydown', esc)
    document.documentElement.style.overflow = 'hidden'
    return () => { removeEventListener('keydown', esc); document.documentElement.style.overflow = '' }
  }, [open])
  return (
    <section id="founders" className="section-shell px-8 py-28 md:px-12">
      <div className="lux-panel mx-auto text-center">
        <p className="mb-6 text-xs uppercase tracking-[0.4em] text-gold">Founders</p>
        <h2 className="mx-auto mb-16 max-w-xl font-display text-4xl font-light leading-tight md:text-5xl">The people behind it.</h2>

        <div className="mx-auto grid max-w-3xl gap-x-20 gap-y-16 md:grid-cols-2">
          {founders.map((f, i) => (
            <div key={f.role} className="flex h-full flex-col items-center">
              <button type="button" onClick={() => setOpen(i)} aria-label={`About ${f.name}`} className="people-frame cursor-pointer pointer-events-auto w-44 rounded-t-full border border-gold/30 p-2 sm:w-52">
                <div className="overflow-hidden rounded-t-full">
                  <img src={f.src} alt={`Founder, ${f.role}`} loading="lazy" decoding="async" className="aspect-[3/4] w-full object-cover object-top" />
                </div>
              </button>
              <p className="mt-8 text-[10px] uppercase tracking-[0.35em] text-gold">Founder 0{i + 1}</p>
              <h3 className="mt-3 font-display text-3xl font-light">{f.role}</h3>
              <p className="mx-auto mt-3 max-w-xs text-sm leading-relaxed text-paper/75 mb-6">{f.text}</p>
              <button type="button" onClick={() => setOpen(i)} className="pill pointer-events-auto mt-auto">View profile</button>
            </div>
          ))}
        </div>
      </div>
      {f && createPortal(
        <div className={`sheet tone-${open! * 2}`} role="dialog" aria-modal="true" aria-label={f.name} data-lenis-prevent onClick={(e) => { if (e.target === e.currentTarget) setOpen(null) }}>
          <div className="sheet-card">
            <img src={f.src} alt="" />
            <div className="sheet-info">
            <h3 className="font-display text-4xl">{f.name}</h3>
            <b>{f.role}</b>
            <p>{f.text}</p>
            <p><b>{f.years}</b> years, <b>{f.projects}</b> projects</p>
            <p>{f.skills}</p>
            <button type="button" autoFocus onClick={() => setOpen(null)}>Close</button>
            </div>
          </div>
        </div>, document.body)}
    </section>
  )
}   