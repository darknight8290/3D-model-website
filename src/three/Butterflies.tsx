import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { U } from './uniforms'

const COLORS = ['#e9962f', '#f4f1e4', '#6f9fc4', '#f0b44a', '#d98aa0']

// A few butterflies drifting around the crown. Wings are two flapping triangles each.
export default function Butterflies({ count }: { count: number }) {
  const refs = useRef<(THREE.Group | null)[]>([])
  const wing = useMemo(() => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0.16, 0.12, 0, 0.1, -0.1, 0, 0.16, 0.12, 0, 0.2, -0.02, 0, 0.1, -0.1, 0], 3))
    g.computeVertexNormals()
    return g
  }, [])
  const seeds = useMemo(() => Array.from({ length: count }, (_, i) => ({ a: i * 2.4, r: 3.5 + (i % 4) * 1.6, h: 3 + (i % 5) * 1.5, s: 0.18 + (i % 3) * 0.06, c: COLORS[i % COLORS.length] })), [count])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    refs.current.forEach((g, i) => {
      if (!g) return
      const s = seeds[i]
      const a = s.a + t * s.s
      g.visible = U.uRoot.value < 0.3
      g.position.set(Math.cos(a) * s.r, s.h + Math.sin(t * 0.9 + i) * 0.6, Math.sin(a * 1.2) * s.r * 0.7 + 1.5)
      g.rotation.y = -a + Math.PI
      const flap = Math.sin(t * 14 + i * 3) * 0.9
      g.children[0].rotation.y = flap
      g.children[1].rotation.y = Math.PI - flap
    })
  })

  return (
    <group>
      {seeds.map((s, i) => (
        <group key={i} ref={(n) => { refs.current[i] = n }} scale={1.6}>
          <mesh geometry={wing}><meshStandardMaterial color={s.c} side={THREE.DoubleSide} roughness={0.7} /></mesh>
          <mesh geometry={wing}><meshStandardMaterial color={s.c} side={THREE.DoubleSide} roughness={0.7} /></mesh>
        </group>
      ))}
    </group>
  )
}
