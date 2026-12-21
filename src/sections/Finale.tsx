import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export default function Finale({ onAbout }: { onAbout: () => void }) {
  const root = useRef<HTMLElement>(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.contact-fade', {
        opacity: 0, y: 30, duration: 1.2, stagger: 0.15, ease: 'power3.out',
        scrollTrigger: { trigger: root.current, start: 'top 60%' },
      })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section id="contact" ref={root} className="section-shell flex min-h-screen flex-col items-center justify-between px-8 pb-10 pt-40 text-center md:px-12">
      <div className="lux-panel lux-panel--contact">
        <div className="flex flex-1 flex-col items-center justify-center">
          <p className="contact-fade mb-8 font-mono text-[10px] uppercase tracking-[0.4em] text-gold">Seven systems, one tree</p>
          <h2 className="contact-fade font-display text-5xl font-light leading-[1.1] md:text-8xl">
            Nature solved it first.
            <br />
            <span className="italic text-gold/95">Now we learn from it.</span>
          </h2>
          <a
            href="mailto:hello@markesha.com"
            className="contact-fade mt-12 border-b border-gold/60 pb-1 font-mono text-xs uppercase tracking-[0.3em] transition-colors duration-500 hover:text-gold"
          >
            hello@markesha.com
          </a>
          <button
            type="button"
            onClick={onAbout}
            className="contact-fade pointer-events-auto mt-6 font-mono text-[10px] uppercase tracking-[0.3em] text-mute transition-colors hover:text-paper"
          >
            About &amp; credits ↗
          </button>
        </div>

        <footer className="flex w-full flex-col items-center justify-between gap-4 border-t border-paper/15 pt-6 font-mono text-[10px] uppercase tracking-[0.3em] text-mute md:flex-row">
          <span>© 2026 Markesha</span>
          <span>Instagram · LinkedIn · Behance</span>
        </footer>
      </div>
    </section>
  )
}
