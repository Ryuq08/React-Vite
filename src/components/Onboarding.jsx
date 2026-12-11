import { useState } from 'react'
import HeroSprite from './HeroSprite.jsx'
import { CLASSES, GENDERS, NAME_MAX, heroClassName } from '../lib/heroes.js'

// เข้าแอปครั้งแรก: เลือกเพศ + คลาส + ตั้งชื่อ (ฮีโร่เปลี่ยนทีหลังไม่ได้ ชื่อแก้ได้ในโปรไฟล์)
export default function Onboarding({ defaultName = '', onDone }) {
  const [name, setName] = useState(defaultName)
  const [hero, setHero] = useState({ cls: 'swordsman', gender: 'm' })

  function submit(e) {
    e.preventDefault()
    if (!name.trim()) return
    window.scrollTo(0, 0) // หน้าเลือกฮีโร่ยาว เข้าแอปแล้วเริ่มจากบนสุด
    onDone({ name: name.trim(), hero })
  }

  return (
    <main className="auth onboarding">
      <div className="auth-brand">
        <h1>เลือกฮีโร่</h1>
        <p className="sub">เลือกเพศและคลาส แล้วตั้งชื่อ ฮีโร่เปลี่ยนทีหลังไม่ได้นะ</p>
      </div>
      <form className="auth-card creator" onSubmit={submit}>
        <div className="creator-stage">
          <HeroSprite hero={hero} className="hero hero-big" />
          <strong>{heroClassName(hero)}</strong>
        </div>
        <div className="creator-row" role="group" aria-label="เพศ">
          <span>เพศ</span>
          <div className="creator-options">
            {GENDERS.map((g) => (
              <button type="button" key={g.id} className="chip" aria-pressed={hero.gender === g.id}
                onClick={() => setHero({ ...hero, gender: g.id })}>
                {g.name}
              </button>
            ))}
          </div>
        </div>
        <div className="creator-row" role="group" aria-label="คลาส">
          <span>คลาส</span>
          <div className="creator-options classes">
            {CLASSES.map((c) => (
              <button type="button" key={c.id} className="option" aria-pressed={hero.cls === c.id}
                onClick={() => setHero({ ...hero, cls: c.id })}>
                <HeroSprite hero={{ ...hero, cls: c.id }} className="hero hero-option" />
                {c.name}
              </button>
            ))}
          </div>
        </div>
        <label className="creator-name">
          ชื่อผู้กล้า
          <input value={name} onChange={(e) => setName(e.target.value)} required maxLength={NAME_MAX} autoComplete="nickname" />
        </label>
        <button type="submit" disabled={!name.trim()}>เริ่มผจญภัย!</button>
      </form>
    </main>
  )
}
