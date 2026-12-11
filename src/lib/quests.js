// เควสในชีวิตจริง: ทำเสร็จแล้วกดเช็ค = ได้สกิลไว้สู้บอสวันนี้ + EXP
// type ของสกิล: attack = โจมตี, heal = ฟื้นเลือด, shield = ลดดาเมจที่รับ, buff = เสริมพลัง, weaken = ทำให้บอสอ่อนแรง
// passive = ไม่ต้องกดใช้ ได้ผลตั้งแต่เริ่มสู้
export const QUESTS = [
  { id: 'study', icon: '📚', text: 'ทำการบ้าน / อ่านหนังสือ',
    skill: { name: 'Focus Strike', type: 'attack', power: 60, desc: 'โจมตี 60' } },
  { id: 'exercise', icon: '🏃', text: 'ออกกำลังกาย 20 นาที',
    skill: { name: 'Power Slam', type: 'attack', power: 80, desc: 'โจมตี 80' } },
  { id: 'sleep', icon: '😴', text: 'นอนก่อน 5 ทุ่ม',
    skill: { name: 'Restore', type: 'heal', power: 50, desc: 'ฟื้นเลือด 50' } },
  { id: 'water', icon: '💧', text: 'ดื่มน้ำ 8 แก้ว',
    skill: { name: 'Aqua Shield', type: 'shield', power: 0.25, turns: 3, desc: 'รับดาเมจจากบอสลดลง 25% เป็นเวลา 3 เทิร์น' } },
  { id: 'social', icon: '🤝', text: 'คุยกับเพื่อน / ครอบครัว',
    skill: { name: 'Bond Burst', type: 'attack', power: 50, desc: 'โจมตี 50' } },
  { id: 'chores', icon: '🧹', text: 'ช่วยงานบ้าน',
    skill: { name: 'Clean Sweep', type: 'weaken', power: 40, desc: 'โจมตี 40 + บอสตีเบาลงครึ่งหนึ่งเทิร์นถัดไป' } },
  { id: 'nophone', icon: '📵', text: 'ไม่เล่นมือถือ 1 ชม. ก่อนนอน',
    skill: { name: 'Clarity', type: 'buff', power: 1.5, desc: 'สกิลถัดไปแรงขึ้น x1.5' } },
  { id: 'meal', icon: '🥗', text: 'ทานอาหารครบ 5 หมู่',
    skill: { name: 'Vital Feast', type: 'passive', power: 50, desc: 'เลือดสูงสุดของเรา +50 วันนี้ (ทำงานเอง)' } },
  { id: 'fruit', icon: '🍎', text: 'ทานผลไม้',
    skill: { name: 'Vitamin Boost', type: 'attack', power: 30, heal: 20, desc: 'โจมตี 30 + ฟื้นเลือด 20' } },
]

export const EXP_PER_QUEST = 10
export const EXP_PER_WIN = 50
export const EXP_PER_ELITE_WIN = 100
export const EXP_PER_LEVEL = 100
export const MAX_LEVEL = 20

export function levelFromExp(exp) {
  return Math.min(MAX_LEVEL, Math.floor(exp / EXP_PER_LEVEL) + 1)
}

// ฉายาตามเลเวล (ใช้อันสุดท้ายที่เลเวลถึง)
const TITLES = [
  [1, 'ผู้กล้ามือใหม่'],
  [3, 'นักสู้ประจำวัน'],
  [5, 'ผู้พิชิตอารมณ์'],
  [10, 'จอมเวทย์แห่งจิตใจ'],
  [15, 'ผู้พิทักษ์ฝันร้าย'],
  [20, 'ตำนานแห่ง MoodQuest'],
]

export function titleForLevel(level) {
  return TITLES.filter(([lv]) => level >= lv).at(-1)[1]
}

// รางวัลเลเวล: ยิ่งเลเวลสูง เลือดยิ่งเยอะ ตียิ่งแรง
export function playerStats(level, hasVitalFeast = false) {
  return {
    maxHp: 100 + 20 * (level - 1) + (hasVitalFeast ? 50 : 0),
    damageMult: 1 + 0.1 * (level - 1),
  }
}

// เควสรีเซ็ตทุกวัน: ถ้าวันที่ที่เก็บไว้ไม่ใช่วันนี้ = เริ่มใหม่
export function todayProgress(saved, now = new Date()) {
  const date = now.toDateString()
  return saved?.date === date ? saved : { date, done: [] }
}
