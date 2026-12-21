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

const HIGH: LevelCfg[] = [
  { segs: 18, sides: 12, curl: 0.1, up: 0.03, children: 8 },
  { segs: 10, sides: 8, curl: 0.22, up: 0.12, children: 5 },
  { segs: 7, sides: 6, curl: 0.28, up: 0.1, children: 4 },
  { segs: 5, sides: 5, curl: 0.32, up: 0.06, children: 3 },
  { segs: 4, sides: 4, curl: 0.38, up: 0.03, children: 3 },
  { segs: 3, sides: 3, curl: 0.4, up: 0.0, children: 0 },
]
const LOW: LevelCfg[] = [
  { segs: 14, sides: 8, curl: 0.1, up: 0.03, children: 7 },
  { segs: 8, sides: 6, curl: 0.22, up: 0.12, children: 4 },
  { segs: 6, sides: 6, curl: 0.28, up: 0.1, children: 3 },
  { segs: 4, sides: 5, curl: 0.34, up: 0.05, children: 3 },
  { segs: 3, sides: 4, curl: 0.4, up: 0.0, children: 0 },
]

const Y = new THREE.Vector3(0, 1, 0)
const X = new THREE.Vector3(1, 0, 0)

export function generateTree(opts: { seed: number; detail: 'high' | 'low' }): TreeData {
  const rand = rng(opts.seed)
  const cfg = opts.detail === 'high' ? HIGH : LOW
  const maxLevel = cfg.length - 1

  const pos: number[] = []
  const nor: number[] = []
  const uv: number[] = []
  const flex: number[] = []
  const glow: number[] = []
  const idx: number[] = []

  const tipPos: number[] = []
  const tipSize: number[] = []
  const tipPhase: number[] = []
  const leafAnchors: number[] = []
  function grow(
    origin: THREE.Vector3,
    dir0: THREE.Vector3,
    length: number,
    radius: number,
    level: number,
    root = false,
  ) {
    const c = cfg[level]
    const dir = dir0.clone().normalize()
    const pts: THREE.Vector3[] = [origin.clone()]
    const step = length / c.segs

    for (let i = 0; i < c.segs; i++) {
      dir.x += (rand() - 0.5) * 2 * c.curl
      dir.y += (rand() - 0.5) * 2 * c.curl * 0.6 + (root ? 0 : c.up)
      dir.z += (rand() - 0.5) * 2 * c.curl
      if (root) dir.y += (0.1 - pts[i].y) * 0.5 // roots hug the ground
      dir.normalize()
      if (pts[i].y + dir.y * step < 0) dir.y = Math.abs(dir.y) * 0.5 // nothing grows below the ground
      pts.push(pts[i].clone().addScaledVector(dir, step))
    }

    // radii: taper to a thin tip, with a flared base on the trunk
    const radii = pts.map((_, i) => {
      const t = i / c.segs
      let r = radius * (1 - 0.78 * t)
      if (level === 0) r *= 1 + 0.7 * Math.pow(1 - t, 5)
      return Math.max(r, 0.004)
    })

    // build the tube with parallel-transport frames
    const base = idx.length ? pos.length / 3 : 0
    const tangent = new THREE.Vector3()
    const normal = new THREE.Vector3()
    const binormal = new THREE.Vector3()
    const prevT = new THREE.Vector3()
    const q = new THREE.Quaternion()
    let dist = 0
    for (let i = 0; i <= c.segs; i++) {
      if (i < c.segs) tangent.subVectors(pts[i + 1], pts[i]).normalize()
      if (i === 0) {
        normal.crossVectors(tangent, Math.abs(tangent.y) < 0.95 ? Y : X).normalize()
      } else {
        q.setFromUnitVectors(prevT, tangent)
        normal.applyQuaternion(q).normalize()
      }
      prevT.copy(tangent)
      binormal.crossVectors(tangent, normal).normalize()
      if (i > 0) dist += pts[i].distanceTo(pts[i - 1])

      const t = i / c.segs
      const lv = level / maxLevel
      const fx = root ? 0 : (0.2 + 0.8 * lv) * (0.6 + 0.4 * t)
      const gl = 0.12 + 0.88 * lv * (0.4 + 0.6 * t)

      for (let j = 0; j <= c.sides; j++) {
        const a = (j / c.sides) * Math.PI * 2
        const cx = Math.cos(a)
        const sx = Math.sin(a)
        const nx = normal.x * cx + binormal.x * sx
        const ny = normal.y * cx + binormal.y * sx
        const nz = normal.z * cx + binormal.z * sx
        pos.push(pts[i].x + nx * radii[i], pts[i].y + ny * radii[i], pts[i].z + nz * radii[i])
        nor.push(nx, ny, nz)
        uv.push(j / c.sides, dist)
        flex.push(fx)
        glow.push(gl)
      }
    }
    const ring = c.sides + 1
    for (let i = 0; i < c.segs; i++) {
      for (let j = 0; j < c.sides; j++) {
        const a = base + i * ring + j
        const b = a + ring
        idx.push(a, b, a + 1, a + 1, b, b + 1)
      }
    }

    // Leaf anchors: remember points along the thin outer twigs so foliage grows ON the branches
    // (and moves with the same wind) instead of floating as a solid cloud.
    if (!root && level >= maxLevel - 2) {
      for (let i = 1; i <= c.segs; i++) {
        const t = i / c.segs
        const lv = level / maxLevel
        const fx = (0.2 + 0.8 * lv) * (0.6 + 0.4 * t)
        const d = pts[i].clone().sub(pts[i - 1]).normalize()
        leafAnchors.push(pts[i].x, pts[i].y, pts[i].z, d.x, d.y, d.z, fx)
      }
    }

    // children
    if (level >= maxLevel || c.children === 0) return
    const n = c.children + (level === 0 ? 0 : Math.round(rand() * 1))
    for (let k = 0; k < n; k++) {
      const t = level === 0 ? 0.38 + 0.6 * (k / n) + rand() * 0.05 : 0.2 + 0.78 * ((k + rand()) / n)
      const f = t * c.segs
      const i = Math.min(Math.floor(f), c.segs - 1)
      const o = pts[i].clone().lerp(pts[i + 1], f - i)
      const d = pts[i + 1].clone().sub(pts[i]).normalize()

      const perp = new THREE.Vector3().crossVectors(d, Math.abs(d.y) < 0.95 ? Y : X).normalize()
      perp.applyAxisAngle(d, k * 2.399963 + rand() * 1.2)
      const ang = level === 0 ? 0.7 + rand() * 0.5 : 0.5 + rand() * 0.55
      const cd = d.clone().applyAxisAngle(perp, ang)

      const lenMul = level === 0 ? 0.8 + rand() * 0.3 : 0.55 + rand() * 0.25
      const cl = length * lenMul * (1 - 0.3 * t)
      const rAt = radius * (1 - 0.78 * t)
      grow(o, cd, cl, Math.max(rAt * 0.62, 0.006), level + 1)
    }
    // a final leader continues from the branch tip for the trunk
    if (level === 0) {
      for (let k = 0; k < 2; k++) {
        const d = dir.clone()
        d.x += (rand() - 0.5) * 0.9
        d.z += (rand() - 0.5) * 0.9
        grow(pts[c.segs], d, length * (0.45 + rand() * 0.2), radii[c.segs] * 1.2, 1)
      }
    }
  }

  // trunk
  grow(new THREE.Vector3(0, -0.2, 0), new THREE.Vector3(0.05, 1, 0.02), 5.4, 0.62, 0)
  // surface roots
  const rootCount = opts.detail === 'high' ? 7 : 5
  for (let r = 0; r < rootCount; r++) {
    const a = (r / rootCount) * Math.PI * 2 + rand() * 0.5
    grow(
      new THREE.Vector3(Math.cos(a) * 0.25, 0.5, Math.sin(a) * 0.25),
      new THREE.Vector3(Math.cos(a), -0.3, Math.sin(a)),
      2.2 + rand() * 1.4,
      0.26,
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
    tips: {
      positions: new Float32Array(tipPos),
      sizes: new Float32Array(tipSize),
      phases: new Float32Array(tipPhase),
    },
    leaves: new Float32Array(leafAnchors),
  }
}
