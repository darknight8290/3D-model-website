import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { U } from './uniforms'
import { taperedTube } from './taperedTube'

const rng = (s: number) => () => { s = (s * 16807) % 2147483647; return s / 2147483647 }
const GRASS = ['#4f7f3a', '#6a9648', '#82ab55', '#9bb860', '#5f8c40'].map((c) => new THREE.Color(c))
const FLOWERS = ['#fbfaf2', '#f5d76e', '#f0a6b8', '#c9b6ea'].map((c) => new THREE.Color(c))

// Grass, wildflowers and fallen branches on the floor around the banyan. All of it fades away
// when the camera dives underground.
export default function Meadow({ detail }: { detail: 'high' | 'low' }) {
  const { grass, flowers, fallen, mats } = useMemo(() => {
    const r = rng(77)
    const n = detail === 'high' ? 1800 : 800
    const m = new THREE.Object3D()
    const blade = new THREE.ConeGeometry(0.035, 0.55, 3)
    blade.translate(0, 0.275, 0)
    const gm = new THREE.MeshStandardMaterial({ roughness: 1, transparent: true })
    const grass = new THREE.InstancedMesh(blade, gm, n)
    for (let k = 0; k < n; k++) {
      const a = r() * Math.PI * 2, d = 2.2 + Math.pow(r(), 0.8) * 15
      m.position.set(Math.cos(a) * d, 0, Math.sin(a) * d)
      m.rotation.set((r() - 0.5) * 0.5, r() * 6, (r() - 0.5) * 0.5)
      m.scale.set(1, 0.5 + r() * 1.3, 1)
      m.updateMatrix(); grass.setMatrixAt(k, m.matrix); grass.setColorAt(k, GRASS[Math.floor(r() * GRASS.length)])
    }
    const fm = new THREE.MeshStandardMaterial({ roughness: 0.7, transparent: true })
    const fn = detail === 'high' ? 140 : 60
    const flowers = new THREE.InstancedMesh(new THREE.SphereGeometry(0.06, 6, 5), fm, fn)
    for (let k = 0; k < fn; k++) {
      const a = r() * Math.PI * 2, d = 3 + r() * 12
      m.position.set(Math.cos(a) * d, 0.22 + r() * 0.2, Math.sin(a) * d)
      m.rotation.set(0, 0, 0); m.scale.setScalar(0.8 + r() * 0.8)
      m.updateMatrix(); flowers.setMatrixAt(k, m.matrix); flowers.setColorAt(k, FLOWERS[Math.floor(r() * FLOWERS.length)])
    }
    // branches that have dropped and lie on the ground
    const bm = new THREE.MeshStandardMaterial({ color: '#5a4636', roughness: 0.95, transparent: true })
    const fallen = [[3.2, 2.6, 0.5], [-3.8, 3.4, 2.2], [1.6, 4.4, -0.7], [-2.2, -3.2, 1.4]].map(([x, z, ry], k) => {
      const t = taperedTube([[-1.1, 0.12, 0], [-0.4, 0.07, 0.1], [0.4, 0.09, -0.05], [1.2, 0.05, 0.05]], 0.1 - k * 0.012, 0.035, 7, 14)
      return { geometry: t.geometry, pos: [x, 0, z] as [number, number, number], ry: ry as number }
    })
    return { grass, flowers, fallen, mats: { gm, fm, bm } }
  }, [detail])

  useEffect(() => () => { grass.dispose(); flowers.dispose() }, [grass, flowers])
  useFrame(() => {
    const o = 1 - U.uRoot.value
    mats.gm.opacity = mats.fm.opacity = mats.bm.opacity = o
    grass.visible = flowers.visible = o > 0.02
  })

  return (
    <group>
      <primitive object={grass} />
      <primitive object={flowers} />
      {fallen.map((f, k) => <mesh key={k} geometry={f.geometry} material={mats.bm} position={f.pos} rotation={[0, f.ry, 0]} />)}
    </group>
  )
}
