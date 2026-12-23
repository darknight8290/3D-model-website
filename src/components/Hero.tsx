import { useEffect, useRef } from 'react'

export default function Hero() {
  const cue = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // fully visible at the top, gone after scrolling about a third of the screen
    const fade = () => {
      if (cue.current) cue.current.style.opacity = String(Math.max(0, 1 - window.scrollY / (window.innerHeight * 0.35)))
    }
    fade()
    window.addEventListener('scroll', fade, { passive: true })
    return () => window.removeEventListener('scroll', fade)
  }, [])

  return (
    <section id="top" className="relative flex h-screen flex-col items-center justify-end pb-8">
      <h1 className="sr-only">MarkexaIndia Portfolio</h1>
      <div ref={cue} className="flex flex-col items-center gap-3 text-[9px] uppercase tracking-[0.4em] text-mute transition-opacity duration-500 ease-out">
        Scroll to explore <span className="h-10 w-px bg-gradient-to-b from-gold to-transparent" />
      </div>
    </section>
  )
}