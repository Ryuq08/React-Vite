// ข้อมูลบอส: อารมณ์ 1 แบบ = บอส 1 ตัว
// อารมณ์ดี (ดีใจ, สงบ) ไม่มีบอส = วันพัก
export const BOSSES = {
  เครียด: { name: 'Deadline Golem', icon: '🗿', color: '#8a93a8', desc: 'ยักษ์หินแบกกองงาน ยิ่งเลื่อนงานยิ่งตัวใหญ่' },
  กังวล: { name: 'Shadow of Doubt', icon: '👤', color: '#6b5bff', desc: 'เงาที่กระซิบว่า "ถ้ามันพังล่ะ"' },
  เศร้า: { name: 'Rain Wraith', icon: '🌧️', color: '#3d7bff', desc: 'วิญญาณฝนที่ทำให้ทุกอย่างดูหม่น' },
  โกรธ: { name: 'Flame Berserker', icon: '🔥', color: '#ff6b6b', desc: 'นักรบไฟ โจมตีแรงแต่หมดแรงเร็ว' },
  เหนื่อย: { name: 'Sleep Slime', icon: '🫠', color: '#5fd3a0', desc: 'สไลม์ที่ค่อย ๆ ดูดพลังไปทีละนิด' },
  เหงา: { name: 'Echo Ghost', icon: '👻', color: '#b9c3d6', desc: 'ผีที่ทำให้ห้องเงียบจนได้ยินเสียงตัวเองสะท้อน' },
  กลัว: { name: 'Night Terror', icon: '🕷️', color: '#9b4dff', desc: 'ฝันร้ายที่ตัวใหญ่ขึ้นเมื่อเราหนี' },
}

// เลือดบอส: ยิ่งเครียดยิ่งอึด
export function bossHp(stress) {
  return 100 + stress * 4
}

// บอสของวันนี้ = มาจากบันทึกล่าสุดของวันที่ AI วิเคราะห์เสร็จแล้ว
// คืนค่า null = วันนี้ยังไม่มีบันทึก, { rest: true } = อารมณ์ดี วันพัก
export function getTodayBoss(entries, now = new Date()) {
  const today = now.toDateString()
  const latest = entries.find((e) => e.mood && new Date(e.createdAt).toDateString() === today)
  if (!latest) return null

  const { emotion, stress } = latest.mood
  const boss = BOSSES[emotion]
  if (!boss) return { rest: true, emotion }
  return { ...boss, emotion, stress, maxHp: bossHp(stress) }
}
