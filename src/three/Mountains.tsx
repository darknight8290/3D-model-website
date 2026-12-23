import { useMemo } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { theme } from '../theme'

const hash = (x: number, z: number) => { const v = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return v - Math.floor(v) }
function noise(x: number, z: number) {
  const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j
  const a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v)
  return THREE.MathUtils.lerp(
    THREE.MathUtils.lerp(hash(i, j), hash(i + 1, j), a),
    THREE.MathUtils.lerp(hash(i, j + 1), hash(i + 1, j + 1), a), b)
}
// sharp crests: folded noise, several sizes on top of each other
function ridged(x: number, z: number) {
  let sum = 0, amp = 0.55
  for (let o = 0; o < 4; o++) {
    const n = 1 - Math.abs(noise(x, z) * 2 - 1)
    sum += n * n * amp
    amp *= 0.5; x = x * 2.1 + 17; z = z * 2.1 + 5
  }
  return sum
}

function range(inner: number, outer: number, height: number, scale: number, trees: number) {
  const g = new THREE.RingGeometry(inner, outer, 512, 18).rotateX(-Math.PI / 2)
  const p = g.getAttribute('position')
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i)
    const env = Math.pow(Math.max(0, Math.sin(Math.PI * (Math.hypot(x, z) - inner) / (outer - inner))), 0.8)
    const peak = 0.12 + Math.pow(ridged(x / scale, z / scale), 1.7) * 1.15
    p.setY(i, -1 + env * (height * peak + trees * noise(x * 1.6, z * 1.6)))
  }
  g.computeVertexNormals()
  return g
}

const vertex = /* glsl */ `
  varying vec3 vP; varying vec3 vN;
  void main() {
    vP = position; vN = normal;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }`

const fragment = /* glsl */ `
  uniform float uDay, uHeight, uSnow, uHaze;
  uniform vec3 uSky;
  varying vec3 vP; varying vec3 vN;
  float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float n(vec2 p) {
    vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.0), f.x), f.y);
  }
  void main() {
    vec3 N = normalize(vN); if (N.y < 0.0) N = -N;
    float grain = n(vP.xz * 0.9 + vP.y * 0.6) * 0.65 + n(vP.xz * 2.7 + vP.y * 2.0) * 0.35;
    float light = clamp(dot(N, normalize(vec3(-0.7, 0.55, 0.35))) + (grain - 0.5) * 0.5, 0.0, 1.0);
    float high = clamp(vP.y / uHeight, 0.0, 1.0);
    float snow = uSnow * smoothstep(0.42, 0.62, high + (grain - 0.5) * 0.45) * smoothstep(0.35, 0.75, N.y + grain * 0.25);

    // day: slate-blue rock with warm sunlit faces; night: deep navy with moonlit edges
    vec3 rockDay = mix(vec3(0.045, 0.065, 0.11), vec3(0.23, 0.17, 0.14), light);
    vec3 snowDay = mix(vec3(0.19, 0.27, 0.43), vec3(0.62, 0.55, 0.47), light);
    vec3 rockNight = mix(vec3(0.004, 0.006, 0.012), vec3(0.018, 0.026, 0.045), light);
    vec3 snowNight = mix(vec3(0.025, 0.04, 0.075), vec3(0.17, 0.21, 0.29), light);
    vec3 col = mix(mix(rockNight, snowNight, snow), mix(rockDay, snowDay, snow), uDay);
    col *= 0.82 + grain * 0.36;

    // distance and valley haze blend the range into the sky
    float haze = clamp(uHaze + (1.0 - smoothstep(0.0, 0.45, high)) * 0.35, 0.0, 0.9);
    gl_FragColor = vec4(mix(col, uSky, haze), 1.0);
    #include <colorspace_fragment>
  }`

export default function Mountains({ sky }: { sky: THREE.Color }) {
  const layers = useMemo(() => [
    // inner, outer, height, feature size, treeline, snow, haze
    [46, 60, 4, 9, 1.1, 0, 0.08],
    [58, 80, 10, 13, 0.2, 0.55, 0.2],
    [76, 104, 18, 17, 0, 1, 0.36],
  ].map(([inner, outer, height, scale, trees, snow, haze]) => ({
    geometry: range(inner, outer, height, scale, trees),
    material: new THREE.ShaderMaterial({
      vertexShader: vertex, fragmentShader: fragment, side: THREE.DoubleSide,
      uniforms: { uDay: { value: 0 }, uHeight: { value: height }, uSnow: { value: snow }, uHaze: { value: haze }, uSky: { value: sky } },
    }),
  })), [sky])
  useFrame(() => { layers.forEach((l) => { l.material.uniforms.uDay.value = theme.day }) })
  return <>{layers.map((l, i) => <mesh key={i} geometry={l.geometry} material={l.material} />)}</>
}
