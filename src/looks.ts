import './looks.css'

// remember where the last tap was, so pages can open from that point
addEventListener('pointerdown', (e) => { const s = document.documentElement.style; s.setProperty('--px', e.clientX + 'px'); s.setProperty('--py', e.clientY + 'px') })
