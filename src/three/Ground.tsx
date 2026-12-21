import { useMemo } from 'react'
import * as THREE from 'three'
import { U } from './uniforms'

export default function Ground() {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { uTime: U.uTime, uGlow: U.uGlow, uGold: U.uGold, uRoot: U.uRoot },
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
          uniform float uRoot;
          varying vec2 vP;
          void main() {
            float r = length(vP);
            float fade = (1.0 - smoothstep(7.0, 30.0, r)) * (1.0 - uRoot * 0.94);
            vec3 col = mix(vec3(0.43, 0.52, 0.27), vec3(0.66, 0.73, 0.46), smoothstep(0.0, 22.0, r));
            col = mix(col, vec3(0.35, 0.27, 0.18), exp(-r * r / 5.0) * 0.55); // bare earth round the trunk
            gl_FragColor = vec4(col, fade * 0.96);
          }`,
      }),
    [],
  )
  return (
    <mesh rotation-x={-Math.PI / 2} material={mat} renderOrder={0}>
      <circleGeometry args={[60, 96]} />
    </mesh>
  )
}
