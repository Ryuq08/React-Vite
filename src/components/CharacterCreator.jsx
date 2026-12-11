import { useState } from 'react'
import Avatar from './Avatar.jsx'
import { HAIRS, FACES, OUTFITS, SKINS, HAIR_COLORS, OUTFIT_COLORS, DEFAULT_AVATAR, randomAvatar } from '../lib/avatar.js'

const SHAPES = [
  { key: 'hair', label: 'ทรงผม', list: HAIRS },
  { key: 'face', label: 'หน้า', list: FACES },
  { key: 'outfit', label: 'ชุด', list: OUTFITS },
]
const COLORS = [
  { key: 'skin', label: 'สีผิว', list: SKINS },
  { key: 'hairColor', label: 'สีผม', list: HAIR_COLORS },
  { key: 'outfitColor', label: 'สีชุด', list: OUTFIT_COLORS },
]

// แต่งตัวละคร: กดแล้วเปลี่ยนทันที (เซฟขึ้นคลาวด์พร้อมข้อมูลผู้เล่น)
export default function CharacterCreator({ avatar, onChange }) {
  const a = { ...DEFAULT_AVATAR, ...avatar }
  const set = (key, value) => onChange({ ...a, [key]: value })
  const [editing, setEditing] = useState(!avatar) // ผู้เล่นใหม่ เปิดหน้าแต่งตัวให้เลย

  return (
    <div className="creator">
      <div className="creator-stage">
        <Avatar avatar={a} size={128} className="avatar avatar-big" />
        <div className="creator-actions">
          <button className="chip" aria-expanded={editing} onClick={() => setEditing(!editing)}>
            {editing ? '✓ เสร็จแล้ว' : '✏️ แต่งตัว'}
          </button>
          <button className="chip" onClick={() => onChange(randomAvatar())}>🎲 สุ่ม</button>
        </div>
      </div>
      {editing && SHAPES.map(({ key, label, list }) => (
        <div key={key} className="creator-row" role="group" aria-label={label}>
          <span>{label}</span>
          <div className="creator-options shapes">
            {list.map((o) => (
              <button key={o.id} className="option" aria-pressed={a[key] === o.id} onClick={() => set(key, o.id)}>
                <Avatar avatar={{ ...a, [key]: o.id }} size={44} />
                {o.name}
              </button>
            ))}
          </div>
        </div>
      ))}
      {editing && COLORS.map(({ key, label, list }) => (
        <div key={key} className="creator-row" role="group" aria-label={label}>
          <span>{label}</span>
          <div className="creator-options">
            {list.map(([c], i) => (
              <button
                key={c}
                className="theme-dot"
                style={{ '--swatch': c }}
                aria-label={`${label} ${i + 1}`}
                aria-pressed={a[key] === i}
                onClick={() => set(key, i)}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
