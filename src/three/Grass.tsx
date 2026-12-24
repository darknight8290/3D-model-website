import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { theme } from '../theme'

const rand = (i: number, k = 0) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v) }
const GREEN_HOLD = 30 // seconds the grass stays green after the rain stops

// one tuft of five tapered blades, so a single instance fills more ground
function tuft() {
  const pos: number[] = [], index: number[] = []
  for (let b = 0; b < 5; b++) {
    const a = b * 2.4, dx = Math.sin(a) * 0.16, dz = Math.cos(a) * 0.16, tall = 0.65 + rand(b, 1) * 0.35
    const ax = Math.cos(a) * 0.04, az = -Math.sin(a) * 0.04, s = pos.length / 3
    for (const [h, w, lean] of [[0, 1, 0], [0.6, 0.65, 0.6], [1, 0, 1.8]]) {
      const x = dx * (1 + lean), z = dz * (1 + lean)
      pos.push(x - ax * w, h * tall, z - az * w, x + ax * w, h * tall, z + az * w)
    }
    index.push(s, s + 1, s + 2, s + 1, s + 3, s + 2, s + 2, s + 3, s + 4)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setIndex(index)
  return g
}

export default function Grass({ sky }: { sky: THREE.Color }) {
  const still = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, [])
  const wet = useRef(0)
  const hold = useRef(0)
  const mesh = useMemo(() => {
    const count = window.innerWidth < 768 ? 5000 : 7500
    const material = new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      uniforms: { uTime: { value: 0 }, uDay: { value: 0 }, uWet: { value: 0 }, uSky: { value: sky } },
      vertexShader: /* glsl */ `
        uniform float uTime;
        varying float vH, vTone, vDist;
        void main() {
          vec4 p = instanceMatrix * vec4(position, 1.0);
          vH = position.y;
          vec2 at = instanceMatrix[3].xz;
          vTone = fract(sin(dot(at, vec2(12.9898, 78.233))) * 43758.5453);
          float gust = sin(uTime * 1.6 + at.x * 0.45 + at.y * 0.35) + 0.4 * sin(uTime * 3.1 + at.x);
          p.x += gust * vH * vH * 0.13;
          vec4 mv = modelViewMatrix * p;
          vDist = -mv.z;
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        uniform float uTime, uDay, uWet;
        uniform vec3 uSky;
        varying float vH, vTone, vDist;
        void main() {
          vec3 base = mix(vec3(0.07, 0.035, 0.006), vec3(0.008, 0.04, 0.008), uWet);
          vec3 tip = mix(vec3(0.72, 0.42, 0.07), vec3(0.2, 0.48, 0.07), uWet);
          vec3 col = mix(base, tip, vH * vH) * (0.7 + vTone * 0.6);
          // at night the tips glow softly and shimmer; bloom picks this up
          float night = 1.0 - uDay;
          float pulse = 0.8 + 0.2 * sin(uTime * 1.2 + vTone * 30.0);
          col = col * mix(0.32, 1.0, uDay) + tip * night * pow(vH, 3.0) * step(0.55, vTone) * pulse * 1.1;
          float fog = 1.0 - exp(-pow(vDist * 0.014, 2.0));
          gl_FragColor = vec4(mix(col, uSky, fog), 1.0);
          #include <colorspace_fragment>
        }`,
    })
    const m = new THREE.InstancedMesh(tuft(), material, count)
    const o = new THREE.Object3D()
    for (let i = 0; i < count; i++) {
      const a = rand(i) * Math.PI * 2, r = 1.3 + Math.pow(rand(i, 2), 0.6) * (count < 7500 ? 24 : 34)
      o.position.set(Math.sin(a) * r, 0, Math.cos(a) * r)
      o.rotation.y = rand(i, 3) * Math.PI * 2
      const size = (0.65 + rand(i, 4) * 0.6) * (r < 4 ? 0.6 : 1)
      o.scale.set(count < 7500 ? 1.4 : 1.15, size * (count < 7500 ? 1.25 : 1), 1.15)
      // keep the stone path clear
      if (o.position.z > 0 && o.position.z < 13 && Math.abs(o.position.x - Math.sin(o.position.z * 0.55) * 1.1) < 1) o.scale.setScalar(0)
      o.updateMatrix()
      m.setMatrixAt(i, o.matrix)
    }
    return m
  }, [sky])

  useFrame(({ clock }, dt) => {
    if (theme.rain) hold.current = GREEN_HOLD
    else hold.current = Math.max(0, hold.current - dt)
    wet.current = THREE.MathUtils.damp(wet.current, hold.current > 0 ? 1 : 0, 0.6, dt)
    const u = (mesh.material as THREE.ShaderMaterial).uniforms
    u.uTime.value = still ? 0 : clock.elapsedTime
    u.uDay.value = theme.day
    u.uWet.value = wet.current
  })
  return <primitive object={mesh} />
}
