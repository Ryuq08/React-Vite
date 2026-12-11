// เก็บ/อ่านข้อมูลจาก localStorage (ข้อมูลอยู่ในเบราว์เซอร์ของผู้ใช้)
function load(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback
  } catch {
    return fallback // ข้อมูลเสีย/อ่านไม่ได้ ให้เริ่มใหม่แทนที่จะพังทั้งแอป
  }
}

function save(key, value) {
  localStorage.setItem(key, JSON.stringify(value))
}

export const loadEntries = () => load('moodquest.entries', [])
export const saveEntries = (entries) => save('moodquest.entries', entries)

// player = { exp, name, hero: { cls, gender }, quests: { date, done }, battle: { date, used, won }, history: { [date]: { quests, won } } }
export const loadPlayer = () => load('moodquest.player', { exp: 0, quests: null })
export const savePlayer = (player) => save('moodquest.player', player)

// ปัญหาเชาว์ที่เล่นไปแล้ว (กันซ้ำจนกว่าจะเล่นครบระดับ)
export const loadSeenRiddles = () => load('moodquest.riddlesSeen', [])
export const saveSeenRiddles = (ids) => save('moodquest.riddlesSeen', ids)

// ธีมสีที่ผู้เล่นเลือก ('midnight' | 'neon' | 'day')
export const THEMES = [
  { id: 'midnight', name: 'Midnight Quest', swatch: '#4C7DFF' },
  { id: 'neon', name: 'Neon Arcade', swatch: '#8B5CF6' },
  { id: 'day', name: 'Cloud Day', swatch: '#F4F6FA' },
]
export const loadTheme = () => load('moodquest.theme', 'day')
export const saveTheme = (theme) => save('moodquest.theme', theme)

// ออกจากระบบ: ล้างเซฟในเครื่อง คนต่อไปที่ล็อกอินเครื่องนี้จะได้ไม่เห็นข้อมูลเรา
export function clearLocalSave() {
  for (const k of ['moodquest.entries', 'moodquest.player', 'moodquest.riddlesSeen']) localStorage.removeItem(k)
}
