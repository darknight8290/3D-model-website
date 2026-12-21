import { Color } from 'three'

// One set of uniforms shared by the bark, the glow points, the fireflies and the ground,
// so a single write per frame drives the whole scene.
export const U = {
  uTime: { value: 0 },
  uWind: { value: 1 },
  uGlow: { value: 1 },
  uPixel: { value: 1 },
  uGold: { value: new Color('#d9b26f') },
  uHot: { value: new Color('#ffd58a') },
}
