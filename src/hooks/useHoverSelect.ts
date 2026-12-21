import { useState } from 'react'

const canHover = typeof window !== 'undefined' && window.matchMedia('(hover: hover)').matches

// Hover selects on mouse devices, tap/click/focus selects everywhere else.
// One item is always selected, so the detail panel never collapses and the layout never jumps.
export function useHoverSelect(initial = 0) {
  const [active, setActive] = useState(initial)
  const bind = (i: number) => ({
    onMouseEnter: () => {
      if (canHover) setActive(i)
    },
    onFocus: () => setActive(i),
    onClick: () => setActive(i),
  })
  return { active, bind }
}
