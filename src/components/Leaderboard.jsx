import { useEffect, useState } from 'react'
import HeroSprite from './HeroSprite.jsx'
import { fetchLeaderboard } from '../lib/supabase.js'
import { rank, TOP } from '../lib/leaderboard.js'
import { isHero } from '../lib/heroes.js'

const FALLBACK_HERO = { cls: 'swordsman', gender: 'm' } // เซฟที่ยังไม่เลือกฮีโร่
const hero = (h) => (isHero(h) ? h : FALLBACK_HERO)
const MODES = [{ id: 'week', label: 'สัปดาห์นี้', unit: 'แต้ม' }, { id: 'all', label: 'ตลอดกาล (EXP)', unit: 'EXP' }]

// cloud = ล็อกอินอยู่ (โหมดเล่นในเครื่องไม่มีอันดับ), hidden = ผู้เล่นซ่อนชื่อจากอันดับ
export default function Leaderboard({ cloud, hidden }) {
  const [mode, setMode] = useState('week')
  const [rows, setRows] = useState(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    if (!cloud) return
    fetchLeaderboard().then(setRows).catch(() => setError(true))
  }, [cloud])

  if (!cloud) return <section className="leaderboard"><h2>🏆 อันดับ</h2><p className="sub">ล็อกอินเพื่อดูอันดับ</p></section>

  const { unit } = MODES.find((m) => m.id === mode)
  const ranked = rows ? rank(rows, mode) : []
  const top = ranked.slice(0, TOP)
  const me = ranked.find((r) => r.me)

  return (
    <section className="leaderboard">
      <h2>🏆 อันดับ</h2>
      <div className="quest-cats" role="tablist">
        {MODES.map((m) => (
          <button key={m.id} role="tab" aria-selected={mode === m.id} onClick={() => setMode(m.id)}>{m.label}</button>
        ))}
      </div>
      {error && <p className="sub">โหลดอันดับไม่สำเร็จ ลองใหม่อีกครั้ง</p>}
      {!rows && !error && <p className="sub">กำลังโหลด...</p>}
      {rows && (
        <>
          <div className="podium">
            {[top[1], top[0], top[2]].map((r, i) => r && (
              <div key={i} className={r.me ? 'podium-spot me' : 'podium-spot'}>
                <HeroSprite hero={hero(r.hero)} className="hero podium-hero" />
                <b>{r.name}</b>
                <span>{r.score} {unit}</span>
                <div className={`podium-step step-${[2, 1, 3][i]}`}>{r.rank}</div>
              </div>
            ))}
          </div>
          <ol className="lb-list">
            {top.slice(3).map((r, i) => <Row key={i} r={r} />)}
            {me && me.rank > TOP && !hidden && <><li className="lb-gap" aria-hidden="true">⋮</li><Row r={me} /></>}
          </ol>
          {hidden && <p className="sub">คุณซ่อนชื่อจากอันดับอยู่ (เปลี่ยนได้ที่หน้าโปรไฟล์)</p>}
          <p className="sub">* แต้มสัปดาห์ = เควส 10 + ชนะบอส 50 (บอสดุ 100) · รีเซ็ตทุกวันจันทร์</p>
        </>
      )}
    </section>
  )
}

function Row({ r }) {
  return (
    <li className={r.me ? 'lb-row me' : 'lb-row'}>
      <span className="lb-rank">{r.rank}</span>
      <HeroSprite hero={hero(r.hero)} className="hero lb-hero" />
      <span className="lb-name">{r.name}{r.me && ' (คุณ)'} · LV {r.level}</span>
      <span className="lb-score">{r.score}</span>
    </li>
  )
}
