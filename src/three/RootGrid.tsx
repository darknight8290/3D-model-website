import { useMemo } from 'react'
import * as THREE from 'three'
import { U } from './uniforms'

function rng(seed: number) {
  let a = seed | 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// Procedural underground: gold root lines with travelling pulses, glowing sensor nodes at the tips,
// and a teal fungal grid linking neighbouring tips. Invisible until uRoot rises.
function build(high: boolean) {
  const rand = rng(77)
  const pos: number[] = []
  const along: number[] = []
  const kind: number[] = []
  const phase: number[] = []
  const nodes: number[] = []
  const nodeSize: number[] = []
  const nodePhase: number[] = []
  const tips: THREE.Vector3[] = []

  const seg = (a: THREE.Vector3, b: THREE.Vector3, d0: number, d1: number, k: number, ph: number) => {
    pos.push(a.x, a.y, a.z, b.x, b.y, b.z)
    along.push(d0, d1)
    kind.push(k, k)
    phase.push(ph, ph)
  }
  const node = (p: THREE.Vector3, size: number) => {
    nodes.push(p.x, p.y, p.z)
    nodeSize.push(size)
    nodePhase.push(rand())
  }

  const grow = (start: THREE.Vector3, dir: THREE.Vector3, steps: number, depth: number, d0: number, ph: number) => {
    const p = start.clone()
    const d = dir.clone().normalize()
    let dist = d0
    for (let i = 0; i < steps; i++) {
      d.x += (rand() - 0.5) * 0.55
      d.z += (rand() - 0.5) * 0.55
      d.y += (rand() - 0.5) * 0.3 - 0.035
      d.normalize()
      const step = 0.75 - depth * 0.12
      const n = p.clone().addScaledVector(d, step)
      if (n.y > -0.25) { d.y = -Math.abs(d.y) - 0.1; d.normalize(); continue }
      if (n.y < -9) { d.y = Math.abs(d.y) * 0.5; d.normalize(); continue }
      seg(p, n, dist, dist + step, 0, ph)
      dist += step
      p.copy(n)
      if (depth < 3 && i > 1 && rand() < 0.28 - depth * 0.05) {
        const cd = new THREE.Vector3((rand() - 0.5) * 2, -0.25 - rand() * 0.4, (rand() - 0.5) * 2)
        grow(p, cd, Math.max(3, Math.floor(steps * 0.6)), depth + 1, dist, rand())
      }
      if (depth >= 1 && rand() < 0.1) node(p, 0.28 + rand() * 0.2)
    }
    if (depth >= 1) {
      tips.push(p.clone())
      node(p, 0.5 + rand() * 0.25)
    }
  }

  const mains = high ? 16 : 10
  for (let m = 0; m < mains; m++) {
    const a = (m / mains) * Math.PI * 2 + (rand() - 0.5) * 0.3
    const start = new THREE.Vector3(Math.cos(a) * 0.9, -0.3, Math.sin(a) * 0.9)
    grow(start, new THREE.Vector3(Math.cos(a), -0.45, Math.sin(a)), high ? 18 : 13, 0, 0, rand())
  }

  // fungal links between neighbouring tips
  let links = 0
  const maxLinks = high ? 260 : 120
  for (let i = 0; i < tips.length && links < maxLinks; i++) {
    for (let j = i + 1; j < tips.length && links < maxLinks; j++) {
      const len = tips[i].distanceTo(tips[j])
      if (len < 3.4 && rand() < 0.7) {
        seg(tips[i], tips[j], 0, len, 1, rand())
        links++
      }
    }
  }

  const lineGeo = new THREE.BufferGeometry()
  lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  lineGeo.setAttribute('aAlong', new THREE.Float32BufferAttribute(along, 1))
  lineGeo.setAttribute('aKind', new THREE.Float32BufferAttribute(kind, 1))
  lineGeo.setAttribute('aPhase', new THREE.Float32BufferAttribute(phase, 1))

  const nodeGeo = new THREE.BufferGeometry()
  nodeGeo.setAttribute('position', new THREE.Float32BufferAttribute(nodes, 3))
  nodeGeo.setAttribute('aSize', new THREE.Float32BufferAttribute(nodeSize, 1))
  nodeGeo.setAttribute('aPhase', new THREE.Float32BufferAttribute(nodePhase, 1))
  return { lineGeo, nodeGeo }
}

export default function RootGrid({ detail }: { detail: 'high' | 'low' }) {
  const { lineGeo, nodeGeo } = useMemo(() => build(detail === 'high'), [detail])

  const lineMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { uTime: U.uTime, uRoot: U.uRoot, uGold: U.uGold, uTeal: U.uTeal },
        vertexShader: /* glsl */ `
          attribute float aAlong; attribute float aKind; attribute float aPhase;
          varying float vAlong; varying float vKind; varying float vPhase;
          void main() {
            vAlong = aAlong; vKind = aKind; vPhase = aPhase;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }`,
        fragmentShader: /* glsl */ `
          uniform float uTime; uniform float uRoot; uniform vec3 uGold; uniform vec3 uTeal;
          varying float vAlong; varying float vKind; varying float vPhase;
          void main() {
            float speed = mix(1.6, 2.4, vKind);
            float pulse = pow(0.5 + 0.5 * sin(vAlong * 1.8 - uTime * speed + vPhase * 6.2831), 6.0);
            vec3 c = mix(uGold, uTeal, vKind);
            float a = (0.16 + 0.85 * pulse) * uRoot * mix(1.0, 0.55, vKind);
            gl_FragColor = vec4(c * (0.75 + pulse * 0.35), a);
          }`,
      }),
    [],
  )

  const nodeMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { uTime: U.uTime, uRoot: U.uRoot, uPixel: U.uPixel, uColor: U.uHot },
        vertexShader: /* glsl */ `
          uniform float uTime; uniform float uPixel;
          attribute float aSize; attribute float aPhase; varying float vTw;
          void main() {
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            gl_Position = projectionMatrix * mv;
            vTw = 0.55 + 0.45 * sin(uTime * 1.9 + aPhase * 6.2831);
            gl_PointSize = aSize * uPixel * (140.0 / -mv.z) * (0.8 + 0.4 * vTw);
          }`,
        fragmentShader: /* glsl */ `
          uniform vec3 uColor; uniform float uRoot; varying float vTw;
          void main() {
            float d = length(gl_PointCoord - 0.5);
            float a = 1.0 - smoothstep(0.0, 0.5, d);
            a *= a;
            gl_FragColor = vec4(uColor, a * vTw * uRoot);
          }`,
      }),
    [],
  )

  // renderOrder -1: drawn before the ground, so the ground can fade over them.
  return (
    <group>
      <lineSegments geometry={lineGeo} material={lineMat} frustumCulled={false} renderOrder={-1} />
      <points geometry={nodeGeo} material={nodeMat} frustumCulled={false} renderOrder={-1} />
    </group>
  )
}
