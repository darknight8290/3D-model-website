import * as THREE from 'three'

// A bark tube along a smooth curve whose radius shrinks from r0 to r1.
export function taperedTube(points: [number, number, number][], r0: number, r1: number, sides = 8, steps = 24) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)))
  const pos: number[] = [], idx: number[] = [], uv: number[] = []
  const ref = new THREE.Vector3(0, 0, 1)
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const p = curve.getPoint(t)
    const tan = curve.getTangent(t)
    const n = new THREE.Vector3().crossVectors(tan, Math.abs(tan.z) > 0.9 ? new THREE.Vector3(1, 0, 0) : ref).normalize()
    const b = new THREE.Vector3().crossVectors(tan, n).normalize()
    const r = r0 + (r1 - r0) * Math.pow(t, 0.8)
    for (let j = 0; j <= sides; j++) {
      const a = (j / sides) * Math.PI * 2
      pos.push(p.x + (n.x * Math.cos(a) + b.x * Math.sin(a)) * r, p.y + (n.y * Math.cos(a) + b.y * Math.sin(a)) * r, p.z + (n.z * Math.cos(a) + b.z * Math.sin(a)) * r)
      uv.push(j / sides, t)
    }
  }
  const ring = sides + 1
  for (let i = 0; i < steps; i++) for (let j = 0; j < sides; j++) {
    const a = i * ring + j, c = a + ring
    idx.push(a, c, a + 1, a + 1, c, c + 1)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  return { geometry: g, end: curve.getPoint(1), endTangent: curve.getTangent(1) }
}
