import { useEffect } from 'react'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)
// the phone address bar resizing should not re-measure the whole page mid-scroll
ScrollTrigger.config({ ignoreMobileResize: true })

export function useLenis() {
  useEffect(() => {
    const lenis = new Lenis({
      lerp: 0.085,
      wheelMultiplier: 0.9,
    })

    // smooth-scroll section links only: "#/..." links open pages, they are not scroll targets
    const onClick = (e: MouseEvent) => {
      const href = (e.target as Element).closest?.('a')?.getAttribute('href')
      if (href?.startsWith('#') && !href.startsWith('#/')) lenis.scrollTo(href)
    }
    addEventListener('click', onClick)

    lenis.on('scroll', ScrollTrigger.update)
    const tick = (time: number) => lenis.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)

    return () => {
      removeEventListener('click', onClick)
      gsap.ticker.remove(tick)
      lenis.destroy()
    }
  }, [])
}