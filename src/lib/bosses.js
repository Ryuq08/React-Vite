// ข้อมูลบอส: อารมณ์ 1 แบบ = บอส 2 ตัว สลับกันตามวัน (ตัวที่ไม่มี sprite ใช้ icon แทน)
// อารมณ์ดี (ดีใจ, สงบ) ไม่มีบอส = วันพัก
// weakTo = id เควสที่เป็นจุดอ่อน (สกิลนั้นตีบอสแรง x2)
export const BOSSES = {
  เครียด: [
    { name: 'Deadline Golem', icon: '🗿', sprite: '/bosses/deadline-golem.png', color: '#8a93a8', weakTo: 'study', desc: 'ยักษ์หินแบกกองงาน ยิ่งเลื่อนงานยิ่งตัวใหญ่' },
    { name: 'Inbox Hydra', icon: '📬', sprite: '/bosses/inbox-hydra.png', color: '#7d8aa6', weakTo: 'overdue', desc: 'งูหลายหัวที่ตัดงานไปหนึ่ง งอกมาใหม่สอง' },
  ],
  กังวล: [
    { name: 'Shadow of Doubt', icon: '👤', sprite: '/bosses/shadow-of-doubt.png', color: '#6b5bff', weakTo: 'chores', desc: 'เงาที่กระซิบว่า "ถ้ามันพังล่ะ"' },
    { name: 'Whisper Moth', icon: '🦋', sprite: '/bosses/whisper-moth.png', color: '#8a7dff', weakTo: 'plan', desc: 'ผีเสื้อกลางคืนที่บินวนในหัวไม่ยอมหยุด' },
  ],
  เศร้า: [
    { name: 'Rain Wraith', icon: '🌧️', sprite: '/bosses/rain-wraith.png', color: '#3d7bff', weakTo: 'social', desc: 'วิญญาณฝนที่ทำให้ทุกอย่างดูหม่น' },
    { name: 'Gray Tide', icon: '🌊', sprite: '/bosses/gray-tide.png', color: '#5b7fa8', weakTo: 'sunlight', desc: 'คลื่นสีเทาที่ซัดเข้ามาเงียบ ๆ ทีละนิด' },
  ],
  โกรธ: [
    { name: 'Flame Berserker', icon: '🔥', sprite: '/bosses/flame-berserker.png', color: '#ff6b6b', weakTo: 'exercise', desc: 'นักรบไฟ โจมตีแรงแต่หมดแรงเร็ว' },
    { name: 'Thunder Boar', icon: '🐗', sprite: '/bosses/thunder-boar.png', color: '#ff8a3d', weakTo: 'breathe', desc: 'หมูป่าสายฟ้า พุ่งชนทุกอย่างที่ขวางหน้า' },
  ],
  เหนื่อย: [
    { name: 'Sleep Slime', icon: '🫠', sprite: '/bosses/sleep-slime.png', color: '#5fd3a0', weakTo: 'fruit', desc: 'สไลม์ที่ค่อย ๆ ดูดพลังไปทีละนิด' },
    { name: 'Couch Kraken', icon: '🛋️', sprite: '/bosses/couch-kraken.png', color: '#4fb38a', weakTo: 'exercise', desc: 'หนวดยักษ์ที่ดึงเราจมลงโซฟา' },
  ],
  เหงา: [
    { name: 'Echo Ghost', icon: '👻', sprite: '/bosses/echo-ghost.png', color: '#b9c3d6', weakTo: 'social', desc: 'ผีที่ทำให้ห้องเงียบจนได้ยินเสียงตัวเองสะท้อน' },
    { name: 'Silent Lantern', icon: '🏮', sprite: '/bosses/silent-lantern.png', color: '#c9a86b', weakTo: 'kind', desc: 'โคมไฟที่ส่องให้เห็นแค่เงาของเราคนเดียว' },
  ],
  กลัว: [
    { name: 'Night Terror', icon: '🕷️', sprite: '/bosses/night-terror.png', color: '#9b4dff', weakTo: 'study', desc: 'ฝันร้ายที่ตัวใหญ่ขึ้นเมื่อเราหนี' },
    { name: 'Closet Lurker', icon: '🚪', sprite: '/bosses/closet-lurker.png', color: '#7a4dbf', weakTo: 'nophone', desc: 'ตาคู่หนึ่งที่จ้องออกมาจากตู้ที่ปิดไม่สนิท' },
  ],
  รู้สึกผิด: [
    { name: 'Regret Anchor', icon: '⚓', sprite: '/bosses/regret-anchor.png', color: '#a0643c', weakTo: 'gratitude', desc: 'สมอสนิมเขรอะที่ถ่วงเราไว้กับเรื่องเก่า ไม่ให้ไปไหน' },
    { name: 'Guilt Crow', icon: '🐦‍⬛', sprite: '/bosses/guilt-crow.png', color: '#5e5a6e', weakTo: 'kind', desc: 'อีกาที่เกาะไหล่ คอยย้ำเรื่องที่พลาดไป' },
  ],
  หมดไฟ: [
    { name: 'Ash Husk', icon: '🪫', sprite: '/bosses/ash-husk.png', color: '#9a8f86', weakTo: 'hobby', desc: 'ร่างเถ้าถ่านที่ไฟข้างในดับไปแล้ว' },
    { name: 'Burnout Candle', icon: '🕯️', sprite: '/bosses/burnout-candle.png', color: '#d9a25f', weakTo: 'sleep', desc: 'เทียนที่จุดสองหัวจนละลายหมด' },
  ],
  กดดัน: [
    { name: 'Pressure Titan', icon: '🗜️', sprite: '/bosses/pressure-titan.png', color: '#a6606b', weakTo: 'breathe', desc: 'ยักษ์ที่บีบจากทุกทิศจนหายใจไม่ออก' },
    { name: 'Clock Tyrant', icon: '⏰', sprite: '/bosses/clock-tyrant.png', color: '#c76b5a', weakTo: 'overdue', desc: 'ทรราชนาฬิกาที่เร่งให้เร็วขึ้นทุกวินาที' },
  ],
  สับสน: [
    { name: 'Maze Mimic', icon: '🌀', sprite: '/bosses/maze-mimic.png', color: '#5fb3c9', weakTo: 'plan', desc: 'เขาวงกตที่เปลี่ยนทางทุกครั้งที่เดิน' },
    { name: 'Tangle Puppet', icon: '🪆', sprite: '/bosses/tangle-puppet.png', color: '#3fa3a0', weakTo: 'study', desc: 'หุ่นชักที่สายพันตัวเองจนขยับไปทางไหนก็ผิด' },
  ],
  อับอาย: [
    { name: 'Blush Hermit', icon: '🦀', sprite: '/bosses/blush-hermit.png', color: '#e07a7a', weakTo: 'newthing', desc: 'ปูเสฉวนหน้าแดงที่มุดเปลือกหนีทุกครั้งที่มีคนมอง' },
    { name: 'Mirror Imp', icon: '🪞', sprite: '/bosses/mirror-imp.png', color: '#b38fd9', weakTo: 'gratitude', desc: 'ปีศาจในกระจกที่ฉายภาพตอนเราปล่อยไก่ซ้ำ ๆ' },
  ],
}

// ฉากด่าน: 1 อารมณ์ = 1 ฉาก /stages/01.webp..12.webp ตามลำดับใน BOSSES (ตรงกับ stage-prompts.md)
const EMOTIONS = Object.keys(BOSSES)
export const stageImage = (emotion) => `/stages/${String(EMOTIONS.indexOf(emotion) + 1).padStart(2, '0')}.webp`

// ระดับบอส: โตตามเลเวลของผู้เล่น
// canHeal = ฟื้นเลือดตัวเองได้ 1 ครั้งตอนเลือดเหลือครึ่ง, canEnrage = เลือดต่ำกว่า 30% ตีแรง x1.5
export const RANKS = [
  { minLevel: 1, name: 'Normal', canHeal: false, canEnrage: false, atkMult: 1 },
  { minLevel: 5, name: 'Growing', canHeal: true, canEnrage: false, atkMult: 1 },
  { minLevel: 10, name: 'Mature', canHeal: true, canEnrage: true, atkMult: 1 },
  { minLevel: 15, name: 'Nightmare', canHeal: true, canEnrage: true, atkMult: 1.15 },
]

export function rankForLevel(level) {
  return RANKS.filter((r) => level >= r.minLevel).at(-1)
}

// บอสดุ 20% ของวัน: สุ่มจากวันที่ + อารมณ์ (รีเฟรชแล้วได้ผลเดิม)
export const ELITE_CHANCE = 0.2
export function isElite(dateStr, emotion) {
  return dayRoll(dateStr + emotion) < ELITE_CHANCE
}

// เลขสุ่ม 0-1 ที่ได้ค่าเดิมทุกครั้งจากข้อความเดิม (FNV-1a hash)
function dayRoll(text) {
  let h = 2166136261
  for (const ch of text) h = Math.imul(h ^ ch.codePointAt(0), 16777619)
  return (h >>> 0) / 2 ** 32
}

// บอสตัวไหนของอารมณ์นี้ที่ออกวันนี้ (รีเฟรชแล้วได้ตัวเดิม)
export function pickBoss(dateStr, emotion) {
  const list = BOSSES[emotion]
  return list && list[Math.floor(dayRoll(`${dateStr}|boss|${emotion}`) * list.length)]
}

// ค่าพลังบอส
// - เลือด: ยิ่งเครียดยิ่งอึด, +10% ต่อเลเวลผู้เล่น, +15% ต่อวันที่อารมณ์เดิมติดกัน, บอสดุ x1.3
// - พลังโจมตี: 12 + ความเครียด/25, +1 ต่อเลเวลผู้เล่น, บอสดุ x1.2
// ตัวเลขนี้ล็อกไว้ด้วย balance.test.js (จำลองการเล่น) แก้แล้วรัน npm test
export function bossStats(stress, level = 1, streak = 1, elite = false) {
  const rank = rankForLevel(level)
  const maxHp = Math.round((130 + stress * 0.5) * (1 + 0.1 * (level - 1)) * (1 + 0.15 * (streak - 1)) * (elite ? 1.3 : 1))
  const atk = Math.round((12 + stress / 25 + (level - 1)) * rank.atkMult * (elite ? 1.2 : 1))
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

// บอสที่แอดมินเลือกเอง (ใช้ทดสอบ) แทนบอสจากบันทึก ชื่อไม่ตรงตัวไหน = null
export function customBoss({ name, stress = 50, streak = 1, elite = false }, level = 1) {
  for (const [emotion, list] of Object.entries(BOSSES)) {
    const boss = list.find((b) => b.name === name)
    if (boss) return { ...boss, emotion, stress, streak, elite, ...bossStats(stress, level, streak, elite) }
  }
  return null
}

// บอสของวันนี้ = มาจากบันทึกล่าสุดของวันที่ AI วิเคราะห์เสร็จแล้ว
// คืนค่า null = วันนี้ยังไม่มีบันทึก, { rest: true } = อารมณ์ดี วันพัก
export function getTodayBoss(entries, level = 1, now = new Date()) {
  const mood = latestMoodByDay(entries).get(now.toDateString())
  if (!mood) return null

  const { emotion, stress } = mood
  const boss = pickBoss(now.toDateString(), emotion)
  if (!boss) return { rest: true, emotion }
  const streak = emotionStreak(entries, emotion, now)
  const elite = isElite(now.toDateString(), emotion)
  return { ...boss, emotion, stress, streak, elite, ...bossStats(stress, level, streak, elite) }
}
