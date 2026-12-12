import { useEffect, useState } from 'react'
import BossSprite from './BossSprite.jsx'
import { EXP_PER_ELITE_WIN } from '../lib/quests.js'
// boss มาจาก App (คำนวณตามเลเวลแล้ว), defeated = ปราบแล้ววันนี้, onFight = กดปุ่มสู้
// เวลาที่เหลือถึงเที่ยงคืน (บอส/เควสรีเซ็ตตามวันที่ในเครื่อง) อัปเดตทุกวินาที
function ResetTimer() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(t)
  }, [])
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
  const left = Math.max(0, Math.floor((midnight - now) / 1000))
  const pad = (n) => String(n).padStart(2, '0')
  const text = `${Math.floor(left / 3600)}:${pad(Math.floor(left / 60) % 60)}:${pad(left % 60)}`
  return (
    <div className="reset-timer">
      <span>⏳ บอสรีเซ็ตใน <b>{text}</b> (เที่ยงคืน)</span>
      <div className="reset-bar"><div style={{ width: `${(1 - left / 86400) * 100}%` }} /></div>
    </div>
  )
}

export default function BossCard({ boss, defeated, onFight }) {
  if (!boss) {
    return (
      <section className="boss-card boss-empty">
        <p className="boss-label">บอสวันนี้</p>
        <p>ยังไม่ปรากฏ... เขียนบันทึกแล้วบอสจะโผล่มา</p>
      </section>
    )
  }

  if (boss.rest) {
    return (
      <section className="boss-card boss-rest">
        <p className="boss-label">วันพัก ✨</p>
        <p>วันนี้รู้สึก{boss.emotion} ไม่มีบอสมากวน พักให้เต็มที่</p>
      </section>
    )
  }

  // --boss-color = ตัวแปร CSS ให้แต่ละบอสมีสีของตัวเอง
  return (
    <section className={defeated ? 'boss-card defeated' : 'boss-card'} style={{ '--boss-color': boss.color }}>
      <p className="boss-label">
        บอสวันนี้ · {boss.emotion} · <span className="rank">{boss.rank.name}</span>
        {boss.elite && <span className="elite-badge">ดุ</span>}
        {boss.streak > 1 && <span className="streak"> · ติดกัน {boss.streak} วัน 📈</span>}
      </p>
      <div className="boss-main">
        <BossSprite boss={boss} className="boss-icon" />
        <div>
          <h2 className="boss-name">{boss.name}</h2>
          <p className="boss-desc">{boss.desc}</p>
        </div>
      </div>
      <div className="hp">
        <div className="hp-bar"><div className="hp-fill" style={{ width: defeated ? '0%' : '100%' }} /></div>
        <span className="hp-num">HP {defeated ? 0 : boss.maxHp}/{boss.maxHp} · ATK {boss.atk}</span>
      </div>
      {defeated ? (
        <p className="boss-defeated">ปราบแล้ววันนี้ 🏆 พรุ่งนี้มาเจอกันใหม่</p>
      ) : (
        <>
          {boss.elite && <p className="elite-hint">วันนี้บอสดุ! เลือดหนาตีแรง ชนะได้ +{EXP_PER_ELITE_WIN} EXP</p>}
          <button className="fight" onClick={onFight}>สู้! <img className="ui-icon" src="/ui/sword.png" alt="" /></button>
        </>
      )}
      <ResetTimer />
    </section>
  )
}
