// เก็บ/อ่าน journal จาก localStorage (ข้อมูลอยู่ในเบราว์เซอร์ของผู้ใช้)
const KEY = 'moodquest.entries'

export function loadEntries() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? []
  } catch {
    return [] // ข้อมูลเสีย/อ่านไม่ได้ ให้เริ่มใหม่แทนที่จะพังทั้งแอป
  }
}

export function saveEntries(entries) {
  localStorage.setItem(KEY, JSON.stringify(entries))
}
