// Day or night. `day` eases from 0 (night) to 1 (day) so the scene can animate between them.
const saved = (() => { try { return localStorage.getItem('time') === 'day' } catch { return false } })()

export const SEASONS = ['classic', 'spring', 'monsoon', 'autumn', 'winter'] as const
export type Season = (typeof SEASONS)[number]

export const theme = { season: 'classic' as Season, day: saved ? 1 : 0, target: saved ? 1 : 0, rain: false }
document.documentElement.dataset.time = saved ? 'day' : 'night'

export function setDay(on: boolean) {
  theme.target = on ? 1 : 0
  document.documentElement.dataset.time = on ? 'day' : 'night'
  try { localStorage.setItem('time', on ? 'day' : 'night') } catch { /* ignore */ }
}
