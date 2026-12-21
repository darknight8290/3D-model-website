import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { TOTAL, pad } from '../data/chapters'

const split = (text: string, prefix: string) =>
  text.split('').map((ch, i) => (
    <span key={`${prefix}${i}`} className="hero-letter inline-block">{ch === ' ' ? '\u00a0' : ch}</span>
  ))

export default function Hero() {
  const root = useRef<HTMLElement>(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.hero-letter', { yPercent: 110, duration: 1.5, ease: 'power4.out', stagger: 0.05, delay: 1.1 })
      gsap.from('.hero-fade', { opacity: 0, y: 18, duration: 1.2, ease: 'power3.out', stagger: 0.16, delay: 1.8 })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section id="top" ref={root} className="relative flex h-screen flex-col items-center justify-center overflow-hidden px-6 text-center">
      <p className="hero-fade mb-7 font-mono text-[10px] uppercase tracking-[0.42em] text-gold md:text-xs">
        {pad(TOTAL)} systems · 01 tree
      </p>
      <h1 className="pb-3 font-display text-[15vw] font-light leading-[0.9] tracking-[-0.05em] md:text-[9.5vw]">
        <span className="block overflow-hidden pb-1">{split('Nature beyond', 'a')}</span>
        <span className="block overflow-hidden pb-1 italic text-gold/95">{split('technology', 'b')}</span>
      </h1>
      <p className="hero-fade mt-7 max-w-md text-xs leading-6 text-paper/70 md:text-sm">
        A tree already runs solar power, weather control, data networks and a resource grid. Scroll down and scan it, system by system.
      </p>
      <div className="hero-fade absolute bottom-10 flex flex-col items-center gap-3 font-mono text-[9px] uppercase tracking-[0.4em] text-mute">
        Scroll to scan <span className="h-11 w-px bg-gradient-to-b from-gold to-transparent" />
      </div>
    </section>
  )
}
