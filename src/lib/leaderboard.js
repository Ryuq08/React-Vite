// ตารางอันดับ: คิดแต้มและเรียงอันดับในเครื่อง (ข้อมูลมาจาก supabase/leaderboard.sql ผ่าน fetchLeaderboard ใน supabase.js)
import { EXP_PER_QUEST, EXP_PER_WIN, EXP_PER_ELITE_WIN, levelFromExp } from './quests.js'

export const TOP = 10

// วันจันทร์ 00:00 ของสัปดาห์นี้ (เวลาเครื่อง)
export function weekStart(now = new Date()) {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7))
  return d
}

// แต้มสัปดาห์ = เควส 10 + ชนะบอส 50 (บอสดุ 100) นับตั้งแต่วันจันทร์
// history[วันที่ toDateString] = { quests, won, elite }
export function weekPoints(history = {}, now = new Date()) {
  const start = weekStart(now)
  let points = 0
  for (const [day, h] of Object.entries(history)) {
    const date = new Date(day)
    if (date < start || date > now) continue
    points += (Number(h?.quests) || 0) * EXP_PER_QUEST
    if (h?.won) points += h.elite ? EXP_PER_ELITE_WIN : EXP_PER_WIN
  }
  return points
}

// rows จาก server: [{ name, hero, exp, history, me }] mode = 'week' | 'all'
// คืนแถวเรียงแล้ว พร้อม rank (แต้มเท่ากัน = อันดับเท่ากัน)
export function rank(rows, mode, now = new Date()) {
  const scored = rows.map((r) => ({
    ...r,
    level: levelFromExp(r.exp),
    score: mode === 'week' ? weekPoints(r.history, now) : r.exp,
  }))
  scored.sort((a, b) => b.score - a.score)
  scored.forEach((r, i) => { r.rank = i > 0 && r.score === scored[i - 1].score ? scored[i - 1].rank : i + 1 })
  return scored
}
