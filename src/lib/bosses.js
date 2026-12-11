// ข้อมูลบอส: อารมณ์ 1 แบบ = บอส 1 ตัว
// อารมณ์ดี (ดีใจ, สงบ) ไม่มีบอส = วันพัก
// weakTo = id เควสที่เป็นจุดอ่อน (สกิลนั้นตีบอสแรง x2)
export const BOSSES = {
  เครียด: { name: 'Deadline Golem', icon: '🗿', sprite: '/bosses/deadline-golem.png', color: '#8a93a8', weakTo: 'study', desc: 'ยักษ์หินแบกกองงาน ยิ่งเลื่อนงานยิ่งตัวใหญ่' },
  กังวล: { name: 'Shadow of Doubt', icon: '👤', sprite: '/bosses/shadow-of-doubt.png', color: '#6b5bff', weakTo: 'chores', desc: 'เงาที่กระซิบว่า "ถ้ามันพังล่ะ"' },
  เศร้า: { name: 'Rain Wraith', icon: '🌧️', sprite: '/bosses/rain-wraith.png', color: '#3d7bff', weakTo: 'social', desc: 'วิญญาณฝนที่ทำให้ทุกอย่างดูหม่น' },
  โกรธ: { name: 'Flame Berserker', icon: '🔥', sprite: '/bosses/flame-berserker.png', color: '#ff6b6b', weakTo: 'exercise', desc: 'นักรบไฟ โจมตีแรงแต่หมดแรงเร็ว' },
  เหนื่อย: { name: 'Sleep Slime', icon: '🫠', sprite: '/bosses/sleep-slime.png', color: '#5fd3a0', weakTo: 'fruit', desc: 'สไลม์ที่ค่อย ๆ ดูดพลังไปทีละนิด' },
  เหงา: { name: 'Echo Ghost', icon: '👻', sprite: '/bosses/echo-ghost.png', color: '#b9c3d6', weakTo: 'social', desc: 'ผีที่ทำให้ห้องเงียบจนได้ยินเสียงตัวเองสะท้อน' },
  กลัว: { name: 'Night Terror', icon: '🕷️', sprite: '/bosses/night-terror.png', color: '#9b4dff', weakTo: 'study', desc: 'ฝันร้ายที่ตัวใหญ่ขึ้นเมื่อเราหนี' },
}

// ระดับบอส: โตตามเลเวลของผู้เล่น
// canHeal = ฟื้นเลือดตัวเองได้ 1 ครั้งตอนเลือดเหลือครึ่ง, canEnrage = เลือดต่ำกว่า 30% ตีแรง x1.5
export const RANKS = [
  { minLevel: 1, name: 'Normal', canHeal: false, canEnrage: false, atkMult: 1 },
  { minLevel: 5, name: 'Growing', canHeal: true, canEnrage: false, atkMult: 1 },
  { minLevel: 10, name: 'Mature', canHeal: true, canEnrage: true, atkMult: 1 },
  { minLevel: 15, name: 'Nightmare', canHeal: true, canEnrage: true, atkMult: 1.2 },
]

export function rankForLevel(level) {
  return RANKS.filter((r) => level >= r.minLevel).at(-1)
}

// ค่าพลังบอส
// - เลือด: ยิ่งเครียดยิ่งอึด, +10% ต่อเลเวลผู้เล่น, +15% ต่อวันที่อารมณ์เดิมติดกัน
// - พลังโจมตี: 10 + ความเครียด/5, +2 ต่อเลเวลผู้เล่น
export function bossStats(stress, level = 1, streak = 1) {
  const rank = rankForLevel(level)
  const maxHp = Math.round((100 + stress * 4) * (1 + 0.1 * (level - 1)) * (1 + 0.15 * (streak - 1)))
  const atk = Math.round((10 + stress / 5 + 2 * (level - 1)) * rank.atkMult)
  return { maxHp, atk, rank }
}

// อารมณ์ล่าสุดของแต่ละวัน (เฉพาะบันทึกที่ AI วิเคราะห์แล้ว) entries เรียงใหม่สุดก่อน
function latestMoodByDay(entries) {
  const byDay = new Map()
  for (const e of entries) {
    const day = new Date(e.createdAt).toDateString()
    if (e.mood && !byDay.has(day)) byDay.set(day, e.mood)
  }
  return byDay
}

// นับว่าอารมณ์วันนี้ ติดต่อกันมากี่วันแล้ว (วันนี้ = 1)
export function emotionStreak(entries, emotion, now = new Date()) {
  const byDay = latestMoodByDay(entries)
  let streak = 0
  const day = new Date(now)
  while (byDay.get(day.toDateString())?.emotion === emotion) {
    streak++
    day.setDate(day.getDate() - 1)
  }
  return streak
}

// บอสของวันนี้ = มาจากบันทึกล่าสุดของวันที่ AI วิเคราะห์เสร็จแล้ว
// คืนค่า null = วันนี้ยังไม่มีบันทึก, { rest: true } = อารมณ์ดี วันพัก
export function getTodayBoss(entries, level = 1, now = new Date()) {
  const mood = latestMoodByDay(entries).get(now.toDateString())
  if (!mood) return null

  const { emotion, stress } = mood
  const boss = BOSSES[emotion]
  if (!boss) return { rest: true, emotion }
  const streak = emotionStreak(entries, emotion, now)
  return { ...boss, emotion, stress, streak, ...bossStats(stress, level, streak) }
}
