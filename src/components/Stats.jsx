import { weekStats } from '../lib/stats.js'

export default function Stats({ entries, history }) {
  const s = weekStats(entries, history)

  return (
    <section className="stats">
      <h2>7 วันล่าสุด</h2>

      <div className="stat-cards">
        <div className="stat-card">
          <span className="stat-num">{s.avgStress ?? '-'}</span>
          <span className="stat-label">ความเครียดเฉลี่ย</span>
        </div>
        <div className="stat-card">
          <span className="stat-num">{s.topEmotion ?? '-'}</span>
          <span className="stat-label">อารมณ์บ่อยสุด{s.topCount > 0 && ` (${s.topCount} ครั้ง)`}</span>
        </div>
        <div className="stat-card">
          <span className="stat-num">{s.wins}</span>
          <span className="stat-label">บอสที่ปราบ</span>
        </div>
        <div className="stat-card">
          <span className="stat-num">{s.quests}</span>
          <span className="stat-label">เควสที่ทำ</span>
        </div>
        <div className="stat-card">
          <span className="stat-num">+{s.exp}</span>
          <span className="stat-label">EXP</span>
        </div>
      </div>

      <h3>ความเครียดรายวัน</h3>
      <div className="chart" role="img" aria-label="กราฟความเครียด 7 วันล่าสุด">
        {s.days.map((d) => (
          <div key={d.key} className="chart-col">
            <span className="chart-val">{d.stress ?? ''}</span>
            <div className="chart-track">
              {/* --h = ความสูงแท่ง, ยิ่งเครียดยิ่งสีแดง */}
              <div className="chart-bar" style={{ '--h': `${d.stress ?? 0}%` }} />
            </div>
            <span className="chart-label">{d.label}</span>
            <span className="chart-mark">{d.won ? '🏆' : ''}</span>
          </div>
        ))}
      </div>
      <p className="chart-note">ช่องว่าง = วันที่ไม่ได้เขียนบันทึก · 🏆 = ปราบบอสวันนั้น</p>
    </section>
  )
}
