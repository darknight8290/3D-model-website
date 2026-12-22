import { useEffect, useRef, type RefObject } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import type { BloomEffect } from 'postprocessing'
import { U } from './uniforms'
import { theme } from '../theme'
import { leafSpots } from './StoryLeaves'

const SECTIONS = ['top', 'about', 'services', 'work', 'process', 'contact']
// where each leaf sits on screen: 1 = right, -1 = left, 0 = centre
const SIDES = [1, 0, 1, -1, 0]
const ZOOM = 6 // camera distance from a leaf (smaller = closer)

export default function SceneDriver({ bloomRef, reduceMotion, onSlow }: {
  bloomRef: RefObject<BloomEffect | null>
  reduceMotion: boolean
  onSlow: () => void
}) {
  const { camera, gl, size } = useThree()
  const anchors = useRef<number[]>([])
  const t = useRef(0)
  const perf = useRef({ frames: 0, acc: 0, n: 0 })

  useEffect(() => {
    const compute = () => {
      const vh = window.innerHeight
      const max = document.documentElement.scrollHeight - vh
      const points = SECTIONS.map((id, i) => {
        if (i === 0) return 0
        const el = document.getElementById(id)
        const top = el ? (el.parentElement?.classList.contains('pin-spacer') ? el.parentElement : el).getBoundingClientRect().top + window.scrollY : 0
        return Math.max(top - vh * 0.38, 0)
      })
      points[points.length - 1] = Math.max(max, points[points.length - 2] + 1)
      anchors.current = points
    }
    compute()
    const resize = new ResizeObserver(compute)
    resize.observe(document.body)
    window.addEventListener('resize', compute)
    return () => {
      resize.disconnect()
      window.removeEventListener('resize', compute)
    }
  }, [])

  useFrame((state, delta) => {
    const p = perf.current
    if (++p.frames > 60 && delta < 0.25) {
      p.acc += delta
      if (++p.n === 90) {
        const average = p.acc / 90
        p.acc = 0; p.n = 0; p.frames = 0
        if (average > 1 / 40) onSlow()
      }
    }

    U.uTime.value = state.clock.elapsedTime
    U.uWind.value = reduceMotion ? 0 : 1
    U.uPixel.value = gl.getPixelRatio() * (size.height / 900)

    const points = anchors.current
    const y = window.scrollY
    let target = 0
    if (points.length) {
      let i = 0
      while (i < points.length - 2 && y >= points[i + 1]) i++
      target = i + THREE.MathUtils.clamp((y - points[i]) / (points[i + 1] - points[i]), 0, 1)
    }
    t.current = THREE.MathUtils.damp(t.current, target, reduceMotion ? 8 : 2.5, delta)

    const aspect = size.width / size.height
    const fit = aspect < 1.2 ? 1 + (1.2 - aspect) * 1.05 : 1

    // one view of the whole tree, then one for each leaf, always turning the same way
    let previous = 0
    const views = [
      { angle: 0, r: 26 * fit, y: 5.5, lookR: 0, lookY: 5.8, side: 0 },
      ...leafSpots.map(({ center }, n) => {
        let angle = Math.atan2(center.x, center.z)
        while (angle < previous) angle += Math.PI * 2
        previous = angle
        const lookR = Math.hypot(center.x, center.z)
        return { angle, r: lookR + ZOOM * fit, y: center.y, lookR, lookY: center.y, side: aspect < 1.2 ? 0 : SIDES[n] }
      }),
    ]
    if (views.length < 2) return

    const i = THREE.MathUtils.clamp(Math.floor(t.current), 0, views.length - 2)
    const f = THREE.MathUtils.smoothstep(t.current - i, 0.15, 0.85)
    const mix = (k: keyof (typeof views)[number]) => THREE.MathUtils.lerp(views[i][k], views[i + 1][k], f)

    const angle = mix('angle')
    const r = mix('r') + Math.sin(f * Math.PI) * 3
    const lookR = mix('lookR')
    const shift = mix('side') * 2
    const sx = -Math.cos(angle) * shift
    const sz = Math.sin(angle) * shift
    camera.position.set(Math.sin(angle) * r + sx, mix('y'), Math.cos(angle) * r + sz)
    camera.lookAt(Math.sin(angle) * lookR + sx, mix('lookY'), Math.cos(angle) * lookR + sz)

    U.uGlow.value = 1.1 - theme.day * 0.3
    if (bloomRef.current) bloomRef.current.intensity = 1.1 - theme.day * 0.5
  })

  return null
}
