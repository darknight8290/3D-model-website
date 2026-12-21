export type V3 = [number, number, number]

export interface Chapter {
  id: string
  short: string
  kicker: string
  title: string
  body: string
  scan: string
  color: string
  readouts: { label: string; value: string }[]
  humidity: number
  temp: number
  // 3D: where the glowing marker sits and where the camera goes for this chapter
  position: V3
  rotation: number
  cam: { pos: V3; look: V3 }
  glow: number
  root: number // 0 = ground opaque, 1 = ground see-through (underground chapters)
}

// Seven systems, told as a descent: crown -> trunk -> soil -> roots -> network.
export const CHAPTERS: Chapter[] = [
  {
    id: 'solar',
    short: 'Solar',
    kicker: 'System 01 · Solar panel network',
    title: 'Light harvesters',
    body:
      'Every leaf is a self-assembled solar cell. Millions of them tilt, shade and re-aim through the day, turning sunlight, water and air into sugar with no factory and no wiring.',
    scan: 'Spectral scan',
    color: '#8a6d1f',
    readouts: [
      { label: 'Leaf area', value: '3–7 m² per m² of ground' },
      { label: 'Fuel', value: 'Light + CO₂ + water' },
    ],
    humidity: 48,
    temp: 31,
    position: [1.08, 8.58, 1.87],
    rotation: -0.12,
    cam: { pos: [0.43, 9.03, 9.4], look: [-0.52, 8.48, 1.67] },
    glow: 1.3,
    root: 0,
  },
  {
    id: 'rain',
    short: 'Rain',
    kicker: 'System 02 · Atmospheric rain catalysts',
    title: 'Weather makers',
    body:
      'A large tree can release hundreds of litres of water vapour a day, along with particles that help droplets form. Forests do not only wait for rain. They help call it in.',
    scan: 'Chemical scan',
    color: '#3f6f7a',
    readouts: [
      { label: 'Transpiration', value: 'Hundreds of litres / day' },
      { label: 'Output', value: 'Vapour + cloud seeds' },
    ],
    humidity: 82,
    temp: 24,
    position: [3.59, 8.25, 1.35],
    rotation: 0.34,
    cam: { pos: [3.3, 8.85, 9.0], look: [2.0, 8.2, 1.3] },
    glow: 1.2,
    root: 0,
  },
  {
    id: 'climate',
    short: 'Climate',
    kicker: 'System 03 · Climate control nodes',
    title: 'Living thermostat',
    body:
      'Shade blocks the heat. Evaporation carries it away. Under a dense canopy the air can run several degrees cooler than open ground, with zero energy bill and no refrigerant.',
    scan: 'Thermal scan',
    color: '#4d7a56',
    readouts: [
      { label: 'Canopy shade', value: 'Up to 5–10 °C cooler' },
      { label: 'Method', value: 'Shade + evaporation' },
    ],
    humidity: 61,
    temp: 27,
    position: [4.41, 5.49, 1.14],
    rotation: -0.28,
    cam: { pos: [3.85, 6.0, 9.0], look: [2.9, 5.45, 1.15] },
    glow: 1.25,
    root: 0,
  },
  {
    id: 'vascular',
    short: 'Vascular',
    kicker: 'System 04 · Vascular data network',
    title: 'Two-way pipelines',
    body:
      'Inside the trunk, xylem lifts water without a pump while phloem carries sugars and chemical signals back down. It is plumbing, logistics and messaging in one living cable.',
    scan: 'Topology analysis',
    color: '#8a5a6e',
    readouts: [
      { label: 'Xylem', value: 'Lifts water 100 m+' },
      { label: 'Phloem', value: 'Sugar + signals' },
    ],
    humidity: 66,
    temp: 26,
    position: [-3.4, 6.44, 1.71],
    rotation: -0.42,
    cam: { pos: [-4.05, 6.9, 9.2], look: [-5.0, 6.35, 1.55] },
    glow: 1.15,
    root: 0,
  },
  {
    id: 'soil',
    short: 'Soil',
    kicker: 'System 05 · Soil defense system',
    title: 'Ground shield',
    body:
      'Canopy slows the rain. Roots lock the earth in place. Together they keep topsoil from washing away and turn a storm into slow, stored water instead of a flood.',
    scan: 'Surface scan',
    color: '#7a5a35',
    readouts: [
      { label: 'Canopy', value: 'Slows falling rain' },
      { label: 'Roots', value: 'Bind and hold soil' },
    ],
    humidity: 74,
    temp: 22,
    position: [-1.5, 1.6, 2.1],
    rotation: 0.3,
    cam: { pos: [-2.2, 2.3, 9.6], look: [-3.1, 1.5, 1.9] },
    glow: 1.15,
    root: 0.35,
  },
  {
    id: 'roots',
    short: 'Sensors',
    kicker: 'System 06 · Intelligent root sensors',
    title: 'Feeling the dark',
    body:
      'Every root tip is a sensor. It reads moisture, gravity, nutrients and neighbours, then steers toward what it needs. Thousands of tiny decisions, made with no brain at all.',
    scan: 'X-ray visualization',
    color: '#6b6430',
    readouts: [
      { label: 'Senses', value: 'Water · gravity · nutrients' },
      { label: 'Decision', value: 'Made at every tip' },
    ],
    humidity: 88,
    temp: 19,
    position: [-2.2, -2.6, 1.6],
    rotation: -0.2,
    cam: { pos: [-2.85, -2.1, 9.0], look: [-3.8, -2.7, 1.4] },
    glow: 1.3,
    root: 1,
  },
  {
    id: 'grid',
    short: 'Grid',
    kicker: 'System 07 · Underground resource grid',
    title: 'The wood wide web',
    body:
      'Fungal threads wrap around roots and link tree to tree, trading water, sugar and minerals. Most land plants partner with these fungi, so a forest works less like a crowd and more like a network.',
    scan: 'Network mapping',
    color: '#2f7a66',
    readouts: [
      { label: 'Partners', value: '≈ 80–90% of land plants' },
      { label: 'Traffic', value: 'Water · sugar · minerals' },
    ],
    humidity: 90,
    temp: 18,
    position: [3.2, -4.0, 1.0],
    rotation: 0.25,
    cam: { pos: [2.4, -2.2, 12.5], look: [1.0, -4.2, 0.5] },
    glow: 1.4,
    root: 1,
  },
]

export const TOTAL = CHAPTERS.length
export const pad = (n: number) => String(n).padStart(2, '0')
