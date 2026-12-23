import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { theme } from '../theme'

const rand = (i: number, k = 0) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v) }

function canvasTexture(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement('canvas')
  c.width = w; c.height = h
  draw(c.getContext('2d')!)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

const glow = (rgb: string) => canvasTexture(128, 128, (g) => {
  const f = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  f.addColorStop(0, `rgba(${rgb},1)`); f.addColorStop(0.35, `rgba(${rgb},0.35)`); f.addColorStop(1, `rgba(${rgb},0)`)
  g.fillStyle = f; g.fillRect(0, 0, 128, 128)
})

// A crescent moon (the dark side is cut away).
const moonTexture = () => canvasTexture(512, 512, (g) => {
  const light = g.createLinearGradient(160, 160, 360, 360)
  light.addColorStop(0, '#fffaf0'); light.addColorStop(1, '#e8d49a')
  g.fillStyle = light
  g.beginPath(); g.arc(256, 256, 100, 0, Math.PI * 2); g.fill()
  g.globalCompositeOperation = 'destination-out'
  g.beginPath(); g.arc(300, 238, 88, 0, Math.PI * 2); g.fill()
})

// A warm sun with a soft edge.
const sunTexture = () => canvasTexture(512, 512, (g) => {
  const halo = g.createRadialGradient(256, 256, 70, 256, 256, 256)
  halo.addColorStop(0, 'rgba(255,214,130,0.45)'); halo.addColorStop(1, 'rgba(255,214,130,0)')
  g.fillStyle = halo; g.fillRect(0, 0, 512, 512)
  const core = g.createRadialGradient(240, 240, 10, 256, 256, 92)
  core.addColorStop(0, '#fffbe8'); core.addColorStop(1, '#ffc65a')
  g.fillStyle = core
  g.beginPath(); g.arc(256, 256, 92, 0, Math.PI * 2); g.fill()
})

// Dark ring of hills on the horizon.
function hills(radius: number, height: number, seed: number) {
  const g = new THREE.CylinderGeometry(radius, radius, 1, 160, 1, true)
  const p = g.getAttribute('position')
  for (let i = 0; i < p.count; i++) {
    const a = Math.atan2(p.getX(i), p.getZ(i))
    const top = height * (0.6 + 0.25 * Math.sin(a * 5 + seed) + 0.15 * Math.sin(a * 13 + seed * 2))
    p.setY(i, p.getY(i) > 0 ? top : -1)
  }
  return g
}

const NIGHT = new THREE.Color('#090b0b')
const DAWN = new THREE.Color('#2b1a14')
const DAY = new THREE.Color('#4c6b84')
const sky = new THREE.Color()
const LEAF_DRY = new THREE.Color('#c99b45')
const LEAF_WET = new THREE.Color('#5f9a3a')
const HILLS_NIGHT = ['#121914', '#0d1210'].map((c) => new THREE.Color(c))
const HILLS_DAY = ['#2c4b3a', '#385c46'].map((c) => new THREE.Color(c))
const GRASS_NIGHT = new THREE.Color('#66702a')
const GRASS_DAY = new THREE.Color('#7a8a3c')

export default function Scenery() {
  const blades = window.innerWidth < 768 ? 4500 : 13500
  const falling = useRef<THREE.InstancedMesh>(null)
  const lanterns = useRef<(THREE.Sprite | null)[]>([])
  const flies = useRef<(THREE.Group | null)[]>([])
  const halo = useRef<THREE.Sprite>(null)
  const moon = useRef<THREE.Sprite>(null)
  const sun = useRef<THREE.Sprite>(null)
  const hillMats = useRef<(THREE.MeshBasicMaterial | null)[]>([])

  const tex = useMemo(() => ({
    gold: glow('255,200,110'), moon: glow('232,205,150'), mist: glow('150,160,150'),
    disc: moonTexture(), sun: sunTexture(),
  }), [])
  const rings = useMemo(() => [hills(48, 6, 1), hills(62, 11, 4)], [])
  const grass = useMemo(() => {
    // thin tapered blades that bend at the tip and sway gently
    const blade = new THREE.PlaneGeometry(0.06, 0.45, 1, 3).translate(0, 0.225, 0)
    const p = blade.getAttribute('position')
    for (let i = 0; i < p.count; i++) {
      const h = p.getY(i) / 0.45
      p.setXYZ(i, p.getX(i) * (1 - h * 0.95), p.getY(i), h * h * 0.18)
    }
    const material = new THREE.MeshBasicMaterial({ color: '#4d4a22', side: THREE.DoubleSide })
    material.userData.time = { value: 0 }
    material.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = material.userData.time
      shader.vertexShader = 'uniform float uTime;\n' + shader.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        transformed.x += sin(uTime * 1.6 + instanceMatrix[3].x * 0.9 + instanceMatrix[3].z * 0.7) * position.y * position.y * 0.35;`)
    }
    const mesh = new THREE.InstancedMesh(blade, material, blades)
    const shade = new THREE.Color()
    const o = new THREE.Object3D()
    for (let i = 0; i < blades; i++) {
      const c = Math.floor(i / 9), a = rand(c) * Math.PI * 2, r = 1.2 + Math.sqrt(rand(c, 1)) * 26
      o.position.set(Math.sin(a) * r + (rand(i, 10) - 0.5) * 0.7, 0, Math.cos(a) * r + (rand(i, 11) - 0.5) * 0.7)
      o.rotation.set((rand(i, 2) - 0.5) * 0.5, rand(i, 5) * Math.PI * 2, (rand(i, 3) - 0.5) * 0.5)
      const size = (0.55 + rand(c, 4) * 0.6) * (0.7 + rand(i, 4) * 0.6)
      o.scale.set(1, size, size)
      if (o.position.z > 0 && o.position.z < 12.5 && Math.abs(o.position.x - Math.sin(o.position.z * 0.55) * 1.1) < 0.8) o.scale.setScalar(0)
      o.updateMatrix()
      mesh.setMatrixAt(i, o.matrix)
      const k = 0.6 + rand(i, 12) * 0.75
      mesh.setColorAt(i, shade.setRGB(k * (0.8 + rand(c, 13) * 0.4), k, k * 0.8))
    }
    return mesh
  }, [blades])
  const tmp = useMemo(() => ({ o: new THREE.Object3D(), v: new THREE.Vector3(), right: new THREE.Vector3(), up: new THREE.Vector3() }), [])
  const still = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, [])

  useFrame(({ clock, camera, scene }, dt) => {
    const d = (theme.day = THREE.MathUtils.damp(theme.day, theme.target, 1.3, dt))
    // night turns slowly to dawn as you reach the bottom of the page
    const progress = window.scrollY / Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
    const warm = THREE.MathUtils.smoothstep(progress, 0.45, 1) * (1 - d)
    sky.lerpColors(NIGHT, DAWN, warm).lerp(DAY, d)
    if (scene.background instanceof THREE.Color) scene.background.copy(sky)
    scene.fog?.color.copy(sky)
    hillMats.current.forEach((m, i) => m?.color.lerpColors(HILLS_NIGHT[i], HILLS_DAY[i], d))
    ;(grass.material as THREE.MeshBasicMaterial).color.lerpColors(GRASS_NIGHT, GRASS_DAY, d)

    const t = still ? 0 : clock.elapsedTime
    ;(grass.material as THREE.Material).userData.time.value = t
    ;(falling.current?.material as THREE.MeshBasicMaterial | undefined)?.color.lerp(theme.rain ? LEAF_WET : LEAF_DRY, Math.min(1, dt))
    const { o, v, right, up } = tmp

    if (falling.current) {
      for (let i = 0; i < 50; i++) {
        const fall = (rand(i) + t * (0.035 + rand(i, 1) * 0.03)) % 1
        const a = rand(i, 2) * Math.PI * 2, r = 2 + rand(i, 3) * 6
        o.position.set(Math.sin(a) * r + Math.sin(t + i) * 0.6, 9 * (1 - fall) + 0.05, Math.cos(a) * r + Math.cos(t * 0.8 + i) * 0.6)
        o.rotation.set(t + i, t * 0.7 + i, i)
        o.scale.set(0.12, 0.2, 0.12)
        o.updateMatrix()
        falling.current.setMatrixAt(i, o.matrix)
      }
      falling.current.instanceMatrix.needsUpdate = true
    }
    lanterns.current.forEach((s, i) => {
      if (!s) return
      const a = rand(i, 5) * Math.PI * 2, r = 12 + rand(i, 6) * 14
      s.position.set(Math.sin(a) * r, ((rand(i, 7) + t * 0.012) % 1) * 18, Math.cos(a) * r)
    })
    flies.current.forEach((f, i) => {
      if (!f) return
      const a = t * (0.14 + (i % 5) * 0.03) + i * 2.4, r = 7.5 + (i % 5) * 1.4
      f.position.set(Math.sin(a) * r, 2 + (i % 7) * 1.4 + Math.sin(t * 1.5 + i) * 0.5, Math.cos(a) * r)
      f.rotation.y = a + Math.PI / 2
      f.children.forEach((wing, side) => { wing.rotation.z = (side ? -1 : 1) * Math.sin(t * 12 + i) * 0.9 })
    })
    // halo always sits behind the tree
    v.set(-camera.position.x, 0, -camera.position.z).normalize().multiplyScalar(14)
    halo.current?.position.set(v.x, 9, v.z)

    // the sun rises from behind the hills while the crescent moon sets, and the other way round
    const fade = Math.max(0, 1 - window.scrollY / (window.innerHeight * 0.35))
    right.setFromMatrixColumn(camera.matrixWorld, 0)
    up.setFromMatrixColumn(camera.matrixWorld, 1)
    camera.getWorldDirection(v)
    const place = (sprite: THREE.Sprite | null, rise: number) => {
      if (!sprite) return
      const eased = rise * rise * (3 - 2 * rise)
      sprite.material.opacity = fade
      sprite.visible = fade > 0.01
      sprite.position.copy(camera.position).addScaledVector(v, 110).addScaledVector(right, -51).addScaledVector(up, THREE.MathUtils.lerp(-28, 19, eased))
    }
    place(moon.current, 1 - d)
    place(sun.current, d)
  })

  return (
    <group>
      {rings.map((g, i) => (
        <mesh key={i} geometry={g}>
          <meshBasicMaterial ref={(m) => { hillMats.current[i] = m }} color={i ? '#0d1210' : '#121914'} side={THREE.BackSide} fog={false} />
        </mesh>
      ))}
      <sprite ref={halo} scale={[22, 22, 1]}>
        <spriteMaterial map={tex.moon} transparent opacity={0.2} depthWrite={false} fog={false} />
      </sprite>
      <primitive object={grass} />
      {Array.from({ length: 40 }, (_, i) => {
        const a = rand(i, 8) * Math.PI * 2, r = 1.8 + rand(i, 9) * 14
        return (
          <sprite key={i} position={[Math.sin(a) * r, 0.3, Math.cos(a) * r]} scale={[0.25, 0.25, 1]}>
            <spriteMaterial map={tex.gold} transparent depthWrite={false} />
          </sprite>
        )
      })}
      {Array.from({ length: 5 }, (_, i) => (
        <sprite key={i} position={[Math.sin(i * 0.79) * 9, 0.6, Math.cos(i * 0.79) * 9]} scale={[11, 2.2, 1]}>
          <spriteMaterial map={tex.mist} transparent opacity={0.09} depthWrite={false} />
        </sprite>
      ))}
      <instancedMesh ref={falling} args={[undefined, undefined, 50]} frustumCulled={false}>
        <circleGeometry args={[1, 6]} />
        <meshBasicMaterial color="#c99b45" side={THREE.DoubleSide} />
      </instancedMesh>
      {Array.from({ length: 8 }, (_, i) => (
        <sprite key={i} ref={(n) => { lanterns.current[i] = n }} scale={[0.9, 1.2, 1]}>
          <spriteMaterial map={tex.gold} transparent opacity={0.8} depthWrite={false} />
        </sprite>
      ))}
      {Array.from({ length: 10 }, (_, i) => (
        <group key={i} ref={(n) => { flies.current[i] = n }}>
          {[1, -1].map((side) => (
            <group key={side}>
              <mesh position={[side * 0.14, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <circleGeometry args={[0.15, 5]} />
                <meshBasicMaterial color="#e8c477" side={THREE.DoubleSide} />
              </mesh>
            </group>
          ))}
        </group>
      ))}
      <sprite ref={moon} scale={[31, 31, 1]}>
        <spriteMaterial map={tex.disc} transparent depthWrite={false} fog={false} />
      </sprite>
      <sprite ref={sun} scale={[31, 31, 1]}>
        <spriteMaterial map={tex.sun} transparent depthWrite={false} fog={false} />
      </sprite>
    </group>
  )
}
