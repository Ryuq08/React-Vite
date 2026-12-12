import { useState } from 'react'
import { BOSSES } from '../lib/bosses.js'
import { EXP_PER_LEVEL, MAX_LEVEL } from '../lib/quests.js'

// แผงทดสอบของแอดมิน: เลือกบอส/ความยากเอง และแก้เลเวล/EXP ของตัวเอง (กระทบเฉพาะเซฟตัวเอง)
export default function AdminPanel({ player, setPlayer, level, onResetToday }) {
  const cur = player.adminBoss
  const [form, setForm] = useState({ name: cur?.name ?? BOSSES['เครียด'][0].name, stress: cur?.stress ?? 50, streak: cur?.streak ?? 1, elite: !!cur?.elite })
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.type === 'number' || e.target.type === 'range' ? Number(e.target.value) : e.target.value }))
  const setExp = (exp) => setPlayer((p) => ({ ...p, exp: Math.max(0, Math.round(exp) || 0) }))
  const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n || lo))

  return (
    <details className="admin-panel">
      <summary>🛠 แผงแอดมิน</summary>

      <fieldset>
        <legend>บอสวันนี้ {cur ? `(ใช้อยู่: ${cur.name})` : '(ตามบันทึก)'}</legend>
        <label>บอส
          <select value={form.name} onChange={set('name')}>
            {Object.entries(BOSSES).map(([emotion, list]) => (
              <optgroup key={emotion} label={emotion}>
                {list.map((b) => <option key={b.name} value={b.name}>{b.name}</option>)}
              </optgroup>
            ))}
          </select>
        </label>
        <label>ความเครียด (เลือดบอส) {form.stress}
          <input type="range" min="0" max="100" value={form.stress} onChange={set('stress')} />
        </label>
        <label>อารมณ์เดิมติดกัน (วัน) — ยิ่งนาน บอสยิ่งอึด +15%/วัน
          <input type="number" min="1" max="30" value={form.streak} onChange={set('streak')} />
        </label>
        <label className="row"><input type="checkbox" checked={form.elite} onChange={set('elite')} /> บอสดุ (เลือด x1.3, ตี x1.2)</label>
        <div className="admin-actions">
          <button onClick={() => setPlayer((p) => ({ ...p, adminBoss: { ...form, streak: clamp(form.streak, 1, 30) } }))}>ใช้บอสนี้</button>
          {cur && <button onClick={() => setPlayer(({ adminBoss: _b, ...p }) => p)}>กลับไปใช้บอสตามบันทึก</button>}
        </div>
      </fieldset>

      <fieldset>
        <legend>เลเวล / EXP (ตอนนี้ LV {level}, EXP {player.exp})</legend>
        <label>ตั้งเลเวล
          <input type="number" min="1" max={MAX_LEVEL} defaultValue={level} key={level}
            onBlur={(e) => setExp((clamp(Number(e.target.value), 1, MAX_LEVEL) - 1) * EXP_PER_LEVEL)} />
        </label>
        <label>ตั้ง EXP รวม (คะแนน)
          <input type="number" min="0" defaultValue={player.exp} key={player.exp} onBlur={(e) => setExp(Number(e.target.value))} />
        </label>
      </fieldset>

      <button className="dev-reset" onClick={onResetToday}>รีเซ็ตบอส + เควสวันนี้</button>
    </details>
  )
}
