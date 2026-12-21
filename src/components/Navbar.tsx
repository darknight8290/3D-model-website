export default function Navbar({ onAbout }: { onAbout: () => void }) {
  return (
    <header className="fixed inset-x-0 top-0 z-50 flex items-center justify-between bg-gradient-to-b from-ink/85 to-transparent px-6 py-5 text-paper md:px-12 md:py-7">
      <a href="#top" className="font-display text-xl tracking-[0.18em] md:text-2xl">NATURE BEYOND</a>
      <nav className="hidden gap-8 md:flex">
        <a href="#solar" className="font-mono text-[10px] uppercase tracking-[0.25em] text-paper/65 transition-colors duration-300 hover:text-gold">Systems</a>
        <button type="button" onClick={onAbout} className="font-mono text-[10px] uppercase tracking-[0.25em] text-paper/65 transition-colors duration-300 hover:text-gold">About</button>
        <a href="#contact" className="font-mono text-[10px] uppercase tracking-[0.25em] text-paper/65 transition-colors duration-300 hover:text-gold">Contact</a>
      </nav>
      <button type="button" onClick={onAbout} className="border border-gold/45 px-3 py-2 font-mono text-[9px] uppercase tracking-[0.2em] text-gold transition-colors hover:bg-gold hover:text-ink md:hidden">About</button>
      <a href="#contact" className="hidden border border-gold/45 px-4 py-2 font-mono text-[9px] uppercase tracking-[0.2em] text-gold transition-colors hover:bg-gold hover:text-ink md:block">Say hello</a>
    </header>
  )
}
