import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import { CHAPTERS, pad } from '../data/chapters'
import { taperedTube } from './taperedTube'

type Kind = 'hang' | 'broken'
const KINDS: Kind[] = ['hang', 'broken', 'hang', 'broken', 'broken', 'hang', 'hang']

const bark = new THREE.MeshStandardMaterial({ color: '#5a4636', roughness: 0.95 })
const wood = new THREE.MeshStandardMaterial({ color: '#d9c59a', roughness: 0.8 })

// One chapter marker. "hang" = an aerial root dropping from a twig. "broken" = a limb that has snapped
// and hangs by its splintered end. The pale cut wood is the part that draws the eye.
function Marker({ i, active, onSelect }: { i: number; active: boolean; onSelect?: (id: string) => void }) {
  const chapter = CHAPTERS[i]
  const kind = KINDS[i]
  const group = useRef<THREE.Group>(null)
  const cut = useRef<THREE.Mesh>(null)

  const parts = useMemo(() => {
    const flip = i % 2 ? -1 : 1
    if (kind === 'hang') {
      const main = taperedTube([[-0.9 * flip, 0.5, 0], [-0.4 * flip, 0.55, 0], [0, 0.3, 0.05], [0.05, -0.4, 0], [-0.02, -1.2, 0.05], [0.04, -1.9, 0]], 0.075, 0.018, 7)
      const fork = taperedTube([[0.04, -1.5, 0], [0.3, -1.8, 0.05], [0.42, -2.2, 0]], 0.02, 0.008, 5, 8)
      return { tubes: [main.geometry, fork.geometry], tip: main.end, tipDir: new THREE.Vector3(0, -1, 0), r: 0.05 }
    }
    const main = taperedTube([[-1.2 * flip, 0.6, 0], [-0.6 * flip, 0.5, 0.05], [-0.1 * flip, 0.1, 0], [0.25 * flip, -0.35, 0.05]], 0.17, 0.12, 9, 16)
    const splinter = taperedTube([[0.22 * flip, -0.3, 0.05], [0.3 * flip, -0.75, 0.08], [0.26 * flip, -1.25, 0.04]], 0.04, 0.008, 5, 10)
    return { tubes: [main.geometry, splinter.geometry], tip: main.end, tipDir: main.endTangent, r: 0.13 }
  }, [i, kind])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (group.current) group.current.rotation.z = Math.sin(t * 0.8 + i * 1.7) * (kind === 'hang' ? 0.035 : 0.02)
    if (cut.current) cut.current.scale.setScalar((active ? 1.25 : 1) * (1 + Math.sin(t * 1.6 + i) * 0.05))
  })

  const quat = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), parts.tipDir.clone().normalize()), [parts])

  return (
    <group position={chapter.position}>
      <group
        ref={group}
        onClick={(e) => { e.stopPropagation(); onSelect?.(chapter.id) }}
        onPointerOver={() => { document.body.style.cursor = 'pointer' }}
        onPointerOut={() => { document.body.style.cursor = 'auto' }}
      >
        {parts.tubes.map((g, k) => <mesh key={k} geometry={g} material={bark} />)}
        {/* pale cut face where the wood is open */}
        <mesh ref={cut} position={parts.tip} quaternion={quat} material={wood}>
          <cylinderGeometry args={[parts.r, parts.r, 0.03, 14]} />
        </mesh>
        <mesh position={parts.tip}>
          <sphereGeometry args={[0.55, 8, 8]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
        <Html position={[parts.tip.x, parts.tip.y - 0.35, parts.tip.z]} center distanceFactor={9} zIndexRange={[20, 0]}>
          <button type="button" className={`branch-tag ${active ? 'is-active' : ''}`} style={{ ['--tag' as string]: chapter.color }} onClick={() => onSelect?.(chapter.id)}>
            <span>{pad(i + 1)}</span>{chapter.short}
          </button>
        </Html>
      </group>
    </group>
  )
}

export default function BranchMarkers({ activeId, onSelect }: { activeId: string; onSelect?: (id: string) => void }) {
  return <group>{CHAPTERS.map((c, i) => <Marker key={c.id} i={i} active={c.id === activeId} onSelect={onSelect} />)}</group>
}
