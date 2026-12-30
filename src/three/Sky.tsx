import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { theme } from '../theme'

const rand = (i: number, k: number) => { const v = Math.sin(i * 57.3 + k * 19.1) * 43758.5453; return v - Math.floor(v) }
const FALL = { spring: '#ffb7d0', autumn: '#e0762a', winter: '#f2f7ff' }

function cloudTexture() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 128
  const g = c.getContext('2d')!
  for (let i = 0; i < 28; i++) {
    const x = 60 + rand(i, 1) * 136, y = 55 + rand(i, 2) * 30, r = 22 + rand(i, 3) * 28
    const f = g.createRadialGradient(x, y, 0, x, y, r)
    f.addColorStop(0, 'rgba(255,255,255,.35)'); f.addColorStop(1, 'rgba(255,255,255,0)')
    g.fillStyle = f; g.fillRect(0, 0, 256, 128)
  }
  return new THREE.CanvasTexture(c)
}

// Drifting clouds, plus falling petals, autumn leaves or snow.
export default function Sky({ mobile }: { mobile: boolean }) {
  const map = useMemo(cloudTexture, [])
  const clouds = useRef<THREE.Group>(null)
  const fall = useRef<THREE.Points>(null)
  const still = useMemo(() => matchMedia('(prefers-reduced-motion: reduce)').matches, [])
  const colors = useMemo(() => ({ night: new THREE.Color('#56617a'), day: new THREE.Color('#ffffff'), storm: new THREE.Color('#353b46') }), [])

  const flakes = useMemo(() => {
    const p: number[] = []
    for (let i = 0; i < (mobile ? 250 : 600); i++) p.push((rand(i, 4) - 0.5) * 40, rand(i, 5) * 18, (rand(i, 6) - 0.5) * 40)
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3))
    return g
  }, [mobile])
  const dot = useMemo(() => {
    const c = document.createElement('canvas'); c.width = c.height = 32
    const g = c.getContext('2d')!
    g.fillStyle = '#fff'; g.beginPath(); g.ellipse(16, 16, 14, 9, 0.6, 0, Math.PI * 2); g.fill()
    return new THREE.CanvasTexture(c)
  }, [])

  useFrame(({ clock }, dt) => {
    const k = 1 - Math.exp(-1.5 * dt)
    clouds.current?.children.forEach((child, i) => {
      const sprite = child as THREE.Sprite
      const a = rand(i, 7) * 6.28 + (still ? 0 : clock.elapsedTime * (0.006 + rand(i, 8) * 0.008))
      sprite.position.set(Math.sin(a) * 75, 16 + rand(i, 9) * 20, Math.cos(a) * 75)
      sprite.material.color.lerp(theme.rain ? colors.storm : theme.day ? colors.day : colors.night, k)
      sprite.material.opacity += ((theme.rain ? 0.95 : theme.day ? 0.75 : 0.4) - sprite.material.opacity) * k
    })
    const points = fall.current
    if (!points) return
    const color = theme.season in FALL && !theme.rain ? FALL[theme.season as keyof typeof FALL] : ''
    const m = points.material as THREE.PointsMaterial
    m.opacity += ((color && !still ? 0.9 : 0) - m.opacity) * k
    points.visible = m.opacity > 0.01
    if (!points.visible) return
    if (color) m.color.set(color)
    const pos = points.geometry.getAttribute('position') as THREE.BufferAttribute
    const speed = theme.season === 'winter' ? 1.1 : 1.6
    for (let i = 0; i < pos.count; i++) {
      let y = pos.getY(i) - dt * speed * (0.6 + rand(i, 10))
      if (y < 0) y += 18
      pos.setXYZ(i, pos.getX(i) + Math.sin(clock.elapsedTime + i) * dt * 0.5, y, pos.getZ(i))
    }
    pos.needsUpdate = true
  })

  return (
    <group>
      <group ref={clouds}>
        {Array.from({ length: mobile ? 9 : 16 }, (_, i) => (
          <sprite key={i} scale={[26 + rand(i, 11) * 18, 11 + rand(i, 12) * 6, 1]}>
            <spriteMaterial map={map} transparent depthWrite={false} fog={false} opacity={0} />
          </sprite>
        ))}
      </group>
      <points ref={fall} geometry={flakes} frustumCulled={false}>
        <pointsMaterial map={dot} size={0.22} transparent depthWrite={false} opacity={0} />
      </points>
    </group>
  )
}
