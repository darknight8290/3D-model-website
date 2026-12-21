import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import type { BloomEffect } from 'postprocessing'
import Butterflies from '../three/Butterflies'
import Loader from './Loader'
import Tree from '../three/Tree'
import Fireflies from '../three/Fireflies'
import Ground from '../three/Ground'
import SceneDriver from '../three/SceneDriver'

export default function TreeStage({ activeId }: { activeId: string }) {
  const [ready, setReady] = useState(false)
  const bloomRef = useRef<BloomEffect | null>(null)
  const { mobile, reduceMotion } = useMemo(() => ({
    mobile: window.innerWidth < 768,
    reduceMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  }), [])
  const [dpr, setDpr] = useState(() => Math.min(window.devicePixelRatio || 1, mobile ? 1.1 : 1.4))
  const onSlow = useCallback(() => setDpr((d) => Math.max(0.65, +(d - 0.15).toFixed(2))), [])

  const goTo = useCallback((id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' })
  }, [reduceMotion])

  useEffect(() => {
    if (!ready) return
    document.documentElement.dataset.sceneReady = 'true'
  }, [ready])

  return (
    <>
      <div className="fixed inset-0 z-0">
        <Canvas
          dpr={dpr}
          camera={{ fov: 38, near: 0.1, far: 200, position: [0, 4.2, 17] }}
          gl={{ antialias: true, powerPreference: 'high-performance' }}
          onCreated={() => window.setTimeout(() => setReady(true), 400)}
        >
          <color attach="background" args={['#f5f4ec']} />
          <fogExp2 attach="fog" args={['#f5f4ec', 0.012]} />
          <hemisphereLight args={['#fffdf2', '#8a9a62', 1.15]} />
          <directionalLight position={[-6, 16, 9]} intensity={2.4} color="#fff1cf" />
          <Tree detail={mobile ? 'low' : 'high'} activeId={activeId} onStorySelect={goTo} />
          <Butterflies count={mobile ? 4 : 8} />
          <Fireflies count={mobile ? 100 : 230} />
          <Ground />
          <SceneDriver bloomRef={bloomRef} reduceMotion={reduceMotion} onSlow={onSlow} />
        </Canvas>
      </div>

      <div className="sun-haze pointer-events-none fixed inset-0 z-[1]" />

      {activeId !== 'top' && <div key={activeId} className="story-drop-leaf" aria-hidden="true" />}

      <Loader ready={ready} />
    </>
  )
}
