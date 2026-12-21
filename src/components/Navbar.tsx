import { useState } from 'react'

const links = ['About', 'Services', 'Work', 'Process', 'Contact']

export default function Navbar() {
  const [open, setOpen] = useState(false)
  return (
    <header className="fixed inset-x-0 top-0 z-50 grid grid-cols-[1fr_auto_1fr] items-center bg-gradient-to-b from-ink/85 to-transparent px-6 py-5 text-paper md:px-12 md:py-7">
      <a href="#top" className="col-start-1 justify-self-start font-display text-xl tracking-[0.18em] md:text-2xl">MARKEXAINDIA</a>

      <nav className="col-start-2 hidden gap-8 lg:flex">
        {links.map((link) => (
          <a key={link} href={`#${link.toLowerCase()}`} className="text-[10px] uppercase tracking-[0.25em] text-paper/65 transition-colors hover:text-gold">{link}</a>
        ))}
      </nav>

      <div className="col-start-3 justify-self-end">
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="text-[10px] uppercase tracking-[0.2em] lg:hidden">
          {open ? 'Close' : 'Menu'}
        </button>
        <a href="#contact" className="hidden border border-gold/45 px-4 py-2 text-[9px] uppercase tracking-[0.2em] text-gold transition-colors hover:bg-gold hover:text-ink lg:block">Say hello</a>
      </div>

      {open && (
        <nav className="detail-in absolute inset-x-0 top-full flex flex-col items-center gap-5 bg-ink/95 py-6 lg:hidden">
          {links.map((link) => (
            <a key={link} href={`#${link.toLowerCase()}`} onClick={() => setOpen(false)} className="text-xs uppercase tracking-[0.25em]">{link}</a>
          ))}
        </nav>
      )}
    </header>
  )
}