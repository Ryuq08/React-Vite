// ส่วนที่ใช้ร่วมกันทั้งเว็บและ server: รายชื่ออารมณ์, prompt, การอ่านผลจาก AI

// อารมณ์ที่แอปรู้จัก (แต่ละอันกลายเป็นบอส)
export const EMOTIONS = ['ดีใจ', 'สงบ', 'เศร้า', 'โกรธ', 'เครียด', 'กังวล', 'เหนื่อย', 'เหงา', 'กลัว']

export function buildPrompt(text) {
  return `คุณคือผู้ช่วยวิเคราะห์อารมณ์จากบันทึกประจำวัน
อ่านบันทึกนี้แล้วตอบเป็น JSON อย่างเดียว ห้ามมีข้อความอื่น รูปแบบ:
{"emotion": "<หนึ่งใน ${EMOTIONS.join(', ')}>", "stress": <ตัวเลข 0-100>, "summary": "<สรุปความรู้สึกสั้น ๆ 1 ประโยค ภาษาไทย>"}

บันทึก:
"""${text}"""`
}

// AI บางทีตอบมาพร้อม ```json ... ``` เลยตัดเอาเฉพาะส่วน { ... }
export function parseMood(raw) {
  const json = raw.slice(raw.indexOf('{'), raw.lastIndexOf('}') + 1)
  const data = JSON.parse(json)
  if (!EMOTIONS.includes(data.emotion)) throw new Error(`อารมณ์ไม่รู้จัก: ${data.emotion}`)
  const stress = Math.min(100, Math.max(0, Math.round(Number(data.stress) || 0)))
  return { emotion: data.emotion, stress, summary: String(data.summary ?? '') }
}
