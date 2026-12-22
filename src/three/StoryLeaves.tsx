import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'

// One leaf per chapter, spread around the tree (60 degrees apart).
const STORIES = [
  { id: 'about', y: 7.2 },
  { id: 'services', y: 8.4 },
  { id: 'work', y: 6.4 },
  { id: 'process', y: 9.0 },
  { id: 'contact', y: 7.8 },
]

const LENGTH = 1.3 // leaf length
const STEM = 0.4   // stem length

export type Spot = { id: string; branch: THREE.Vector3; top: THREE.Vector3; center: THREE.Vector3 }

// The camera reads this to know where to zoom.
export const leafSpots: Spot[] = []

// Pick a real twig on the outside of the tree for every chapter.
export function findSpots(anchors: Float32Array): Spot[] {
  const spots = STORIES.map((story, n) => {
    const a = ((n + 1) * Math.PI) / 3
    const out = new THREE.Vector3(Math.sin(a), 0, Math.cos(a))
    const branch = new THREE.Vector3(out.x * 3, story.y, out.z * 3)
    let best = -Infinity
    for (let k = 0; k < anchors.length; k += 7) {
      const x = anchors[k], y = anchors[k + 1], z = anchors[k + 2]
      const radial = x * out.x + z * out.z
      const sideways = Math.abs(x * out.z - z * out.x)
      const score = radial - sideways * 2 - Math.abs(y - story.y) * 1.5
      if (score > best) { best = score; branch.set(x, y, z) }
    }
    const top = branch.clone().addScaledVector(out, 0.3)
    top.y -= STEM
    const center = top.clone()
    center.y -= LENGTH / 2
    return { id: story.id, branch, top, center }
  })
  leafSpots.splice(0, leafSpots.length, ...spots)
  return spots
}

// Small name tag shown while the pointer is on a leaf.
function makeLabel(text: string) {
  const c = document.createElement('canvas')
  c.width = 384; c.height = 96
  const g = c.getContext('2d')!
  g.font = '500 44px Inter, sans-serif'
  g.textAlign = 'center'; g.textBaseline = 'middle'
  g.shadowColor = '#000'; g.shadowBlur = 14
  g.fillStyle = '#fff3cf'; g.fillText(text.toUpperCase(), 192, 48)
  const texture = new THREE.CanvasTexture(c)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

// Directions for the sparks that fly out on click.
const SPARKS = new Float32Array(Array.from({ length: 60 }, (_, i) => {
  const y = 1 - (i / 59) * 2, r = Math.sqrt(1 - y * y), a = i * 2.39996
  return [Math.cos(a) * r, y, Math.sin(a) * r]
}).flat())

// Folded leaf with a jagged edge. The origin is where the stem joins, the tip points down.
function makeGeometry() {
  const rows = 48, cols = 8
  const pos: number[] = [], uv: number[] = [], index: number[] = []
  for (let i = 0; i <= rows; i++) {
    const t = i / rows
    const tooth = 1 + 0.07 * ((t * 14) % 1)
    const w = 0.36 * Math.pow(Math.max(Math.sin(Math.PI * Math.pow(t, 0.75)), 0), 0.9) * tooth
    for (let j = 0; j <= cols; j++) {
      const s = (j / cols) * 2 - 1
      const x = s * w * LENGTH
      pos.push(x, -t * LENGTH, Math.abs(s) * w * 0.35 + 0.16 * t * t)
      uv.push(0.5 + x / LENGTH, t)
      if (i < rows && j < cols) {
        const a = i * (cols + 1) + j, b = a + cols + 1
        index.push(a, b, a + 1, a + 1, b, b + 1)
      }
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}

// Golden skin with a midrib, side veins and fine speckles.
function makeTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 512
  const g = c.getContext('2d')!
  const fill = g.createLinearGradient(0, 512, 512, 0)
  fill.addColorStop(0, '#7a4f12')
  fill.addColorStop(0.5, '#d9a93f')
  fill.addColorStop(1, '#f3d684')
  g.fillStyle = fill
  g.fillRect(0, 0, 512, 512)
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = i % 2 ? 'rgba(90,52,8,0.22)' : 'rgba(255,236,170,0.18)'
    g.fillRect((i * 193.7) % 512, (i * 71.3) % 512, 2, 2)
  }
  g.strokeStyle = 'rgba(255,240,180,0.9)'
  g.lineCap = 'round'
  g.lineWidth = 7
  g.beginPath(); g.moveTo(256, 512); g.lineTo(256, 12); g.stroke()
  for (let i = 0; i < 9; i++) {
    const y = 470 - i * 48
    for (const s of [-1, 1]) {
      g.lineWidth = 3.5 - i * 0.25
      g.beginPath(); g.moveTo(256, y); g.quadraticCurveTo(256 + s * 80, y - 18, 256 + s * 175, y - 90); g.stroke()
    }
  }
  const texture = new THREE.CanvasTexture(c)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

export default function StoryLeaves({ spots, onSelect }: { spots: Spot[]; onSelect?: (id: string) => void }) {
  const leaves = useRef<(THREE.Group | null)[]>([])
  const geometry = useMemo(makeGeometry, [])
  // each leaf has its own material so it can light up on its own
  const materials = useMemo(() => {
    const map = makeTexture()
    return STORIES.map(() => new THREE.MeshStandardMaterial({
      map, emissiveMap: map, emissive: '#ffffff', emissiveIntensity: 0.4,
      metalness: 0.4, roughness: 0.38, side: THREE.DoubleSide,
    }))
  }, [])
  const labels = useMemo(() => STORIES.map((story) => makeLabel(story.id)), [])
  const hovered = useRef(-1)
  const visited = useRef(new Set<number>())
  const tags = useRef<(THREE.Sprite | null)[]>([])
  const burst = useRef<THREE.Points>(null)
  const burstAge = useRef(1)
  const stemMaterial = useMemo(() => new THREE.MeshStandardMaterial({ color: '#8a6420', emissive: '#3a2708', roughness: 0.6 }), [])
  const stems = useMemo(() => spots.map(({ branch, top }) => {
    const bend = branch.clone().lerp(top, 0.5)
    bend.y = branch.y + 0.08
    return new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(branch, bend, top), 16, 0.025, 6)
  }), [spots])

  useFrame((state, delta) => {
    leaves.current.forEach((leaf, i) => {
      if (leaf) leaf.rotation.z = Math.sin(state.clock.elapsedTime * 0.9 + i * 1.7) * 0.07
      const target = hovered.current === i ? 1.1 : visited.current.has(i) ? 0.75 : 0.4
      materials[i].emissiveIntensity = THREE.MathUtils.damp(materials[i].emissiveIntensity, target, 8, delta)
      const tag = tags.current[i]
      if (tag) tag.visible = hovered.current === i
    })
    const sparks = burst.current
    if (sparks) {
      burstAge.current = Math.min(burstAge.current + delta, 1)
      sparks.visible = burstAge.current < 1
      sparks.scale.setScalar(0.2 + burstAge.current * 1.8)
      ;(sparks.material as THREE.PointsMaterial).opacity = 1 - burstAge.current
    }
  })

  return (
    <group>
      {spots.map((spot, i) => (
        <group key={spot.id}>
          <mesh geometry={stems[i]} material={stemMaterial} />
          <group position={spot.top} rotation={[0, ((i + 1) * Math.PI) / 3, 0]}>
            <group ref={(node) => { leaves.current[i] = node }}>
              <mesh
                geometry={geometry}
                material={materials[i]}
                onClick={(e) => {
                  e.stopPropagation()
                  visited.current.add(i)
                  burst.current?.position.copy(spot.center)
                  burstAge.current = 0
                  onSelect?.(spot.id)
                }}
                onPointerOver={() => { hovered.current = i; document.body.style.cursor = 'pointer' }}
                onPointerOut={() => { hovered.current = -1; document.body.style.cursor = 'auto' }}
              />
            </group>
          </group>
          <sprite ref={(node) => { tags.current[i] = node }} position={[spot.center.x, spot.top.y + 0.6, spot.center.z]} scale={[2, 0.5, 1]} visible={false}>
            <spriteMaterial map={labels[i]} transparent depthTest={false} fog={false} />
          </sprite>
        </group>
      ))}
      <points ref={burst} visible={false} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[SPARKS, 3]} />
        </bufferGeometry>
        <pointsMaterial color="#ffe3a1" size={0.09} transparent depthWrite={false} />
      </points>
    </group>
  )
}