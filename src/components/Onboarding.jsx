import { useState } from 'react'
import CharacterCreator from './CharacterCreator.jsx'
import { DEFAULT_AVATAR } from '../lib/avatar.js'

// เข้าแอปครั้งแรก: ตั้งชื่อ + สร้างตัวละครก่อนเริ่มเล่น
export default function Onboarding({ defaultName = '', onDone }) {
  const [name, setName] = useState(defaultName)
  const [avatar, setAvatar] = useState(DEFAULT_AVATAR)

  function submit(e) {
    e.preventDefault()
    if (!name.trim()) return
    window.scrollTo(0, 0) // หน้าสร้างตัวละครยาว เข้าแอปแล้วเริ่มจากบนสุด
    onDone({ name: name.trim(), avatar })
  }

  return (
    <main className="auth onboarding">
      <div className="auth-brand">
        <h1>สร้างตัวละคร</h1>
        <p className="sub">ตั้งชื่อและแต่งตัวผู้กล้าของคุณ เปลี่ยนทีหลังได้ในหน้าโปรไฟล์</p>
      </div>
      <form className="auth-card" onSubmit={submit}>
        <CharacterCreator avatar={avatar} onChange={setAvatar} name={name} onName={setName} startOpen />
        <button type="submit" disabled={!name.trim()}>เริ่มผจญภัย!</button>
      </form>
    </main>
  )
}
