import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { theme } from '../theme'

const rand = (i: number, k = 0) => { const v = Math.sin(i * 91.7 + k * 47.3) * 43758.5453; return v - Math.floor(v) }
const geo = (data: Record<string, [number[], number]>) => {
  const g = new THREE.BufferGeometry()
  for (const [name, [values, size]] of Object.entries(data)) g.setAttribute(name, new THREE.Float32BufferAttribute(values, size))
  return g
}
const material = (uniforms: Record<string, { value: number }>, vertexShader: string, fragmentShader: string) =>
  new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })

// Starry sky, monsoon rain with ripples, and a stone path to the trunk.
export default function Weather({ mobile }: { mobile: boolean }) {
  const u = useMemo(() => ({ uTime: { value: 0 }, uNight: { value: 1 }, uRain: { value: 0 }, uPixel: { value: 1 } }), [])

  const stars = useMemo(() => {
    const position: number[] = [], look: number[] = []
    for (let i = 0; i < 1800; i++) {
      const band = i > 500, az = rand(i) * Math.PI * 2
      const el = band ? 0.25 + 0.11 * Math.sin(az * 2) + (rand(i, 1) + rand(i, 2) - 1) * 0.09 : 0.03 + rand(i, 1) * 0.7
      position.push(Math.sin(az) * Math.cos(el) * 100, Math.sin(el) * 100, Math.cos(az) * Math.cos(el) * 100)
      look.push(band ? 1 + rand(i, 3) * 1.4 : 1.6 + Math.pow(rand(i, 3), 4) * 3.5, rand(i, 4) * 6.28)
    }
    return { g: geo({ position: [position, 3], look: [look, 2] }), m: material(u,
      `uniform float uPixel; uniform float uTime; attribute vec2 look; varying float vA;
       void main(){ gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); gl_PointSize=look.x*uPixel*1.6; vA=0.65+0.35*sin(uTime*1.3+look.y); }`,
      `uniform float uNight; varying float vA; void main(){ float a=1.0-smoothstep(0.1,0.5,length(gl_PointCoord-0.5)); gl_FragColor=vec4(0.85,0.89,1.0,a*vA*uNight); }`) }
  }, [u])

  const rain = useMemo(() => {
    const position: number[] = [], end: number[] = []
    for (let i = 0; i < (mobile ? 700 : 1600); i++) {
      const a = rand(i, 5) * Math.PI * 2, r = Math.sqrt(rand(i, 6)) * 28, y = rand(i, 7) * 20
      for (const e of [0, 1]) { position.push(Math.sin(a) * r, y, Math.cos(a) * r); end.push(e) }
    }
    return { g: geo({ position: [position, 3], end: [end, 1] }), m: material(u,
      `uniform float uTime; attribute float end; varying float vA;
       void main(){ vec3 p=position; p.y=mod(p.y-uTime*13.0,20.0)+end*0.7; p.x+=end*0.08; vA=end; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.0); }`,
      `uniform float uRain; varying float vA; void main(){ gl_FragColor=vec4(0.65,0.76,0.9,(0.08+0.35*vA)*uRain); }`) }
  }, [u, mobile])

  const ripples = useMemo(() => {
    const position: number[] = [], uv: number[] = [], phase: number[] = []
    for (let i = 0; i < 90; i++) {
      const a = rand(i, 8) * Math.PI * 2, r = 1.5 + Math.sqrt(rand(i, 9)) * 14
      for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) {
        position.push(Math.sin(a) * r + x * 0.7, 0.2, Math.cos(a) * r + z * 0.7); uv.push(x, z); phase.push(rand(i, 10))
      }
    }
    return { g: geo({ position: [position, 3], uv: [uv, 2], phase: [phase, 1] }), m: material(u,
      `uniform float uTime; attribute float phase; varying vec2 vUv; varying float vT;
       void main(){ vUv=uv; vT=fract(uTime*0.8+phase); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
      `uniform float uRain; varying vec2 vUv; varying float vT;
       void main(){ float ring=1.0-smoothstep(0.0,0.09,abs(length(vUv)-vT*0.9)); gl_FragColor=vec4(0.7,0.82,0.95,ring*(1.0-vT)*0.95*uRain); }`) }
  }, [u])

  // stones wind from the front of the scene to the foot of the trunk
  const path = useMemo(() => Array.from({ length: 14 }, (_, i) => {
    const z = 11.5 - i * 0.72
    return { x: Math.sin(z * 0.55) * 1.1 + (i % 2 ? 0.18 : -0.18), z, turn: rand(i, 11) * 3, size: 0.34 + rand(i, 12) * 0.1 }
  }), [])
  const stones = useRef<(THREE.MeshLambertMaterial | null)[]>([])
  const glows = useRef<(THREE.MeshBasicMaterial | null)[]>([])
  const glow = useMemo(() => {
    const c = document.createElement('canvas'); c.width = c.height = 64
    const g = c.getContext('2d')!, f = g.createRadialGradient(32, 32, 4, 32, 32, 32)
    f.addColorStop(0, 'rgba(255,200,110,1)'); f.addColorStop(1, 'rgba(255,200,110,0)')
    g.fillStyle = f; g.fillRect(0, 0, 64, 64)
    return new THREE.CanvasTexture(c)
  }, [])

  useFrame(({ clock, gl, size }, dt) => {
    u.uTime.value = clock.elapsedTime
    u.uPixel.value = gl.getPixelRatio() * Math.max(0.7, size.height / 900)
    u.uRain.value = THREE.MathUtils.damp(u.uRain.value, theme.rain ? 1 : 0, 2, dt)
    u.uNight.value = (1 - theme.day) * (1 - u.uRain.value * 0.85)
    const lit = 7 + (window.scrollY / (window.innerHeight * 0.6)) * path.length
    path.forEach((_, i) => {
      const on = THREE.MathUtils.clamp(lit - i, 0, 1) * (0.85 + 0.15 * Math.sin(clock.elapsedTime * 2 - i * 0.6))
      const s = stones.current[i], h = glows.current[i]
      if (s) s.emissiveIntensity = 0.15 + on * 1.25
      if (h) h.opacity = on * 0.65
    })
  })

  return (
    <group>
      <points geometry={stars.g} material={stars.m} frustumCulled={false} />
      <lineSegments geometry={rain.g} material={rain.m} frustumCulled={false} />
      <mesh geometry={ripples.g} material={ripples.m} frustumCulled={false} />
      {path.map((p, i) => (
        <group key={i} position={[p.x, 0, p.z]}>
          <mesh position-y={0.1} rotation-y={p.turn} scale={[p.size * 1.3, 1, p.size]}>
            <cylinderGeometry args={[0.92, 1, 0.16, 9]} />
            <meshLambertMaterial ref={(m) => { stones.current[i] = m }} color="#8d8572" emissive="#c8954a" />
          </mesh>
          <mesh position-y={0.04} rotation-x={-Math.PI / 2}>
            <planeGeometry args={[1.9, 1.5]} />
            <meshBasicMaterial ref={(m) => { glows.current[i] = m }} map={glow} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
          </mesh>
        </group>
      ))}
    </group>
  )
}
