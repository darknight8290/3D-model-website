import { useEffect, useRef, useState } from 'react'

const items = [
  { id: 'top', label: 'Intro' },
  { id: 'about', label: 'About' },
  { id: 'founders', label: 'Founders' },
  { id: 'services', label: 'Services' },
  { id: 'work', label: 'Work' },
  { id: 'process', label: 'Process' },
  { id: 'team', label: 'Team' },
  { id: 'faq', label: 'FAQ' },
  { id: 'contact', label: 'Contact' },
]

// A thin branch on the right with a small leaf for every chapter. The gold line grows as you scroll.
export default function ChapterNav() {
  const [active, setActive] = useState('top')
  const grow = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' },
    )
    items.forEach((i) => { const el = document.getElementById(i.id); if (el) io.observe(el) })
    const onScroll = () => {
      const p = window.scrollY / Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
      if (grow.current) grow.current.style.transform = `scaleY(${Math.min(1, p)})`
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => { io.disconnect(); window.removeEventListener('scroll', onScroll) }
  }, [])

  return (
    <nav aria-label="Chapters" className="fixed right-8 top-1/2 z-40 hidden -translate-y-1/2 md:block">
      <span aria-hidden="true" className="absolute bottom-2 right-[4px] top-2 w-px bg-white/15" />
      <span ref={grow} aria-hidden="true" className="absolute bottom-2 right-[4px] top-2 w-px origin-top bg-gold" style={{ transform: 'scaleY(0)' }} />
      <div className="relative flex flex-col items-end gap-6">
        {items.map((i) => (
          <a key={i.id} href={`#${i.id}`} aria-label={i.label} className="group flex items-center gap-3">
            <span className={`text-[10px] uppercase tracking-[0.3em] transition-all duration-500 ${active === i.id ? 'translate-x-0 text-gold opacity-100' : 'translate-x-2 text-mute opacity-0 group-hover:translate-x-0 group-hover:opacity-100'}`}>{i.label}</span>
            <span className={`block rounded-bl-full rounded-tr-full transition-all duration-500 ${active === i.id ? 'h-3 w-3 -rotate-12 bg-gold' : 'h-2 w-2 -rotate-12 bg-paper/40 group-hover:bg-paper'}`} />
          </a>
        ))}
      </div>
    </nav>
  )
}
