import { useEffect, useState } from 'react'

const items = [
  { id: 'top', label: 'Intro' },
  { id: 'about', label: 'About' },
  { id: 'services', label: 'Services' },
  { id: 'work', label: 'Work' },
  { id: 'process', label: 'Process' },
  { id: 'contact', label: 'Contact' },
]

// Small dot rail on the right: shows which chapter of the story you are in, click to jump.
export default function ChapterNav() {
  const [active, setActive] = useState('top')

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' },
    )
    items.forEach((i) => {
      const el = document.getElementById(i.id)
      if (el) io.observe(el)
    })
    return () => io.disconnect()
  }, [])

  return (
    <nav
      aria-label="Chapters"
      className="fixed right-6 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-end gap-5 md:flex"
    >
      {items.map((i) => (
        <a key={i.id} href={`#${i.id}`} className="group flex items-center gap-3">
          <span
            className={`text-[10px] uppercase tracking-[0.3em] transition-all duration-500 ${
              active === i.id
                ? 'translate-x-0 text-gold opacity-100'
                : 'translate-x-2 text-mute opacity-0 group-hover:translate-x-0 group-hover:opacity-100'
            }`}
          >
            {i.label}
          </span>
          <span
            className={`block rounded-full transition-all duration-500 ${
              active === i.id ? 'h-2.5 w-2.5 bg-gold' : 'h-1.5 w-1.5 bg-paper/40 group-hover:bg-paper'
            }`}
          />
        </a>
      ))}
    </nav>
  )
}
