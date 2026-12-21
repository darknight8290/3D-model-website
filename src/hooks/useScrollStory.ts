import { useEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

// Page-wide scroll effects: progress line, section pop-in and sliding interludes.
export function useScrollStory() {
  useEffect(() => {
    const media = gsap.matchMedia()
    gsap.to('.scroll-progress', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: true } })
    media.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.utils.toArray<HTMLElement>('.lux-panel').forEach((panel) => {
        gsap.from(panel, {
          opacity: 0, y: 70, scale: 0.96, filter: 'blur(10px)', duration: 1, ease: 'power3.out',
          clearProps: 'transform,filter',
          scrollTrigger: { trigger: panel, start: 'top 82%', toggleActions: 'play none none reverse' },
        })
      })
      gsap.utils.toArray<HTMLElement>('.interlude p').forEach((line, i) => {
        gsap.fromTo(line, { xPercent: i % 2 ? -18 : 18 }, {
          xPercent: i % 2 ? 6 : -6, ease: 'none',
          scrollTrigger: { trigger: line.parentElement, start: 'top bottom', end: 'bottom top', scrub: 0.6 },
        })
      })
    })
    return () => media.revert()
  }, [])
}
