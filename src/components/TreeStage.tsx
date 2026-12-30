import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing'
import { type BloomEffect } from 'postprocessing'
import Tree from '../three/Tree'
import Fireflies from '../three/Fireflies'
import Ground from '../three/Ground'
import Scenery from '../three/Scenery'
import Weather from '../three/Weather'
import Sky from '../three/Sky'
import SceneDriver from '../three/SceneDriver'

const chapters = [
  { id: 'about', number: '01', title: 'The roots', kicker: 'Origin', description: 'Every story begins somewhere. Meet the person, the ideas and the curiosity behind the work.', color: '#e7b968' },
  { id: 'services', number: '02', title: 'The craft', kicker: 'Skills & services', description: 'A closer look at the tools, disciplines and details that turn an idea into an experience.', color: '#9dc8b1' },
  { id: 'work', number: '03', title: 'What grows', kicker: 'Selected work', description: 'A collection of experiments, collaborations and digital things brought to life.', color: '#d9a6c7' },
  { id: 'process', number: '04', title: 'The journey', kicker: 'Process', description: 'From the first sketch to the final interaction: a little insight into how the work takes shape.', color: '#a9bce5' },
  { id: 'contact', number: '05', title: 'Your turn', kicker: 'Connect', description: 'Have an idea worth growing? Let’s make something meaningful together.', color: '#e6d9a2' },
]

export default function TreeStage() {
  const [ready, setReady] = useState(false)
  const [activeId, setActiveId] = useState('about')
  const [showStoryCard, setShowStoryCard] = useState(false)
  const bloomRef = useRef<BloomEffect | null>(null)
  const { mobile, reduceMotion } = useMemo(() => ({
    mobile: window.innerWidth < 768,
    reduceMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  }), [])
  const [dpr, setDpr] = useState(() => Math.min(window.devicePixelRatio || 1, 1))
  const onSlow = useCallback(() => setDpr((d) => Math.max(0.8, +(d - 0.1).toFixed(2))), [])
  const [paused, setPaused] = useState(() => location.hash.startsWith('#/services/'))
  useEffect(() => {
    const onPage = (e: Event) => setPaused((e as CustomEvent<boolean>).detail)
    addEventListener('page-open', onPage)
    return () => removeEventListener('page-open', onPage)
  }, [])
  const active = chapters.find((chapter) => chapter.id === activeId) ?? chapters[0]

  const next = chapters[chapters.indexOf(active) + 1]?.id ?? 'top'

  const goToStory = useCallback((id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' })
  }, [reduceMotion])

  useEffect(() => {
    if (!ready) return
    document.documentElement.dataset.sceneReady = 'true'
  }, [ready])

  useEffect(() => {
    const sections = ['top', ...chapters.map((chapter) => chapter.id)].map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[]
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => { if (entry.isIntersecting) { setActiveId(entry.target.id); setShowStoryCard(entry.target.id !== 'top') } })
    }, { rootMargin: '-38% 0px -42% 0px', threshold: 0 })
    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [])

  return (
    <>
      <div className="fixed inset-x-0 top-0 z-0 h-lvh">
        <Canvas
          flat
          dpr={dpr}
          frameloop={paused ? 'never' : 'always'}
          camera={{ fov: 38, near: 0.1, far: 200, position: [0, 4.2, 17] }}
          gl={{ antialias: mobile, powerPreference: 'high-performance' }}
          onCreated={() => window.setTimeout(() => { setReady(true); window.dispatchEvent(new Event('scene-ready')) }, 700)}
        >
          <color attach="background" args={['#090b0b']} />
          <fogExp2 attach="fog" args={['#090b0b', 0.014]} />
          <ambientLight intensity={0.3} color="#a4a9a0" />
          <directionalLight position={[-6, 14, 8]} intensity={1.15} color="#d3c4a2" />
          <pointLight position={[0, 14, 7]} intensity={55} distance={45} decay={1.4} color="#d9b26f" />
          <pointLight position={[0, 0.8, 5]} intensity={12} distance={16} decay={1.6} color="#d9b26f" />
          <Tree detail={mobile ? 'low' : 'high'} onStorySelect={goToStory} />
          <Fireflies count={mobile ? 100 : 230} />
          <Ground />
          <Scenery />
          <Weather mobile={mobile} />
          <Sky mobile={mobile} />
          <SceneDriver bloomRef={bloomRef} reduceMotion={reduceMotion} onSlow={onSlow} />
          {!mobile && <EffectComposer multisampling={0}>
            <Bloom ref={bloomRef} mipmapBlur luminanceThreshold={0.28} luminanceSmoothing={0.42} intensity={1.05} radius={0.72} />
            <Vignette eskil={false} offset={0.25} darkness={0.78} />
          </EffectComposer>}
        </Canvas>
      </div>

      <div className="pointer-events-none fixed inset-0 z-[1]" style={{ background: 'linear-gradient(90deg, rgba(9,11,11,0.28), transparent 55%, rgba(9,11,11,0.42)), linear-gradient(to bottom, rgba(9,11,11,0.25), transparent 38%, rgba(9,11,11,0.52))' }} />

      <div key={activeId} className="story-drop-leaf" aria-hidden="true" />
      <button
        key={`next-${activeId}`}
        type="button"
        onClick={() => goToStory(next)}
        className={`next-cue detail-in ${ready && showStoryCard ? '' : 'hidden'}`}
      >
        <span className="dot" style={{ background: active.color }} />
        <span className="label">
          {next === 'top' ? 'Start again' : <><span className="prefix">Next: </span>{chapters.find((c) => c.id === next)?.title}</>}
        </span>
        <span className="arrow" aria-hidden="true">{next === 'top' ? '↑' : '↓'}</span>
      </button>

      <div className={`fixed inset-0 z-[60] flex items-center justify-center bg-ink text-xs uppercase tracking-[0.4em] text-mute transition-opacity duration-1000 ${ready ? 'pointer-events-none opacity-0' : 'opacity-100'}`}>
        Growing the story…
      </div>
    </>
  )
}