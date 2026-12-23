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
          opacity: 0, y: 70, scale: 0.96, duration: 1, ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: { trigger: panel, start: 'top 92%', toggleActions: 'play none none none' },
        })
      })
      // headings rise word by word
      gsap.utils.toArray<HTMLElement>('.section-shell h2').forEach((h) => {
        if (!h.dataset.split) {
          if (h.children.length) return
          const words = (h.textContent ?? '').trim().split(/\s+/)
          h.textContent = ''
          words.forEach((w, i) => {
            const mask = document.createElement('span')
            mask.style.cssText = 'display:inline-block;overflow:hidden;vertical-align:bottom;padding-bottom:.12em'
            const word = document.createElement('span')
            word.className = 'word'; word.style.display = 'inline-block'; word.textContent = w
            mask.appendChild(word)
            h.appendChild(mask)
            if (i < words.length - 1) h.appendChild(document.createTextNode(' '))
          })
          h.dataset.split = '1'
        }
        gsap.from(h.querySelectorAll('.word'), { yPercent: 115, duration: 1.1, stagger: 0.08, ease: 'power4.out', scrollTrigger: { trigger: h, start: 'top 88%' } })
      })
      gsap.utils.toArray<HTMLElement>('.interlude-unused').forEach((line, i) => {
        gsap.fromTo(line, { xPercent: i % 2 ? 70 : -70, opacity: 0 }, {
          xPercent: 0, opacity: 1, ease: 'power2.out',
          scrollTrigger: { trigger: line.parentElement, start: 'top 90%', end: 'top 35%', scrub: 0.8 },
        })
      })
    })
    // measure again whenever fonts, images or the scene change the page height, so text appears on time
    let timer = 0
    const refresh = () => { clearTimeout(timer); timer = window.setTimeout(() => ScrollTrigger.refresh(), 150) }
    const resize = new ResizeObserver(refresh)
    resize.observe(document.body)
    window.addEventListener('load', refresh)
    window.addEventListener('scene-ready', refresh)
    document.fonts?.ready.then(refresh)
    return () => {
      clearTimeout(timer)
      resize.disconnect()
      window.removeEventListener('load', refresh)
      window.removeEventListener('scene-ready', refresh)
      media.revert()
    }
  }, [])
}
