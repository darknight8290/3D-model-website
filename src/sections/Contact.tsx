import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

import ContactForm from '../components/ContactForm'

gsap.registerPlugin(ScrollTrigger)

export default function Contact() {
  const root = useRef<HTMLElement>(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.contact-fade', {
        opacity: 0,
        y: 30,
        duration: 1.2,
        stagger: 0.15,
        ease: 'power3.out',
        scrollTrigger: { trigger: root.current, start: 'top 60%' },
      })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section
      id="contact"
      ref={root}
      className="section-shell flex min-h-screen flex-col items-center justify-between px-8 pb-24 pt-40 text-center md:px-12"
    >
      <div className="lux-panel lux-panel--contact">
      <div className="flex flex-1 flex-col items-center justify-center">
        <p className="contact-fade mb-8 text-xs uppercase tracking-[0.4em] text-gold">Contact</p>
        <h2 className="contact-fade font-display text-5xl font-light leading-[1.1] md:text-8xl">
          Let’s grow something
          <br />
          that lasts.
        </h2>
        <ContactForm />
      </div>

      <footer className="flex w-full flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-[10px] uppercase tracking-[0.3em] text-mute md:flex-row">
        <span>© 2026 MarkexaIndia</span>
        <span className="flex gap-6">
          {['Instagram', 'LinkedIn', 'Behance'].map((n) => (
            <a key={n} href={`https://www.${n.toLowerCase()}.com`} target="_blank" rel="noreferrer" className="hover:text-gold">{n}</a>
          ))}
        </span>
      </footer>
          </div>
    </section>
  )
}