import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { CHAPTERS, TOTAL, pad } from '../data/chapters'

// Scan-style overlay: corner brackets, chapter counter, scan label and a live humidity / temperature readout.
export default function HUD({ activeId }: { activeId: string }) {
  const chapter = CHAPTERS.find((c) => c.id === activeId)
  const index = chapter ? CHAPTERS.indexOf(chapter) + 1 : activeId === 'contact' ? TOTAL : 0
  const label = chapter ? chapter.scan : activeId === 'contact' ? 'Scan complete' : 'Standing by'

  const hum = useRef<HTMLSpanElement>(null)
  const temp = useRef<HTMLSpanElement>(null)
  const vals = useRef({ h: 60, t: 28 })

  useEffect(() => {
    const target = chapter ?? { humidity: 60, temp: 28 }
    const tween = gsap.to(vals.current, {
      h: target.humidity,
      t: target.temp,
      duration: 1.6,
      ease: 'power2.out',
      onUpdate: () => {
        if (hum.current) hum.current.textContent = `${Math.round(vals.current.h)}%`
        if (temp.current) temp.current.textContent = `${Math.round(vals.current.t)}°C`
      },
    })
    return () => { tween.kill() }
  }, [activeId, chapter])

  return (
    <div className="hud pointer-events-none fixed inset-0 z-30" aria-hidden="true">
      <span className="hud-corner left-4 top-4 border-l border-t" />
      <span className="hud-corner right-4 top-4 border-r border-t" />
      <span className="hud-corner bottom-4 left-4 border-b border-l" />
      <span className="hud-corner bottom-4 right-4 border-b border-r" />
      <div key={activeId} className="hud-sweep" />

      <div className="absolute bottom-8 left-6 md:bottom-10 md:left-12">
        <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-mute">
          <span key={index} className="detail-in inline-block text-2xl tracking-[0.12em] text-paper md:text-4xl">{pad(index)}</span>
          <span className="ml-2">/ {pad(TOTAL)}</span>
        </p>
        <p className="mt-2 flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.28em] text-gold">
          <span className="hud-dot" style={{ background: chapter?.color ?? '#b89b6a' }} />
          {label}
        </p>
      </div>

      <dl className="absolute bottom-8 right-6 text-right font-mono text-[9px] uppercase tracking-[0.25em] text-mute md:bottom-10 md:right-16">
        <div className="flex items-center justify-end gap-3">
          <dt>Humidity</dt>
          <dd className="w-10 text-paper"><span ref={hum}>60%</span></dd>
        </div>
        <div className="mt-1.5 flex items-center justify-end gap-3">
          <dt>Temp</dt>
          <dd className="w-10 text-paper"><span ref={temp}>28°C</span></dd>
        </div>
      </dl>
    </div>
  )
}
