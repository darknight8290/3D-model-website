import { useEffect, useRef, useState } from 'react'
import { SEASONS, setDay, theme } from '../theme'

type Audio = { ctx: AudioContext; master: GainNode; timer: number }

function startSound(): Audio {
  const ctx = new AudioContext()
  const master = ctx.createGain()
  master.gain.setValueAtTime(0, ctx.currentTime)
  master.gain.linearRampToValueAtTime(0.5, ctx.currentTime + 2)
  master.connect(ctx.destination)
  // low warm drone
  ;[110, 164.8, 220.5].forEach((freq, i) => {
    const osc = ctx.createOscillator(), gain = ctx.createGain()
    osc.frequency.value = freq
    gain.gain.value = 0.02 / (i + 1)
    osc.connect(gain).connect(master)
    osc.start()
  })
  // soft night wind
  const buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  const wind = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), windGain = ctx.createGain()
  wind.buffer = buffer; wind.loop = true
  filter.type = 'lowpass'; filter.frequency.value = 380
  windGain.gain.value = 0.035
  wind.connect(filter).connect(windGain).connect(master)
  wind.start()
  const audio: Audio = { ctx, master, timer: 0 }
  // an occasional gentle chime
  const chime = () => {
    const osc = ctx.createOscillator(), gain = ctx.createGain(), now = ctx.currentTime
    osc.frequency.value = [523.25, 659.25, 783.99, 987.77][Math.floor(Math.random() * 4)]
    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.exponentialRampToValueAtTime(0.05, now + 0.05)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 3)
    osc.connect(gain).connect(master)
    osc.start(now); osc.stop(now + 3.2)
    audio.timer = window.setTimeout(chime, 4000 + Math.random() * 5000)
  }
  audio.timer = window.setTimeout(chime, 2500)
  return audio
}

// Sound button, back-to-top button, and the soft fade used when jumping between sections.
export default function Controls() {
  const [showTop, setShowTop] = useState(false)
  const [sound, setSound] = useState(false)
  const [day, setDayState] = useState(theme.target === 1)
  const toggleTime = () => { setDay(!day); setDayState(!day) }
  const [rain, setRain] = useState(false)
  const [season, setSeason] = useState(theme.season)
  const toggleRain = () => {
    theme.rain = !rain; setRain(!rain)
    if (rain && season === 'monsoon') { theme.season = 'classic'; setSeason('classic') }
  }
  const nextSeason = () => {
    const next = SEASONS[(SEASONS.indexOf(season) + 1) % SEASONS.length]
    theme.season = next; theme.rain = next === 'monsoon'
    setSeason(next); setRain(theme.rain)
  }
  const fade = useRef<HTMLDivElement>(null)
  const audio = useRef<Audio | null>(null)

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > window.innerHeight * 0.8)
    const onClick = (e: MouseEvent) => {
      const link = (e.target as HTMLElement).closest('a[href^="#"]')
      const id = link?.getAttribute('href')?.slice(1)
      const target = id ? document.getElementById(id) : null
      if (!id || !target || !fade.current) return
      e.preventDefault()
      fade.current.style.opacity = '1'
      setTimeout(() => {
        window.scrollTo(0, id === 'top' ? 0 : target.getBoundingClientRect().top + window.scrollY)
        history.replaceState(null, '', `#${id}`)
        if (fade.current) fade.current.style.opacity = '0'
      }, 350)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    document.addEventListener('click', onClick)
    return () => { window.removeEventListener('scroll', onScroll); document.removeEventListener('click', onClick) }
  }, [])

  useEffect(() => () => { stop() }, [])

  const stop = () => {
    const a = audio.current
    if (!a) return
    clearTimeout(a.timer)
    a.master.gain.linearRampToValueAtTime(0, a.ctx.currentTime + 0.8)
    setTimeout(() => a.ctx.close(), 1000)
    audio.current = null
  }
  const toggle = () => {
    if (audio.current) stop()
    else audio.current = startSound()
    setSound(!!audio.current)
  }

  return (
    <>
      <div ref={fade} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[90] bg-ink opacity-0 transition-opacity duration-300" />
      <div className="fixed bottom-4 right-4 z-40 flex items-center gap-2 md:bottom-6 md:right-6">
        <a href="#top" aria-label="Back to top" title="Back to top" className={`dock-btn max-md:!hidden transition-all duration-500 ${showTop ? 'opacity-100' : 'pointer-events-none translate-y-2 opacity-0'}`}>↑</a>
        <button type="button" aria-label={sound ? 'Turn sound off' : 'Turn sound on'} title={sound ? 'Sound on' : 'Sound off'} aria-pressed={sound} onClick={toggle} className={`dock-btn ${sound ? '' : 'opacity-60'}`}>{sound ? '♫' : '♪'}</button>
        <button type="button" aria-label={rain ? 'Stop the rain' : 'Start monsoon rain'} title="Monsoon" aria-pressed={rain} onClick={toggleRain} className={`dock-btn ${rain ? '' : 'opacity-60'}`}>☂</button>
        <button type="button" aria-label={`Season: ${season}. Change season`} title={`Season: ${season}`} onClick={nextSeason} className="dock-btn">{{ classic: '✦', spring: '✿', monsoon: '☔', autumn: '🍂', winter: '❄' }[season]}</button>
        <button type="button" aria-label={day ? 'Switch to night' : 'Switch to day'} title={day ? 'Day' : 'Night'} aria-pressed={day} onClick={toggleTime} className="dock-btn">{day ? '☀' : '☾'}</button>
      </div>
    </>
  )
}
