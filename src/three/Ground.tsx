import { useMemo } from 'react'
import * as THREE from 'three'
import { U } from './uniforms'

export default function Ground() {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { uTime: U.uTime, uGlow: U.uGlow, uGold: U.uGold },
        vertexShader: /* glsl */ `
          varying vec2 vP;
          void main() {
            vP = position.xy;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }`,
        fragmentShader: /* glsl */ `
          uniform float uTime;
          uniform float uGlow;
          uniform vec3 uGold;
          varying vec2 vP;
          void main() {
            float r = length(vP);
            float pool = exp(-r * r / 14.0) * 0.32;
            float wave = pow(0.5 + 0.5 * sin(r * 1.3 - uTime * 0.8), 10.0) * exp(-r * 0.11) * 0.22;
            float fade = 1.0 - smoothstep(18.0, 55.0, r);
            vec3 col = vec3(0.028, 0.026, 0.03) + uGold * (pool + wave) * uGlow;
            gl_FragColor = vec4(col, fade);
          }`,
      }),
    [],
  )
  return (
    <mesh rotation-x={-Math.PI / 2} material={mat}>
      <circleGeometry args={[60, 96]} />
    </mesh>
  )
}
