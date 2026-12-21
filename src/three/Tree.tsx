import { useMemo } from 'react'
import * as THREE from 'three'
import { generateTree } from './generateTree'
import { WIND_GLSL } from './wind'
import { U } from './uniforms'
import RootGrid from './RootGrid'
import BranchMarkers from './BranchMarkers'
import Meadow from './Meadow'
import { CHAPTERS } from '../data/chapters'

// Switch the crown's colour: 'gold' (warm amber, matches the site accent) or 'green'.
const FOLIAGE_THEME: 'gold' | 'green' = 'green'
const PALETTES = {
  gold: ['#7d8a43', '#9a9a48', '#b79a47', '#c9a653', '#d9b26f', '#e6c17b', '#a8b05a'],
  green: ['#2f6b3a', '#3f7d45', '#52904d', '#66a257', '#7bb162', '#8fbd6c', '#b5c260'],
}
const EMISSIVE = { gold: '#4a3510', green: '#0f2a12' }

const STORIES = CHAPTERS.map((c) => ({ position: c.position }))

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
    const w = 0.58 * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.75)), 0.85) * (1 - 0.15 * t)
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

// Light, see-through foliage that grows along the real branches. Sparse enough that the
// trunk and limbs stay visible, and it leaves clear space around the story leaves.
function Foliage({ anchors, count }: { anchors: Float32Array; count: number }) {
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
    const keepClear = STORIES.map((s) => new THREE.Vector3(...s.position))

    const material = new THREE.MeshStandardMaterial({
      color: '#ffffff', vertexColors: true, roughness: 0.62, metalness: 0,
      emissive: new THREE.Color(EMISSIVE[FOLIAGE_THEME]), emissiveIntensity: 0.12,
      side: THREE.DoubleSide, transparent: true, opacity: 0.82, depthWrite: false,
    })
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, { uTime: U.uTime, uWind: U.uWind })
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>
          attribute float aFlex;
          ${WIND_GLSL}`)
        .replace('#include <project_vertex>', `
          vec4 mvPosition = vec4(transformed, 1.0);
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
      if (y < 3.9) continue // keep the trunk and lower limbs bare
      if (keepClear.some((p) => p.distanceToSquared(new THREE.Vector3(x, y, z)) < 2.4)) continue
      // aim away from the twig, with a little droop, like a real leaf on a petiole
      dir.set(anchors[k + 3], anchors[k + 4], anchors[k + 5])
      dir.multiplyScalar(0.55).add(new THREE.Vector3(rand() - 0.5, rand() - 0.35, rand() - 0.5).multiplyScalar(1.7)).normalize()
      q.setFromUnitVectors(UP, dir)
      roll.setFromAxisAngle(dir, rand() * Math.PI * 2)
      q.premultiply(roll)
      const size = 0.24 + rand() * 0.2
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
  }, [anchors, count])
  return <primitive object={mesh} />
}

export default function Tree({ detail, activeId, onStorySelect }: { detail: 'high' | 'low'; activeId: string; onStorySelect?: (id: string) => void }) {
  const tree = useMemo(() => generateTree({ seed: 11, detail }), [detail])

  const barkMat = useMemo(() => {
    const m = new THREE.MeshStandardMaterial({ color: '#4a3d31', roughness: 0.92, metalness: 0.04 })
    m.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, { uTime: U.uTime, uWind: U.uWind, uGlow: U.uGlow, uGold: U.uGold })
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>
          attribute float aFlex;
          attribute float aGlow;
          varying float vGlow;
          varying vec2 vUv2;
          varying vec3 vObjPos;
          ${WIND_GLSL}`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>
          vGlow = aGlow;
          vUv2 = uv;
          vObjPos = position;
          transformed = applyWind(transformed, aFlex);`)
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>
          uniform float uTime;
          uniform float uGlow;
          uniform vec3 uGold;
          varying float vGlow;
          varying vec2 vUv2;
          varying vec3 vObjPos;
          ${NOISE_GLSL}`)
        .replace('#include <color_fragment>', `#include <color_fragment>
          float ang = vUv2.x * 6.2831853;
          vec3 bq = vec3(cos(ang) * 1.6, sin(ang) * 1.6, vUv2.y * 0.9);
          float barkN = bfbm(bq * 2.0);
          diffuseColor.rgb *= mix(0.45, 1.3, barkN);`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
          float pulse = 0.55 + 0.45 * sin(uTime * 0.9 - vObjPos.y * 0.9);
          float fres = pow(1.0 - saturate(dot(normalize(normal), normalize(vViewPosition))), 2.5);
          totalEmissiveRadiance += uGold * fres * (0.1 + 0.4 * vGlow) * 0.25;`)
    }
    return m
  }, [])

  const tipsGeo = useMemo(() => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(tree.tips.positions, 3))
    g.setAttribute('aSize', new THREE.BufferAttribute(tree.tips.sizes, 1))
    g.setAttribute('aPhase', new THREE.BufferAttribute(tree.tips.phases, 1))
    return g
  }, [tree])

  const tipsMat = useMemo(() => new THREE.ShaderMaterial({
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
      <mesh geometry={tree.bark} material={barkMat} frustumCulled={false} />
      <Foliage anchors={tree.leaves} count={detail === 'high' ? 1700 : 850} />
      <points geometry={tipsGeo} material={tipsMat} frustumCulled={false} />
      <RootGrid detail={detail} />
      <BranchMarkers activeId={activeId} onSelect={onStorySelect} />
      <Meadow detail={detail} />
    </group>
  )
}

const NOISE_GLSL = /* glsl */ `
float bhash(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float bnoise(vec3 x){ vec3 i=floor(x); vec3 f=fract(x); f=f*f*(3.0-2.0*f); return mix(mix(mix(bhash(i),bhash(i+vec3(1,0,0)),f.x),mix(bhash(i+vec3(0,1,0)),bhash(i+vec3(1,1,0)),f.x),f.y),mix(mix(bhash(i+vec3(0,0,1)),bhash(i+vec3(1,0,1)),f.x),mix(bhash(i+vec3(0,1,1)),bhash(i+vec3(1,1,1)),f.x),f.y),f.z); }
float bfbm(vec3 p){ float v=0.0; float a=0.5; for(int i=0;i<3;i++){v+=a*bnoise(p);p*=2.03;a*=0.5;}return v;}
`
