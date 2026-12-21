import * as THREE from 'three'

export interface TreeData {
  bark: THREE.BufferGeometry
  tips: { positions: Float32Array; sizes: Float32Array; phases: Float32Array }
  /** x,y,z, dx,dy,dz, flex — one record per twig point where a leaf can grow */
  leaves: Float32Array
}

interface LevelCfg {
  segs: number // segments along the branch
  sides: number // radial sides of the tube
  curl: number // random wobble per step
  up: number // upward pull per step
  sag: number // droop that builds toward the branch tip (banyan limbs arch and hang)
  children: number
}

function rng(seed: number) {
  let a = seed | 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// level 0 = the great trunk, level 1 = wide horizontal limbs, then ever finer twigs.
const HIGH: LevelCfg[] = [
  { segs: 14, sides: 16, curl: 0.05, up: 0.02, sag: 0, children: 0 },
  { segs: 14, sides: 10, curl: 0.15, up: 0.012, sag: 0.05, children: 6 },
  { segs: 8, sides: 7, curl: 0.22, up: 0.025, sag: 0.03, children: 4 },
  { segs: 6, sides: 5, curl: 0.3, up: 0.02, sag: 0.02, children: 3 },
  { segs: 4, sides: 4, curl: 0.34, up: 0.01, sag: 0, children: 2 },
  { segs: 3, sides: 3, curl: 0.38, up: 0, sag: 0, children: 0 },
]
const LOW: LevelCfg[] = [
  { segs: 10, sides: 10, curl: 0.05, up: 0.02, sag: 0, children: 0 },
  { segs: 10, sides: 7, curl: 0.15, up: 0.012, sag: 0.05, children: 5 },
  { segs: 6, sides: 6, curl: 0.24, up: 0.025, sag: 0.03, children: 3 },
  { segs: 4, sides: 4, curl: 0.32, up: 0.01, sag: 0.0, children: 2 },
  { segs: 3, sides: 3, curl: 0.38, up: 0, sag: 0, children: 0 },
]

const Y = new THREE.Vector3(0, 1, 0)
const X = new THREE.Vector3(1, 0, 0)

export function generateTree(opts: { seed: number; detail: 'high' | 'low' }): TreeData {
  const rand = rng(opts.seed)
  const high = opts.detail === 'high'
  const cfg = high ? HIGH : LOW
  const maxLevel = cfg.length - 1

  const pos: number[] = []
  const nor: number[] = []
  const uv: number[] = []
  const flex: number[] = []
  const glow: number[] = []
  const idx: number[] = []
  const leafAnchors: number[] = []

  // One tube of bark along a polyline, built with parallel-transport frames.
  function tube(pts: THREE.Vector3[], radii: number[], sides: number, flexAt: (t: number) => number, glowAt: (t: number) => number) {
    const segs = pts.length - 1
    const base = pos.length / 3
    const tangent = new THREE.Vector3()
    const normal = new THREE.Vector3()
    const binormal = new THREE.Vector3()
    const prevT = new THREE.Vector3()
    const q = new THREE.Quaternion()
    let dist = 0
    for (let i = 0; i <= segs; i++) {
      if (i < segs) tangent.subVectors(pts[i + 1], pts[i]).normalize()
      if (i === 0) normal.crossVectors(tangent, Math.abs(tangent.y) < 0.95 ? Y : X).normalize()
      else { q.setFromUnitVectors(prevT, tangent); normal.applyQuaternion(q).normalize() }
      prevT.copy(tangent)
      binormal.crossVectors(tangent, normal).normalize()
      if (i > 0) dist += pts[i].distanceTo(pts[i - 1])
      const t = i / segs
      const fx = flexAt(t)
      const gl = glowAt(t)
      for (let j = 0; j <= sides; j++) {
        const a = (j / sides) * Math.PI * 2
        const cx = Math.cos(a), sx = Math.sin(a)
        const nx = normal.x * cx + binormal.x * sx
        const ny = normal.y * cx + binormal.y * sx
        const nz = normal.z * cx + binormal.z * sx
        pos.push(pts[i].x + nx * radii[i], pts[i].y + ny * radii[i], pts[i].z + nz * radii[i])
        nor.push(nx, ny, nz)
        uv.push(j / sides, dist)
        flex.push(fx)
        glow.push(gl)
      }
    }
    const ring = sides + 1
    for (let i = 0; i < segs; i++) {
      for (let j = 0; j < sides; j++) {
        const a = base + i * ring + j
        const b = a + ring
        idx.push(a, b, a + 1, a + 1, b, b + 1)
      }
    }
  }

  // An aerial root: drops from a branch and lands in the ground. Thin ones hang like curtains;
  // "pillar" roots thicken as they go down and become extra trunks.
  function aerial(o: THREE.Vector3, pillar: boolean, spread = 0.3, dirX = 0, dirZ = 0) {
    const h = o.y + 0.05
    if (h < 1.1) return
    const end = new THREE.Vector3(
      o.x + dirX * spread + (rand() - 0.5) * spread,
      -0.05,
      o.z + dirZ * spread + (rand() - 0.5) * spread,
    )
    const segs = Math.max(4, Math.round(h / 0.55))
    const rT = pillar ? 0.08 + rand() * 0.04 : 0.014 + rand() * 0.01
    const rB = pillar ? 0.16 + rand() * 0.08 : 0.03 + rand() * 0.02
    const phase = rand() * 6.28
    const sway = pillar ? 0.05 : 0.13
    const pts: THREE.Vector3[] = []
    const radii: number[] = []
    for (let i = 0; i <= segs; i++) {
      const t = i / segs
      const p = o.clone().lerp(end, t)
      const w = Math.sin(t * Math.PI) * sway
      p.x += Math.sin(phase + t * 5) * w
      p.z += Math.cos(phase + t * 4) * w
      pts.push(p)
      radii.push((rT + (rB - rT) * Math.pow(t, 1.6)) * (1 + 0.6 * Math.pow(t, 10)))
    }
    tube(pts, radii, pillar ? 8 : 4, (t) => 0.3 * (1 - 0.5 * t), () => 0.35)
  }

  function grow(origin: THREE.Vector3, dir0: THREE.Vector3, length: number, radius: number, level: number, root = false) {
    const c = cfg[level]
    const dir = dir0.clone().normalize()
    const pts: THREE.Vector3[] = [origin.clone()]
    const step = length / c.segs

    for (let i = 0; i < c.segs; i++) {
      const t = i / c.segs
      dir.x += (rand() - 0.5) * 2 * c.curl
      dir.y += (rand() - 0.5) * 2 * c.curl * 0.6 + (root ? 0 : c.up - c.sag * t)
      dir.z += (rand() - 0.5) * 2 * c.curl
      if (root) dir.y += (0.1 - pts[i].y) * 0.5 // surface roots hug the ground
      dir.normalize()
      if (pts[i].y + dir.y * step < 0) dir.y = Math.abs(dir.y) * 0.5
      pts.push(pts[i].clone().addScaledVector(dir, step))
    }

    const radii = pts.map((_, i) => {
      const t = i / c.segs
      let r = radius * (1 - 0.78 * t)
      if (level === 0) r *= 1 + 1.5 * Math.pow(1 - t, 4) // broad buttressed base
      return Math.max(r, 0.004)
    })

    const lv = level / maxLevel
    tube(
      pts, radii, c.sides,
      (t) => (root ? 0 : (0.2 + 0.8 * lv) * (0.6 + 0.4 * t)),
      (t) => 0.12 + 0.88 * lv * (0.4 + 0.6 * t),
    )
    if (root) return

    // leaf anchors on the fine outer twigs
    if (level >= maxLevel - 2) {
      for (let i = 1; i <= c.segs; i++) {
        const t = i / c.segs
        const fx = (0.2 + 0.8 * lv) * (0.6 + 0.4 * t)
        const d = pts[i].clone().sub(pts[i - 1]).normalize()
        leafAnchors.push(pts[i].x, pts[i].y, pts[i].z, d.x, d.y, d.z, fx)
      }
    }

    const pointAt = (t: number) => {
      const f = t * c.segs
      const i = Math.min(Math.floor(f), c.segs - 1)
      return pts[i].clone().lerp(pts[i + 1], f - i)
    }

    // ---- trunk: sends out the wide limbs, a few leaders and pillar roots around it ----
    if (level === 0) {
      const limbs = high ? 9 : 7
      for (let k = 0; k < limbs; k++) {
        const t = 0.58 + 0.4 * (k / limbs)
        const o = pointAt(t)
        const az = k * 2.399963 + rand() * 0.6
        const el = 0.28 + rand() * 0.4 + t * 0.12
        const d = new THREE.Vector3(Math.cos(az) * Math.cos(el), Math.sin(el), Math.sin(az) * Math.cos(el))
        grow(o, d, 4.8 + rand() * 1.7, Math.max(radius * (1 - 0.78 * t) * 0.6, 0.22), 1)
      }
      for (let k = 0; k < 2; k++) {
        const d = dir.clone()
        d.x += (rand() - 0.5) * 0.9
        d.z += (rand() - 0.5) * 0.9
        grow(pts[c.segs], d, 2.4 + rand() * 0.8, radii[c.segs] * 1.3, 1)
      }
      const props = high ? 7 : 4
      for (let k = 0; k < props; k++) {
        const a = (k / props) * Math.PI * 2 + rand() * 0.6
        const rx = Math.cos(a), rz = Math.sin(a)
        const o = pointAt(0.78 + rand() * 0.15)
        o.x += rx * 0.45; o.z += rz * 0.45
        aerial(o, true, 1.1 + rand() * 0.9, rx, rz)
      }
      return
    }

    // ---- limbs and twigs ----
    if (level < maxLevel && c.children > 0) {
      const n = c.children + (rand() < 0.5 ? 1 : 0)
      for (let k = 0; k < n; k++) {
        const t = 0.2 + 0.78 * ((k + rand()) / n)
        const o = pointAt(t)
        const f = t * c.segs
        const i = Math.min(Math.floor(f), c.segs - 1)
        const d = pts[i + 1].clone().sub(pts[i]).normalize()
        const perp = new THREE.Vector3().crossVectors(d, Math.abs(d.y) < 0.95 ? Y : X).normalize()
        perp.applyAxisAngle(d, k * 2.399963 + rand() * 1.2)
        const cd = d.clone().applyAxisAngle(perp, 0.5 + rand() * 0.55)
        cd.y = cd.y * 0.75 + 0.04 // banyan crowns spread wide rather than tall
        const cl = length * (0.5 + rand() * 0.25) * (1 - 0.3 * t)
        const rAt = radius * (1 - 0.78 * t)
        grow(o, cd, cl, Math.max(rAt * 0.62, 0.006), level + 1)
      }
    }

    // ---- aerial roots hang from limbs and big branches ----
    if (level === 1) {
      const n = high ? 7 : 4
      for (let k = 0; k < n; k++) {
        const o = pointAt(0.3 + rand() * 0.65)
        const far = Math.hypot(o.x, o.z) > 2.5
        aerial(o, far && rand() < 0.18)
      }
    } else if (level === 2 && rand() < 0.4) {
      aerial(pointAt(0.4 + rand() * 0.55), false)
    }
  }

  // trunk (short and massive, like a banyan)
  grow(new THREE.Vector3(0, -0.2, 0), new THREE.Vector3(0.04, 1, 0.02), 4.6, 0.95, 0)

  // surface roots flaring from the base
  const rootCount = high ? 9 : 6
  for (let r = 0; r < rootCount; r++) {
    const a = (r / rootCount) * Math.PI * 2 + rand() * 0.5
    grow(
      new THREE.Vector3(Math.cos(a) * 0.45, 0.7, Math.sin(a) * 0.45),
      new THREE.Vector3(Math.cos(a), -0.3, Math.sin(a)),
      2.5 + rand() * 1.8,
      0.3,
      1,
      true,
    )
  }

  const bark = new THREE.BufferGeometry()
  bark.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  bark.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3))
  bark.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  bark.setAttribute('aFlex', new THREE.Float32BufferAttribute(flex, 1))
  bark.setAttribute('aGlow', new THREE.Float32BufferAttribute(glow, 1))
  bark.setIndex(new THREE.Uint32BufferAttribute(idx, 1))
  bark.computeBoundingSphere()

  return {
    bark,
    tips: { positions: new Float32Array(0), sizes: new Float32Array(0), phases: new Float32Array(0) },
    leaves: new Float32Array(leafAnchors),
  }
}
