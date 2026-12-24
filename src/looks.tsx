import { useState } from 'react'
import './looks.css'

const LOOKS = [['autumn', 'Autumn', '#ffc45c'], ['forest', 'Forest', '#5f8a45'], ['night', 'Midnight', '#3d6396'], ['paper', 'Parchment', '#f3e4c0'], ['glass', 'Moss glass', '#b9d07a'], ['dusk', 'Dusk', '#c8653f']]
const read = () => { try { return localStorage.getItem('look') || 'autumn' } catch { return 'autumn' } }
document.documentElement.dataset.look = read()
// remember where the last tap was, so pages can open from that point
addEventListener('pointerdown', (e) => { const s = document.documentElement.style; s.setProperty('--px', e.clientX + 'px'); s.setProperty('--py', e.clientY + 'px') })

export default function LookSwitch() {
  const [look, setLook] = useState(read)
  const pick = (id: string) => { setLook(id); document.documentElement.dataset.look = id; try { localStorage.setItem('look', id) } catch { /* private mode */ } }
  return (
    <div className="looks" role="group" aria-label="Card design">
      {LOOKS.map(([id, name, c]) => (
        <button key={id} type="button" aria-pressed={look === id} onClick={() => pick(id)}><i style={{ background: c }} />{name}</button>
      ))}
    </div>
  )
}
