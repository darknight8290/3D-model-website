import { theme } from '../theme'
import { useFrame } from '@react-three/fiber'
import { useMemo } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { WIND_GLSL } from './wind'
import { U } from './uniforms'
import StoryLeaves, { findSpots, type Spot } from './StoryLeaves'

// two leaf colours, glow, and how many leaves drop, for each season
const LOOKS = {
  classic: { a: [1, 1, 1], b: [1, 1, 1], mix: 0, bare: 0, glow: EMISSIVE_GOLD() },
  spring: { a: [0.7, 1.5, 0.45], b: [2.3, 0.8, 1.3], mix: 1, bare: 0, glow: '#3a1828' },
  monsoon: { a: [0.25, 1.2, 0.25], b: [0.4, 1.4, 0.3], mix: 1, bare: 0, glow: '#12300c' },
  autumn: { a: [2.3, 0.8, 0.1], b: [1.6, 0.25, 0.08], mix: 1, bare: 0.25, glow: '#3a1505' },
  winter: { a: [1.5, 1.8, 2.1], b: [0.9, 1.1, 1.5], mix: 1, bare: 0.7, glow: '#1c2836' },
}
function EMISSIVE_GOLD() { return '#4a3510' }

// Switch the crown's colour: 'gold' (warm amber, matches the site accent) or 'green'.
const FOLIAGE_THEME: 'gold' | 'green' = 'gold'
const PALETTES = {
  gold: ['#7d8a43', '#9a9a48', '#b79a47', '#c9a653', '#d9b26f', '#e6c17b', '#a8b05a'],
  green: ['#3a7a47', '#4f8f52', '#62a05a', '#76b064', '#8cbf70', '#9fc977', '#c3c36a'],
}
const EMISSIVE = { gold: '#4a3510', green: '#24502a' }

// A natural, pointed leaf with a centre fold, a gentle curl and a base-to-tip colour gradient.
// Its base sits at the origin and it points along +Y so it can be aimed outward from a twig.
function makeNaturalLeafGeometry() {
  const L = 8
  const positions: number[] = []
  const colors: number[] = []
  const indices: number[] = []
  const base = new THREE.Color('#8f8f8f') // neutral shading; hue comes from the per-leaf colour
  const tip = new THREE.Color('#ffffff')
  const c = new THREE.Color()
  for (let i = 0; i <= L; i++) {
    const t = i / L
    // ovate outline: widest around 40% of the length, drawn to a fine point
    const w = 0.5 * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.75)), 0.85) * (1 - 0.15 * t)
    for (let j = -1; j <= 1; j++) {
      const x = j * w
      const z = -Math.abs(j) * w * 0.35 + 0.18 * t * t // fold along the midrib + tip curl
      positions.push(x, t * 1.0, z)
      c.copy(base).lerp(tip, Math.pow(t, 0.8))
      if (j === 0) c.multiplyScalar(1.1) // lighter midrib
      colors.push(c.r, c.g, c.b)
    }
  }
  for (let i = 0; i < L; i++) {
    for (let j = 0; j < 2; j++) {
      const a = i * 3 + j, b = a + 3
      indices.push(a, b, a + 1, a + 1, b, b + 1)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}

// Crown foliage, leaving clear space around the five story leaves.
function Foliage({ anchors, count, spots }: { anchors: Float32Array; count: number; spots: Spot[] }) {
  const mesh = useMemo(() => {
    const geometry = makeNaturalLeafGeometry()
    const total = anchors.length / 7
    const rand = (() => { let seed = 4417; return () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296 } })()
    const flex = new Float32Array(count)
    const dummy = new THREE.Object3D()
    const q = new THREE.Quaternion()
    const roll = new THREE.Quaternion()
    const dir = new THREE.Vector3()
    const UP = new THREE.Vector3(0, 1, 0)
    const palette = PALETTES[FOLIAGE_THEME].map((h) => new THREE.Color(h))

    const material = new THREE.MeshLambertMaterial({
      color: '#ffffff', vertexColors: true,
      emissive: new THREE.Color(EMISSIVE[FOLIAGE_THEME]), emissiveIntensity: 0.55,
      side: THREE.DoubleSide, 
    })
    const season = { uA: { value: new THREE.Vector3(1, 1, 1) }, uB: { value: new THREE.Vector3(1, 1, 1) }, uMix: { value: 0 }, uBare: { value: 0 } }
    material.userData.season = season
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, { uTime: U.uTime, uWind: U.uWind, ...season })
      shader.vertexShader = shader.vertexShader
        .replace('#include <color_vertex>', `#include <color_vertex>
          float lum = dot(vColor.rgb, vec3(0.3, 0.6, 0.1));
          float pick = fract(sin(dot(instanceMatrix[3].xyz, vec3(12.9, 78.2, 37.7))) * 43758.5);
          vColor.rgb = mix(vColor.rgb, lum * mix(uA, uB, step(0.6, pick)), uMix);`)
        .replace('#include <common>', `#include <common>
          uniform vec3 uA; uniform vec3 uB; uniform float uMix; uniform float uBare;
          attribute float aFlex;
          ${WIND_GLSL}`)
        .replace('#include <project_vertex>', `
          float drop = fract(sin(dot(instanceMatrix[3].xyz, vec3(39.3, 11.1, 83.1))) * 24634.6);
          vec4 mvPosition = vec4(transformed * (1.0 - step(drop, uBare)), 1.0);
          #ifdef USE_INSTANCING
            vec3 anchor = (instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
            mvPosition = instanceMatrix * mvPosition;
            // individual flutter: stronger toward the leaf tip
            float flutter = sin(uTime * 2.6 + anchor.x * 3.1 + anchor.y * 1.7) * 0.05 * position.y * uWind;
            mvPosition.xyz += vec3(flutter, flutter * 0.6, flutter);
            mvPosition.xyz += applyWind(anchor, aFlex) - anchor;
          #endif
          mvPosition = modelViewMatrix * mvPosition;
          gl_Position = projectionMatrix * mvPosition;`)
    }

    const leafMesh = new THREE.InstancedMesh(geometry, material, count)
    let placed = 0, guard = 0
    while (placed < count && guard++ < count * 20) {
      const k = Math.floor(rand() * total) * 7
      const x = anchors[k], y = anchors[k + 1], z = anchors[k + 2]
      if (y < 3.4) continue // keep only the short trunk bare
      // keep the space around and in front of each golden leaf open
      if (spots.some(({ center: c }) => {
        const r = Math.hypot(c.x, c.z)
        const radial = (x * c.x + z * c.z) / r
        const sideways = Math.abs(x * c.z - z * c.x) / r
        return radial > r - 0.6 && sideways < 0.9 && Math.abs(y - c.y) < 0.9
      })) continue
      // aim away from the twig, with a little droop, like a real leaf on a petiole
      dir.set(anchors[k + 3], anchors[k + 4], anchors[k + 5])
      dir.multiplyScalar(0.55).add(new THREE.Vector3(rand() - 0.5, rand() - 0.35, rand() - 0.5).multiplyScalar(1.7)).normalize()
      q.setFromUnitVectors(UP, dir)
      roll.setFromAxisAngle(dir, rand() * Math.PI * 2)
      q.premultiply(roll)
      const size = 0.32 + rand() * 0.2
      dummy.position.set(x, y, z)
      dummy.quaternion.copy(q)
      dummy.scale.set(size * (0.8 + rand() * 0.4), size * (1.0 + rand() * 0.5), size)
      dummy.updateMatrix()
      leafMesh.setMatrixAt(placed, dummy.matrix)
      const col = palette[Math.floor(Math.pow(rand(), 1.3) * palette.length)]
      leafMesh.setColorAt(placed, col)
      flex[placed] = anchors[k + 6]
      placed++
    }
    leafMesh.count = placed
    geometry.setAttribute('aFlex', new THREE.InstancedBufferAttribute(flex, 1))
    leafMesh.instanceMatrix.needsUpdate = true
    if (leafMesh.instanceColor) leafMesh.instanceColor.needsUpdate = true
    leafMesh.frustumCulled = false
    leafMesh.renderOrder = 2
    return leafMesh
  }, [anchors, count, spots])
  // leaves ease into each season's colours; rain alone still turns them green
  const goal = useMemo(() => ({ v: new THREE.Vector3(), c: new THREE.Color() }), [])
  useFrame((_, dt) => {
    const m = mesh.material as THREE.MeshLambertMaterial
    const u = m.userData.season
    const look = LOOKS[theme.rain ? 'monsoon' : theme.season]
    const k = 1 - Math.exp(-1.2 * dt)
    u.uA.value.lerp(goal.v.fromArray(look.a), k)
    u.uB.value.lerp(goal.v.fromArray(look.b), k)
    u.uMix.value += (look.mix - u.uMix.value) * k
    u.uBare.value += (look.bare - u.uBare.value) * k
    m.emissive.lerp(goal.c.set(look.glow), k)
  })
  return <primitive object={mesh} />
}

function seeded(seed: number) {
  return () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296 }
}

// Small twinkling lights around the tree so the sides don't look empty.
function makeSideLights() {
  const rand = seeded(91)
  const count = 350
  const positions = new Float32Array(count * 3)
  const sizes = new Float32Array(count)
  const phases = new Float32Array(count)
  for (let i = 0; i < count; i++) {
    const a = rand() * Math.PI * 2
    const r = 9 + rand() * 13
    positions.set([Math.sin(a) * r, 0.5 + rand() * 14, Math.cos(a) * r], i * 3)
    sizes[i] = 0.35 + rand() * 0.9
    phases[i] = rand()
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  g.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))
  g.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1))
  return g
}

// A tube that gets thinner toward its end.
function branch(points: THREE.Vector3[], from: number, to: number) {
  const curve = new THREE.CatmullRomCurve3(points)
  const segments = 16, sides = 7
  const g = new THREE.TubeGeometry(curve, segments, 1, sides)
  const pos = g.getAttribute('position')
  const v = new THREE.Vector3()
  for (let i = 0; i <= segments; i++) {
    const center = curve.getPointAt(i / segments)
    const radius = THREE.MathUtils.lerp(from, to, i / segments)
    for (let j = 0; j <= sides; j++) {
      const k = i * (sides + 1) + j
      v.fromBufferAttribute(pos, k).sub(center).multiplyScalar(radius).add(center)
      pos.setXYZ(k, v.x, v.y, v.z)
    }
  }
  return g
}

// A wide rounded crown of leaf clumps, held by one trunk and tapered branches.
function makeTree(clumps: number) {
  const rand = seeded(2026)
  const data: number[] = []
  const wood: THREE.BufferGeometry[] = []
  const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z)

  wood.push(branch([v(0, 0, 0), v(0.1, 0.7, 0), v(-0.05, 1.4, 0.05), v(0, 2.2, 0)], 0.85, 0.5))
  for (let s = 0; s < 4; s++) {
    const a = s * Math.PI / 2
    const x = Math.sin(a), z = Math.cos(a)
    wood.push(branch([v(x * 0.9, 0, z * 0.9), v(x * 0.45, 0.8, z * 0.45), v(z * 0.35, 1.5, -x * 0.35), v(x * 0.3, 2.3, z * 0.3)], 0.28, 0.2))
  }

  const centers: THREE.Vector3[] = []
  const lower = Math.round(clumps / 3) // extra clumps that fill the underside
  for (let n = 0; n < clumps + lower; n++) {
    const a = n * 2.39996
    const under = n >= clumps
    const d = under ? 0.2 + rand() * 0.65 : Math.sqrt((n + 0.5) / clumps)
    const center = v(Math.sin(a) * d * 7.6, under ? 4.3 + rand() * 1.8 : 4.6 + Math.sqrt(1 - d * d * 0.85) * 6.6 + (rand() - 0.5), Math.cos(a) * d * 7.6)
    centers.push(center)
    for (let k = 0; k < 75; k++) {
      const dir = v(rand() - 0.5, rand() - 0.5, rand() - 0.5).normalize()
      const reach = Math.cbrt(rand())
      data.push(center.x + dir.x * reach * 1.5, center.y + dir.y * reach * 0.85, center.z + dir.z * reach * 1.5, dir.x, dir.y, dir.z, 0.3)
    }
  }

  // nine main limbs, then a short branch from the nearest limb to every clump
  const limbs = Array.from({ length: 9 }, (_, i) => {
    const a = (i / 9) * Math.PI * 2
    const x = Math.sin(a), z = Math.cos(a)
    const points = [v(x * 0.2, 1.6, z * 0.2), v(x * 1.4, 3.6, z * 1.4), v(x * 3.3, 5.4, z * 3.3), v(x * 5.8, 6.8 + rand(), z * 5.8)]
    wood.push(branch(points, 0.34, 0.07))
    return new THREE.CatmullRomCurve3(points)
  })
  const joints = limbs.flatMap((curve) => [0.45, 0.65, 0.85].map((t) => curve.getPointAt(t)))
  centers.forEach((center) => {
    const start = joints.reduce((best, p) => (p.distanceToSquared(center) < best.distanceToSquared(center) ? p : best))
    const middle = start.clone().lerp(center, 0.5)
    middle.y -= 0.35
    wood.push(branch([start, middle, center], 0.1, 0.02))
  })

  return { anchors: new Float32Array(data), wood: mergeGeometries(wood) }
}

const woodMaterial = new THREE.MeshLambertMaterial({ color: '#5c4630', emissive: '#1c1409' })

export default function Tree({ detail, onStorySelect }: { detail: 'high' | 'low'; onStorySelect?: (id: string) => void }) {
  const tree = useMemo(() => makeTree(detail === 'high' ? 46 : 32), [detail])
  const spots = useMemo(() => findSpots(tree.anchors), [tree])
  const sideGeo = useMemo(makeSideLights, [])

  const lightMat = useMemo(() => new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uTime: U.uTime, uWind: U.uWind, uGlow: U.uGlow, uPixel: U.uPixel, uColor: U.uHot },
    vertexShader: `uniform float uPixel; attribute float aSize; attribute float aPhase; varying float vTw; ${WIND_GLSL}
      void main(){ vec3 p=applyWind(position,1.0); vec4 mv=modelViewMatrix*vec4(p,1.0); gl_Position=projectionMatrix*mv; vTw=0.6+0.4*sin(uTime*1.7+aPhase*6.2831); gl_PointSize=aSize*uPixel*(140.0/-mv.z)*(0.8+0.4*vTw); }`,
    fragmentShader: `uniform vec3 uColor; uniform float uGlow; varying float vTw; void main(){ float d=length(gl_PointCoord-0.5); float a=1.0-smoothstep(0.0,0.5,d); a*=a; gl_FragColor=vec4(uColor*(0.7+1.0*a),a*vTw*uGlow); }`,
  }), [])

  return (
    <group>
      <mesh geometry={tree.wood} material={woodMaterial} />
      <Foliage anchors={tree.anchors} count={detail === 'high' ? 3400 : 2000} spots={spots} />
      <points geometry={sideGeo} material={lightMat} frustumCulled={false} />
      <StoryLeaves spots={spots} onSelect={onStorySelect} />
    </group>
  )
}
