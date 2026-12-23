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
      className="section-shell flex min-h-screen flex-col items-center justify-between px-8 pb-10 pt-32 text-center md:px-12"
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


          </div>
    </section>
  )
}