import { weekStats } from '../lib/stats.js'
import { EXP_PER_QUEST, EXP_PER_WIN } from '../lib/quests.js'

export default function Stats({ entries, history }) {
  const s = weekStats(entries, history)

  return (
    <section className="stats">
      <h2>สัปดาห์นี้ <span className="count">{s.days[0].date} – {s.days[6].date}</span></h2>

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

      <h3>ตารางรายวัน</h3>
      <div className="table-wrap">
        <table className="stats-table">
          <thead>
            <tr>
              <th>วัน</th>
              <th>วันที่</th>
              <th>อารมณ์</th>
              <th>ความเครียด</th>
              <th>เควส</th>
              <th>ปราบบอส</th>
              <th>EXP</th>
            </tr>
          </thead>
          <tbody>
            {s.days.map((d) => (
              <tr key={d.key} className={d.future ? 'future' : ''}>
                <td>{d.label}</td>
                <td>{d.date}</td>
                {/* อารมณ์ทุกแบบของวันนั้น ไม่ซ้ำ */}
                <td>{d.future ? '-' : [...new Set(d.moods.map((m) => m.emotion))].join(', ') || '-'}</td>
                <td className="num">{d.stress ?? '-'}</td>
                <td className="num">{d.future ? '-' : d.quests}</td>
                <td className="num">{d.future ? '-' : d.won ? '🏆' : '✗'}</td>
                <td className="num">{d.future ? '-' : d.quests * EXP_PER_QUEST + (d.won ? EXP_PER_WIN : 0)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={2}>รวม</td>
              <td>{s.topEmotion ?? '-'}</td>
              <td className="num">{s.avgStress ?? '-'}</td>
              <td className="num">{s.quests}</td>
              <td className="num">{s.wins}</td>
              <td className="num">{s.exp}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  )
}
