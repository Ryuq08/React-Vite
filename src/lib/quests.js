// เควสในชีวิตจริง: ทำเสร็จแล้วกดเช็ค = ได้สกิลไว้สู้บอสวันนี้ + EXP
// type ของสกิล: attack = โจมตี, heal = ฟื้นเลือด, shield = ลดดาเมจที่รับ, buff = เสริมพลัง, weaken = ทำให้บอสอ่อนแรง
// regen = ฟื้นเลือดทุกเทิร์น, counter = สะท้อนดาเมจครั้งถัดไป, tag = ตัวเลขสั้น ๆ บนปุ่มสกิล
// attack เสริมได้: hits = ตีกี่ครั้ง, maxPower = สุ่ม power-maxPower, reveal = เห็นจุดอ่อน, noHeal = บอสฟื้นเลือดไม่ได้
// passive = ไม่ต้องกดใช้ ได้ผลตั้งแต่เริ่มสู้
export const QUESTS = [
  { id: 'study', icon: '📚', text: 'ทำการบ้าน / อ่านหนังสือ',
    skill: { name: 'Focus Strike', type: 'attack', power: 60, tag: '⚔60', desc: 'โจมตี 60' } },
  { id: 'exercise', icon: '🏃', text: 'ออกกำลังกาย 20 นาที',
    skill: { name: 'Power Slam', type: 'attack', power: 80, tag: '⚔80', desc: 'โจมตี 80' } },
  { id: 'sleep', icon: '😴', text: 'นอนก่อน 5 ทุ่ม',
    skill: { name: 'Restore', type: 'heal', power: 50, tag: '💚50', desc: 'ฟื้นเลือด 50' } },
  { id: 'water', icon: '💧', text: 'ดื่มน้ำ 8 แก้ว',
    skill: { name: 'Aqua Shield', type: 'shield', power: 0.25, turns: 3, tag: '🛡25% x3', desc: 'รับดาเมจจากบอสลดลง 25% เป็นเวลา 3 เทิร์น' } },
  { id: 'social', icon: '🤝', text: 'คุยกับเพื่อน / ครอบครัว',
    skill: { name: 'Bond Burst', type: 'attack', power: 50, tag: '⚔50', desc: 'โจมตี 50' } },
  { id: 'chores', icon: '🧹', text: 'ช่วยงานบ้าน',
    skill: { name: 'Clean Sweep', type: 'weaken', power: 40, turns: 1, tag: '⚔40 🔻1', desc: 'โจมตี 40 + บอสตีเบาลงครึ่งหนึ่งเทิร์นถัดไป' } },
  { id: 'nophone', icon: '📵', text: 'ไม่เล่นมือถือ 1 ชม. ก่อนนอน',
    skill: { name: 'Clarity', type: 'buff', power: 1.5, tag: '✨x1.5', desc: 'สกิลถัดไปแรงขึ้น x1.5' } },
  { id: 'meal', icon: '🥗', text: 'ทานอาหารครบ 5 หมู่',
    skill: { name: 'Vital Feast', type: 'passive', power: 50, tag: '❤️+50', desc: 'เลือดสูงสุดของเรา +50 วันนี้ (ทำงานเอง)' } },
  { id: 'fruit', icon: '🍎', text: 'ทานผลไม้',
    skill: { name: 'Vitamin Boost', type: 'attack', power: 30, heal: 20, tag: '⚔30 💚20', desc: 'โจมตี 30 + ฟื้นเลือด 20' } },
  { id: 'plan', icon: '📝', text: 'เขียนแผนพรุ่งนี้ 3 ข้อ',
    skill: { name: 'Battle Plan', type: 'attack', power: 30, reveal: true, tag: '⚔30 🔍', desc: 'โจมตี 30 + เห็นจุดอ่อนบอสทันที' } },
  { id: 'breathe', icon: '🧘', text: 'นั่งสมาธิ / หายใจลึก 5 นาที',
    skill: { name: 'Calm Breath', type: 'regen', power: 20, turns: 2, boost: 10, tag: '💚20 x2 ⚔+10', desc: 'ฟื้นเลือด 20 ทุกเทิร์น 2 เทิร์น + โจมตีครั้งถัดไป +10' } },
  { id: 'sunlight', icon: '🌤️', text: 'ออกไปเดินนอกบ้าน 15 นาที',
    skill: { name: 'Sunbeam', type: 'attack', power: 55, tag: '⚔55', desc: 'โจมตี 55' } },
  { id: 'gratitude', icon: '🙏', text: 'เขียนเรื่องดี ๆ ของวันนี้ 3 เรื่อง',
    skill: { name: 'Warm Glow', type: 'regen', power: 15, turns: 3, tag: '💚15 x3', desc: 'ฟื้นเลือด 15 ทุกเทิร์น 3 เทิร์น' } },
  { id: 'overdue', icon: '✅', text: 'ทำเรื่องที่ผัดไว้ 1 อย่างให้เสร็จ',
    skill: { name: 'Overdue Cleaver', type: 'attack', power: 90, tag: '⚔90', desc: 'โจมตี 90' } },
  { id: 'hobby', icon: '🎨', text: 'ทำงานอดิเรก / วาดรูป / เล่นดนตรี 20 นาที',
    skill: { name: 'Rhythm Combo', type: 'attack', power: 20, hits: 3, tag: '⚔20 x3', desc: 'โจมตี 3 ครั้ง ครั้งละ 20' } },
  { id: 'kind', icon: '💌', text: 'ชม / ขอบคุณใครสักคนแบบจริงใจ',
    skill: { name: 'Kind Echo', type: 'weaken', power: 25, turns: 2, tag: '⚔25 🔻2', desc: 'โจมตี 25 + บอสตีเบาลงครึ่งหนึ่ง 2 เทิร์น' } },
  { id: 'newthing', icon: '🎲', text: 'ลองสิ่งใหม่ 1 อย่าง (เมนู / ทาง / เพลงใหม่)',
    skill: { name: 'Wild Card', type: 'attack', power: 20, maxPower: 100, tag: '⚔20-100', desc: 'โจมตีสุ่ม 20-100' } },
  { id: 'stretch', icon: '🤸', text: 'ยืดเส้นยืดสาย 10 นาที',
    skill: { name: 'Counter Stance', type: 'counter', power: 0.5, tag: '↩️50%', desc: 'โดนบอสตีครั้งถัดไป สะท้อนดาเมจครึ่งหนึ่งกลับ' } },
  { id: 'declutter', icon: '🗂️', text: 'ลบรูป / ไฟล์ / แอปที่ไม่ใช้ 30 อย่าง',
    skill: { name: 'Purge', type: 'attack', power: 35, noHeal: true, tag: '⚔35 🚫💚', desc: 'โจมตี 35 + บอสฟื้นเลือดไม่ได้ทั้งการต่อสู้' } },
  { id: 'earlybird', icon: '🌅', text: 'ตื่นก่อน 7 โมงเช้า',
    skill: { name: 'Dawn Rush', type: 'passive', power: 0.4, turns: 2, tag: '🛡40% x2', desc: '2 เทิร์นแรก มีโอกาส 40% ปัดป้องการโจมตีบอส (ทำงานเอง)' } },
]

// หมวดเควส (หน้าเควสแสดงทีละหมวด)
export const CATEGORIES = [
  { id: 'body', label: '💪 ร่างกาย', quests: ['exercise', 'sleep', 'water', 'meal', 'fruit', 'sunlight', 'stretch', 'earlybird'] },
  { id: 'mind', label: '🧠 จิตใจ', quests: ['breathe', 'gratitude', 'hobby', 'newthing', 'nophone', 'social', 'kind'] },
  { id: 'work', label: '🏠 งาน', quests: ['study', 'chores', 'plan', 'overdue', 'declutter'] },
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
