// สถิติสัปดาห์นี้ (จันทร์ถึงอาทิตย์)
// entries = บันทึกทั้งหมด, history = { [วันที่]: { quests: จำนวนเควส, won: ชนะบอสไหม } }
import { EXP_PER_QUEST, EXP_PER_WIN } from './quests.js'

export function weekStats(entries, history = {}, now = new Date()) {
  const days = []
  const monday = new Date(now)
  monday.setDate(now.getDate() - ((now.getDay() + 6) % 7)) // getDay(): อาทิตย์ = 0 เลยต้องเลื่อนให้จันทร์ = 0
  for (let i = 0; i < 7; i++) {
    const d = new Date(monday)
    d.setDate(monday.getDate() + i)
    const key = d.toDateString()
    const moods = entries.filter((e) => e.mood && new Date(e.createdAt).toDateString() === key).map((e) => e.mood)
    days.push({
      key,
      label: d.toLocaleDateString('th-TH', { weekday: 'short' }),
      date: d.toLocaleDateString('th-TH', { day: 'numeric', month: 'short' }),
      future: d > now,
      // ความเครียดเฉลี่ยของวัน (null = วันนั้นไม่ได้เขียนบันทึก)
      stress: moods.length ? Math.round(moods.reduce((sum, m) => sum + m.stress, 0) / moods.length) : null,
      moods,
      quests: history[key]?.quests ?? 0,
      won: history[key]?.won ?? false,
    })
  }

  // อารมณ์ที่เจอบ่อยสุด นับจากทุกบันทึกในสัปดาห์
  const counts = {}
  for (const m of days.flatMap((d) => d.moods)) counts[m.emotion] = (counts[m.emotion] ?? 0) + 1
  const [topEmotion, topCount] = Object.entries(counts).sort((a, b) => b[1] - a[1])[0] ?? [null, 0]

  const quests = days.reduce((sum, d) => sum + d.quests, 0)
  const wins = days.filter((d) => d.won).length
  const stressDays = days.filter((d) => d.stress !== null)

  return {
    days,
    topEmotion,
    topCount,
    quests,
    wins,
    exp: quests * EXP_PER_QUEST + wins * EXP_PER_WIN,
    avgStress: stressDays.length ? Math.round(stressDays.reduce((s, d) => s + d.stress, 0) / stressDays.length) : null,
  }
}
