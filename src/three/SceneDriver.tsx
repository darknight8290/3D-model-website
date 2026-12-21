import { useEffect, useRef, type RefObject } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import type { BloomEffect } from 'postprocessing'
import { U } from './uniforms'

import { CHAPTERS } from '../data/chapters'

// Each chapter moves the camera to its glowing marker: down the crown, the trunk, then under the soil.
// The look target is nudged sideways so the marker sits opposite the text panel.
const KEYS = [
  { id: 'top', pos: [0, 4.6, 19], look: [0, 6.0, 0], glow: 0.8, root: 0 },
  ...CHAPTERS.map((c) => ({ id: c.id, pos: c.cam.pos, look: c.cam.look, glow: c.glow, root: c.root })),
  { id: 'contact', pos: [0.8, 7.4, 15], look: [0.5, 7.6, 0], glow: 1.45, root: 0 },
]

const posCurve = new THREE.CatmullRomCurve3(KEYS.map((key) => new THREE.Vector3(key.pos[0], key.pos[1], key.pos[2])))
const lookCurve = new THREE.CatmullRomCurve3(KEYS.map((key) => new THREE.Vector3(key.look[0], key.look[1], key.look[2])))
const smooth = (x: number) => x * x * (3 - 2 * x)

export default function SceneDriver({ bloomRef, reduceMotion, onSlow }: {
  bloomRef: RefObject<BloomEffect | null>
  reduceMotion: boolean
  onSlow: () => void
}) {
  const { camera, gl, size } = useThree()
  const anchors = useRef<number[]>([])
  const t = useRef(0)
  const mouse = useRef({ x: 0, y: 0, sx: 0, sy: 0 })
  const tmpPos = useRef(new THREE.Vector3())
  const tmpLook = useRef(new THREE.Vector3())
  const perf = useRef({ frames: 0, acc: 0, n: 0 })

  useEffect(() => {
    const compute = () => {
      const vh = window.innerHeight
      const max = document.documentElement.scrollHeight - vh
      const points = KEYS.map((key, i) => {
        if (i === 0) return 0
        const el = document.getElementById(key.id)
        const top = el ? el.getBoundingClientRect().top + window.scrollY : 0
        return Math.max(top - vh * 0.38, 0)
      })
      points[points.length - 1] = Math.max(max, points[points.length - 2] + 1)
      anchors.current = points
    }
    compute()
    const resize = new ResizeObserver(compute)
    resize.observe(document.body)
    window.addEventListener('resize', compute)
    const move = (event: PointerEvent) => {
      mouse.current.x = (event.clientX / window.innerWidth) * 2 - 1
      mouse.current.y = (event.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener('pointermove', move)
    return () => {
      resize.disconnect()
      window.removeEventListener('resize', compute)
      window.removeEventListener('pointermove', move)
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
      const fraction = THREE.MathUtils.clamp((y - points[i]) / (points[i + 1] - points[i]), 0, 1)
      target = (i + smooth(fraction)) / (KEYS.length - 1)
    }
    t.current = THREE.MathUtils.damp(t.current, target, reduceMotion ? 8 : 2.1, delta)
    posCurve.getPoint(t.current, tmpPos.current)
    lookCurve.getPoint(t.current, tmpLook.current)

    const aspect = size.width / size.height
    const scale = aspect < 1.2 ? 1 + (1.2 - aspect) * 1.05 : 1
    tmpPos.current.sub(tmpLook.current).multiplyScalar(scale).add(tmpLook.current)

    const pointer = mouse.current
    pointer.sx = THREE.MathUtils.damp(pointer.sx, pointer.x, 2, delta)
    pointer.sy = THREE.MathUtils.damp(pointer.sy, pointer.y, 2, delta)
    const drift = reduceMotion ? 0 : Math.sin(state.clock.elapsedTime * 0.1) * 0.22
    camera.position.set(tmpPos.current.x + pointer.sx * 0.38 + drift, tmpPos.current.y - pointer.sy * 0.22, tmpPos.current.z)
    camera.lookAt(tmpLook.current)

    const glowPosition = t.current * (KEYS.length - 1)
    const index = Math.min(Math.floor(glowPosition), KEYS.length - 2)
    const glow = THREE.MathUtils.lerp(KEYS[index].glow, KEYS[index + 1].glow, glowPosition - index)
    U.uGlow.value = glow
    U.uRoot.value = THREE.MathUtils.lerp(KEYS[index].root, KEYS[index + 1].root, glowPosition - index)
    if (bloomRef.current) bloomRef.current.intensity = 0.5 + glow * 0.65
  })

  return null
}
