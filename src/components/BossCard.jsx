import { getTodayBoss } from '../lib/bosses.js'

export default function BossCard({ entries }) {
  const boss = getTodayBoss(entries)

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
    <section className="boss-card" style={{ '--boss-color': boss.color }}>
      <p className="boss-label">บอสวันนี้ · {boss.emotion}</p>
      <div className="boss-main">
        <span className="boss-icon" aria-hidden="true">{boss.icon}</span>
        <div>
          <h2 className="boss-name">{boss.name}</h2>
          <p className="boss-desc">{boss.desc}</p>
        </div>
      </div>
      <div className="hp">
        <div className="hp-bar"><div className="hp-fill" style={{ width: '100%' }} /></div>
        <span className="hp-num">HP {boss.maxHp}/{boss.maxHp}</span>
      </div>
    </section>
  )
}
