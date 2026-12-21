// Shared GLSL: the bark mesh and the glowing tips use the same function of position,
// so twigs and their glow buds always move together.
export const WIND_GLSL = /* glsl */ `
uniform float uTime;
uniform float uWind;
vec3 applyWind(vec3 p, float flex) {
  float h = clamp(p.y / 11.0, 0.0, 1.0);
  float w = h * h * flex * uWind;
  float t = uTime;
  vec3 d;
  d.x = sin(t * 0.7 + p.y * 0.35 + p.z * 0.2) * 0.35 + sin(t * 1.9 + p.x * 0.9 + p.y * 0.6) * 0.10;
  d.z = cos(t * 0.55 + p.y * 0.30 + p.x * 0.25) * 0.25 + sin(t * 2.3 + p.z * 0.8) * 0.08;
  d.y = sin(t * 1.3 + p.x * 0.7) * 0.05;
  return p + d * w;
}
`
