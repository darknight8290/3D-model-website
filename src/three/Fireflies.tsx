import { useMemo } from 'react'
import * as THREE from 'three'
import { U } from './uniforms'

export default function Fireflies({ count }: { count: number }) {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry()
    const seed = new Float32Array(count * 4)
    for (let i = 0; i < seed.length; i++) seed[i] = Math.random()
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3))
    g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 4))
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 7, 0), 30)
    return g
  }, [count])

  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { uTime: U.uTime, uGlow: U.uGlow, uPixel: U.uPixel, uColor: U.uGold },
        vertexShader: /* glsl */ `
          uniform float uTime;
          uniform float uPixel;
          attribute vec4 aSeed;
          varying float vA;
          void main() {
            vec3 box = vec3(20.0, 15.0, 20.0);
            float rise = fract(aSeed.w + uTime * 0.012 * (0.5 + aSeed.x));
            vec3 p = vec3(
              (aSeed.x - 0.5) * box.x + sin(uTime * 0.3 + aSeed.w * 20.0) * 1.2,
              rise * box.y,
              (aSeed.z - 0.5) * box.z + cos(uTime * 0.27 + aSeed.w * 13.0) * 1.2
            );
            vec4 mv = modelViewMatrix * vec4(p, 1.0);
            gl_Position = projectionMatrix * mv;
            float flick = 0.5 + 0.5 * sin(uTime * (1.0 + aSeed.y * 2.0) + aSeed.w * 40.0);
            vA = smoothstep(0.0, 0.15, rise) * (1.0 - smoothstep(0.8, 1.0, rise)) * (0.3 + 0.7 * flick);
            gl_PointSize = (0.6 + aSeed.y * 1.2) * uPixel * (90.0 / -mv.z);
          }`,
        fragmentShader: /* glsl */ `
          uniform vec3 uColor;
          uniform float uGlow;
          varying float vA;
          void main() {
            float d = length(gl_PointCoord - 0.5);
            float a = 1.0 - smoothstep(0.0, 0.5, d);
            a *= a;
            gl_FragColor = vec4(uColor * 1.5, a * vA * uGlow);
          }`,
      }),
    [],
  )

  return <points geometry={geo} material={mat} frustumCulled={false} />
}
