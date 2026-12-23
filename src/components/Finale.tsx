import { useEffect, useRef } from 'react'

// Glowing particles rise from the canopy and form the studio name.
export default function Finale() {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = canvas.current!, g = c.getContext('2d')!
    let frame = 0
    const play = () => {
      const w = (c.width = c.clientWidth), h = (c.height = c.clientHeight)
      const size = Math.min(w / 9.5, 110)
      g.font = `${size}px "Cormorant Garamond", serif`; g.textAlign = 'center'; g.fillStyle = '#fff'
      g.fillText('MARKEXAINDIA', w / 2, h * 0.22)
      const data = g.getImageData(0, 0, w, h).data, step = Math.max(2, Math.round(size / 26))
      const dots: number[][] = []
      for (let y = 0; y < h; y += step) for (let x = 0; x < w; x += step)
        if (data[(y * w + x) * 4 + 3] > 140) dots.push([x, y, w / 2 + (Math.random() - 0.5) * w * 0.5, h * (0.4 + Math.random() * 0.25), Math.random() * 1200])
      const start = performance.now()
      const still = matchMedia('(prefers-reduced-motion: reduce)').matches
      const draw = (now: number) => {
        const t = still ? 9000 : now - start
        g.clearRect(0, 0, w, h)
        const glow = g.createRadialGradient(w / 2, h * 0.5, 0, w / 2, h * 0.5, Math.min(w, h) * 0.55)
        glow.addColorStop(0, `rgba(255,196,96,${0.28 * Math.min(1, t / 1500)})`); glow.addColorStop(1, 'rgba(255,196,96,0)')
        g.fillStyle = glow; g.fillRect(0, 0, w, h)
        g.fillStyle = '#ffe2a0'
        for (const [x, y, sx, sy, delay] of dots) {
          const k = Math.max(0, Math.min(1, (t - 600 - delay) / 2200)), e = 1 - (1 - k) ** 3
          g.globalAlpha = Math.min(1, t / 800) * (0.75 + 0.25 * Math.sin(now / 300 + delay))
          g.fillRect(sx + (x - sx) * e + Math.sin(k * Math.PI) * 30 * Math.sin(delay), sy + (y - sy) * e, 2, 2)
        }
        g.globalAlpha = 1
        frame = requestAnimationFrame(draw)
      }
      frame = requestAnimationFrame(draw)
    }
    const seen = new IntersectionObserver(([entry]) => { cancelAnimationFrame(frame); if (entry.isIntersecting) play() }, { threshold: 0.6 })
    seen.observe(c)
    return () => { seen.disconnect(); cancelAnimationFrame(frame) }
  }, [])
  return (
    <section id="finale" aria-label="MarkexaIndia" style={{ height: '100svh' }}>
      <canvas ref={canvas} style={{ width: '100%', height: '100%', display: 'block' }} />
    </section>
  )
}
