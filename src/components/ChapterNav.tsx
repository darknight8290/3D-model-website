import { CHAPTERS } from '../data/chapters'

const items = [
  { id: 'top', label: 'Intro' },
  ...CHAPTERS.map((c) => ({ id: c.id, label: c.short })),
  { id: 'contact', label: 'Contact' },
]

// Dot rail on the right: shows which system you are scanning, click to jump.
export default function ChapterNav({ activeId }: { activeId: string }) {
  return (
    <nav
      aria-label="Chapters"
      className="fixed right-6 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-end gap-4 md:flex"
    >
      {items.map((i) => (
        <a key={i.id} href={`#${i.id}`} className="group flex items-center gap-3">
          <span
            className={`font-mono text-[10px] uppercase tracking-[0.3em] transition-all duration-500 ${
              activeId === i.id
                ? 'translate-x-0 text-gold opacity-100'
                : 'translate-x-2 text-mute opacity-0 group-hover:translate-x-0 group-hover:opacity-100'
            }`}
          >
            {i.label}
          </span>
          <span
            className={`block rounded-full transition-all duration-500 ${
              activeId === i.id ? 'h-2.5 w-2.5 bg-gold' : 'h-1.5 w-1.5 bg-paper/40 group-hover:bg-paper'
            }`}
          />
        </a>
      ))}
    </nav>
  )
}
