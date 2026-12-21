import { useEffect } from 'react'

const blocks = [
  {
    title: 'About',
    text: 'Nature Beyond Technology is a scroll-driven walk through one tree, read as if it were infrastructure: power, weather, climate control, data, defence, sensing and a shared resource grid.',
  },
  {
    title: 'Concept reference',
    text: 'The seven-system “tree as technology” scan format is inspired by nature-beyond.tech. All copy, code and visuals here are written fresh for this project.',
  },
  {
    title: 'Credits',
    text: 'The tree, roots, fungal grid and fireflies are generated procedurally in code, so there are no external 3D models or textures. Built with React, three.js (react-three-fiber), GSAP and Lenis.',
  },
]

export default function AboutPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  return (
    <div
      className={`fixed inset-0 z-[70] transition-opacity duration-500 ${open ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
      role="dialog"
      aria-modal="true"
      aria-label="About and credits"
      aria-hidden={!open}
    >
      <button type="button" aria-label="Close" tabIndex={open ? 0 : -1} onClick={onClose} className="absolute inset-0 h-full w-full cursor-default bg-ink/70 backdrop-blur-sm" />
      <aside
        className={`absolute right-0 top-0 h-full w-full max-w-md overflow-y-auto border-l border-gold/30 bg-ink/95 p-8 pt-24 transition-transform duration-700 ease-out md:p-12 md:pt-28 ${open ? 'translate-x-0' : 'translate-x-full'}`}
      >
        <button type="button" tabIndex={open ? 0 : -1} onClick={onClose} className="absolute right-6 top-6 font-mono text-[10px] uppercase tracking-[0.3em] text-gold hover:text-paper md:right-10 md:top-8">Close ✕</button>
        {blocks.map((b) => (
          <section key={b.title} className="mb-10">
            <h3 className="font-mono text-[10px] uppercase tracking-[0.35em] text-gold">{b.title}</h3>
            <p className="mt-3 text-sm leading-7 text-paper/80">{b.text}</p>
          </section>
        ))}
        <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-mute">Contact · hello@markesha.com</p>
      </aside>
    </div>
  )
}
