// มินิเกมตอนใช้สกิลโจมตี: คะแนนคืนเป็นตัวคูณดาเมจ (ไม่มี React ในไฟล์นี้ ทดสอบง่าย)
export const CRIT = 1.5
export const NORMAL = 1
export const MISS = 0.8

export const GAMES = ['breath', 'catch', 'memory', 'riddle']

// สุ่มเกมใหม่ที่ไม่ซ้ำกับครั้งก่อน
export function pickGame(last, rand = Math.random) {
  const pool = GAMES.filter((g) => g !== last)
  return pool[Math.floor(rand() * pool.length)]
}

// หายใจ: เข้า 4 วิ (วงขยาย) ออก 4 วิ (วงหด) กดตอนวงใหญ่สุด
export const BREATH_MS = 4000
export function breathSize(ms) {
  const t = ms % (BREATH_MS * 2)
  return t < BREATH_MS ? t / BREATH_MS : 2 - t / BREATH_MS // 0 = เล็กสุด, 1 = ใหญ่สุด
}
export function breathScore(ms) {
  const size = breathSize(ms)
  return size >= 0.9 ? CRIT : size >= 0.6 ? NORMAL : MISS
}

// จับความคิดดี: คลิกคำบวกให้ครบ ห้ามคลิกคำลบ
export const GOOD_WORDS = ['ทำได้', 'สู้ ๆ', 'ไม่เป็นไร', 'เก่งมาก', 'ค่อย ๆ ไป', 'พรุ่งนี้ดีกว่า']
export const BAD_WORDS = ['ไม่ไหวแล้ว', 'แย่ที่สุด', 'ยอมแพ้', 'ไม่มีใครสน', 'ทำไม่ได้']
export const CATCH_MS = 3000
export function catchScore(caught, totalGood, clickedBad) {
  if (clickedBad || caught === 0) return MISS
  return caught === totalGood ? CRIT : NORMAL
}

// จำลำดับ: ไอคอนอารมณ์กะพริบตามลำดับ แล้วกดตามให้ถูก
export const MEMORY_ICONS = ['😊', '😢', '😠', '😨']
export function memoryLength(level) {
  return level >= 10 ? 4 : 3
}
export function memoryScore(correct, length) {
  if (correct === length) return CRIT
  return correct >= length / 2 ? NORMAL : MISS
}

// สุ่มเลือก n ตัวจาก list (ไม่ซ้ำ)
export function sample(list, n, rand = Math.random) {
  return [...list].sort(() => rand() - 0.5).slice(0, n)
}

// หลอดต่อย: เข็มวิ่งซ้ายไปขวา BAR_MS แล้ววิ่งกลับ กดให้ตรงกลาง ยิ่งตรงยิ่งแรง (5-25)
export const BAR_MS = 1200
export const PUNCH_MIN = 5
export const PUNCH_MAX = 25
export function barPos(ms) {
  const t = ms % (BAR_MS * 2)
  return t <= BAR_MS ? t / BAR_MS : 2 - t / BAR_MS // 0 = ซ้ายสุด, 1 = ขวาสุด
}
export function punchDamage(pos) {
  const dist = Math.min(1, Math.abs(pos - 0.5) * 2) // 0 = กลาง, 1 = ขอบ
  return Math.round(PUNCH_MIN + (PUNCH_MAX - PUNCH_MIN) * (1 - dist))
}
