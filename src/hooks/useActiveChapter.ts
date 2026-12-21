import { useEffect, useState } from 'react'
import { CHAPTERS } from '../data/chapters'

export const SECTION_IDS = ['top', ...CHAPTERS.map((c) => c.id), 'contact']

// Which section is crossing the middle of the viewport. Drives the HUD, the dot rail and the story leaf.
export function useActiveChapter() {
  const [activeId, setActiveId] = useState('top')
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActiveId(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' },
    )
    SECTION_IDS.forEach((id) => {
      const el = document.getElementById(id)
      if (el) io.observe(el)
    })
    return () => io.disconnect()
  }, [])
  return activeId
}
