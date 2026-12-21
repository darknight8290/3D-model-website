import { Color } from 'three'

// One set of uniforms shared by the bark, the glow points, the fireflies, the ground and the roots,
// so a single write per frame drives the whole scene.
export const U = {
  uTime: { value: 0 },
  uWind: { value: 1 },
  uGlow: { value: 1 },
  uRoot: { value: 0 }, // 0 = ground opaque, 1 = ground see-through and the root grid visible
  uPixel: { value: 1 },
  uGold: { value: new Color('#7f9a4a') },
  uHot: { value: new Color('#b8892f') },
  uTeal: { value: new Color('#2f7a66') },
}
