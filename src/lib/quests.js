// เควสในชีวิตจริง: ทำเสร็จแล้วกดเช็ค = ได้สกิลไว้สู้บอสวันนี้ + EXP
// type ของสกิล: attack = โจมตี, heal = ฟื้นเลือด, shield = กัน, buff = เสริมพลัง, weaken = ทำให้บอสอ่อนแรง
// (ตัวเลข power จะถูกใช้จริงในขั้น 6 ต่อสู้)
export const QUESTS = [
  { id: 'study', icon: '📚', text: 'ทำการบ้าน / อ่านหนังสือ',
    skill: { name: 'Focus Strike', type: 'attack', power: 60, desc: 'โจมตี 60' } },
  { id: 'exercise', icon: '🏃', text: 'ออกกำลังกาย 20 นาที',
    skill: { name: 'Power Slam', type: 'attack', power: 80, desc: 'โจมตี 80' } },
  { id: 'sleep', icon: '😴', text: 'นอนก่อน 5 ทุ่ม',
    skill: { name: 'Restore', type: 'heal', power: 50, desc: 'ฟื้นเลือด 50' } },
  { id: 'water', icon: '💧', text: 'ดื่มน้ำ 8 แก้ว',
    skill: { name: 'Aqua Shield', type: 'shield', power: 1, desc: 'กันการโจมตีบอส 1 ครั้ง' } },
  { id: 'social', icon: '🤝', text: 'คุยกับเพื่อน / ครอบครัว',
    skill: { name: 'Bond Burst', type: 'attack', power: 50, desc: 'โจมตี 50' } },
  { id: 'chores', icon: '🧹', text: 'ช่วยงานบ้าน',
    skill: { name: 'Clean Sweep', type: 'weaken', power: 40, desc: 'โจมตี 40 + บอสตีเบาลงเทิร์นถัดไป' } },
  { id: 'nophone', icon: '📵', text: 'ไม่เล่นมือถือ 1 ชม. ก่อนนอน',
    skill: { name: 'Clarity', type: 'buff', power: 1.5, desc: 'สกิลถัดไปแรงขึ้น x1.5' } },
  { id: 'meal', icon: '🥗', text: 'ทานอาหารครบ 5 หมู่',
    skill: { name: 'Vital Feast', type: 'buff', power: 50, desc: 'เลือดสูงสุดของเรา +50 วันนี้' } },
  { id: 'fruit', icon: '🍎', text: 'ทานผลไม้',
    skill: { name: 'Vitamin Boost', type: 'attack', power: 30, desc: 'โจมตี 30 + ฟื้นเลือด 20' } },
]

export const EXP_PER_QUEST = 10
export const EXP_PER_LEVEL = 100

export function levelFromExp(exp) {
  return Math.floor(exp / EXP_PER_LEVEL) + 1
}

// เควสรีเซ็ตทุกวัน: ถ้าวันที่ที่เก็บไว้ไม่ใช่วันนี้ = เริ่มใหม่
export function todayProgress(saved, now = new Date()) {
  const date = now.toDateString()
  return saved?.date === date ? saved : { date, done: [] }
}
